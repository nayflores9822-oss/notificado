require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Client, RemoteAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { MongoStore } = require('wwebjs-mongo');
const mongoose = require('mongoose');
const cron = require('node-cron');
const path = require('path');
const { getChromeExecutablePath } = require('./utils');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// Ensure MONGODB_URI is provided
const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
    console.error("ERROR: MONGODB_URI no está definido en el archivo .env.");
    console.error("Por favor, crea una cuenta en MongoDB Atlas, obtén el URI de conexión y agrégalo en backend/.env");
    process.exit(1);
}

// Mongoose Schema for Events
const EventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: String,
    type: { type: String, required: true },
    due_date: { type: String, required: true },
    notified: { type: Number, default: 0 }
});
const Event = mongoose.model('Event', EventSchema);

let qrCodeData = null;
let clientStatus = 'LOADING';
let client;

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('Connected to MongoDB successfully.');
        
        const store = new MongoStore({ mongoose: mongoose });
        
        clientStatus = 'DISCONNECTED';
        
        client = new Client({
            authStrategy: new RemoteAuth({
                store: store,
                backupSyncIntervalMs: 300000
            }),
            puppeteer: {
                executablePath: getChromeExecutablePath() || undefined,
                args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
            }
        });

        client.on('qr', (qr) => {
            qrCodeData = qr;
            clientStatus = 'QR_READY';
            qrcode.generate(qr, {small: true});
            console.log('CÓDIGO QR GENERADO. Por favor escanéalo con tu app de WhatsApp.');
        });

        client.on('remote_session_saved', () => {
            console.log('Sesión de WhatsApp guardada en MongoDB exitosamente.');
        });

        client.on('ready', () => {
            clientStatus = 'READY';
            qrCodeData = null;
            console.log('¡Cliente de WhatsApp está listo!');
        });

        client.on('authenticated', () => {
            clientStatus = 'AUTHENTICATED';
            console.log('¡WhatsApp Autenticado exitosamente!');
        });

        client.on('disconnected', (reason) => {
            console.log('WhatsApp fue desconectado:', reason);
            clientStatus = 'DISCONNECTED';
        });

        client.initialize();
    })
    .catch(err => {
        console.error('Error connecting to MongoDB:', err);
        process.exit(1);
    });

// API Endpoints
app.get('/api/status', (req, res) => {
    res.json({ status: clientStatus, qr: qrCodeData });
});

app.get('/api/events', async (req, res) => {
    try {
        const events = await Event.find().sort({ due_date: 1 });
        // Map _id to id for frontend compatibility
        res.json(events.map(e => ({
            id: e._id,
            title: e.title,
            description: e.description,
            type: e.type,
            due_date: e.due_date,
            notified: e.notified
        })));
    } catch (err) {
        res.status(500).json({ error: 'Error fetching events' });
    }
});

app.post('/api/events', async (req, res) => {
    const { title, description, type, due_date } = req.body;
    if (!title || !type || !due_date) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    try {
        const newEvent = new Event({ title, description, type, due_date, notified: 0 });
        const savedEvent = await newEvent.save();
        res.json({ id: savedEvent._id, title, description, type, due_date, notified: 0 });
    } catch (err) {
        res.status(500).json({ error: 'Error saving event' });
    }
});

app.delete('/api/events/:id', async (req, res) => {
    try {
        await Event.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Error deleting event' });
    }
});

// Cron Job - Runs every minute
cron.schedule('* * * * *', async () => {
    if (clientStatus !== 'READY') return;

    const now = new Date().toISOString();
    
    try {
        const dueEvents = await Event.find({ due_date: { $lte: now }, notified: 0 });

        if (dueEvents.length > 0) {
            const myNumberId = client.info.wid._serialized;

            for (const event of dueEvents) {
                const dateObj = new Date(event.due_date);
                const timeStr = dateObj.toLocaleDateString() + ' ' + dateObj.toLocaleTimeString();
                const message = `*Recordatorio de ${event.type === 'meeting' ? 'Reunión' : 'Tarea'}*\n\n` +
                                `*Título:* ${event.title}\n` +
                                `*Hora:* ${timeStr}\n` +
                                `${event.description ? `*Detalles:* ${event.description}\n` : ''}`;
                
                try {
                    await client.sendMessage(myNumberId, message);
                    console.log(`Notificación enviada para el evento ${event._id}`);
                    
                    event.notified = 1;
                    await event.save();
                } catch (error) {
                    console.error(`Error enviando mensaje para el evento ${event._id}:`, error);
                }
            }
        }
    } catch (err) {
        console.error('Cron job error:', err);
    }
});

app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

const PORT = 3001;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
