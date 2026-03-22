import { QRCodeSVG } from 'qrcode.react';
import { Smartphone } from 'lucide-react';

export default function QRScanner({ qrCode, status }) {
  if (status === 'DISCONNECTED' && !qrCode) {
    return (
      <div className="glass-panel qr-container">
        <Smartphone size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
        <h2>WhatsApp is starting...</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
          Please wait while the WhatsApp client initializes.
        </p>
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="glass-panel qr-container">
      <Smartphone size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
      <h2>Link your WhatsApp</h2>
      <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
        Open WhatsApp on your phone, go to <b>Linked Devices</b> and scan this QR code.
      </p>

      {qrCode ? (
        <div className="qr-code-wrapper">
          <QRCodeSVG value={qrCode} size={256} level="H" />
        </div>
      ) : (
        <div className="loader" style={{ margin: '3rem 0' }}></div>
      )}

      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
        This code refreshes automatically.
      </p>
    </div>
  );
}
