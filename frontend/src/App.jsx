import { useEffect, useState } from 'react';
import axios from 'axios';
import QRScanner from './components/QRScanner';
import Dashboard from './components/Dashboard';

const API_URL = '/api';

function App() {
  const [status, setStatus] = useState('LOADING'); // LOADING, QR_READY, AUTHENTICATED, READY, DISCONNECTED
  const [qrCode, setQrCode] = useState(null);

  const checkStatus = async () => {
    try {
      const res = await axios.get(`${API_URL}/status`);
      setStatus(res.data.status);
      setQrCode(res.data.qr);
    } catch (error) {
      console.error('Error fetching status', error);
      setStatus('DISCONNECTED');
    }
  };

  useEffect(() => {
    checkStatus();
    // Poll status every 3 seconds to see if WhatsApp is authenticated
    const interval = setInterval(checkStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container">
      <header className="header">
        <h1>ReminderBot</h1>
        <p>Your WhatsApp Personal Assistant</p>
      </header>

      <main>
        {status === 'LOADING' && (
          <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
            <div className="loader"></div>
            <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Connecting to server...</p>
          </div>
        )}

        {(status === 'QR_READY' || status === 'DISCONNECTED') && (
          <QRScanner qrCode={qrCode} status={status} />
        )}

        {(status === 'READY' || status === 'AUTHENTICATED') && (
          <Dashboard apiUrl={API_URL} />
        )}
      </main>
    </div>
  );
}

export default App;
