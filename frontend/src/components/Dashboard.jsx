import { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Plus, Trash2, Calendar, CheckSquare } from 'lucide-react';
import AddEventForm from './AddEventForm';

export default function Dashboard({ apiUrl }) {
  const [events, setEvents] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchEvents = async () => {
    try {
      const { data } = await axios.get(`${apiUrl}/events`);
      setEvents(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEvents();
    const interval = setInterval(fetchEvents, 10000);
    return () => clearInterval(interval);
  }, []);

  const deleteEvent = async (id) => {
    if (!confirm('Are you sure you want to delete this reminder?')) return;
    try {
      await axios.delete(`${apiUrl}/events/${id}`);
      fetchEvents();
    } catch (err) {
      console.error(err);
    }
  };

  const pendingEvents = events.filter(e => e.notified === 0);
  const completedEvents = events.filter(e => e.notified === 1);

  return (
    <div className="glass-panel" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Your Reminders</h2>
        <button className="btn" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} />
          New Reminder
        </button>
      </div>

      {pendingEvents.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>
          <Calendar size={48} style={{ opacity: 0.5, margin: '0 auto 1rem' }} />
          <p>You don't have any upcoming tasks or meetings.</p>
        </div>
      ) : (
        <div className="event-list">
          {pendingEvents.map(event => (
            <div key={event.id} className="glass-panel event-card">
              <div className="event-info">
                <h3>{event.title}</h3>
                {event.description && <p>{event.description}</p>}
                <div className="event-meta">
                  <span className={`badge ${event.type}`}>
                    {event.type === 'meeting' ? 'Reunión' : 'Tarea'}
                  </span>
                  <span>
                    {format(new Date(event.due_date), "PPp", { locale: es })}
                  </span>
                </div>
              </div>
              <button className="btn ghost danger" onClick={() => deleteEvent(event.id)}>
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <AddEventForm 
          apiUrl={apiUrl}
          onClose={() => setIsModalOpen(false)} 
          onSuccess={() => {
            setIsModalOpen(false);
            fetchEvents();
          }} 
        />
      )}
    </div>
  );
}
