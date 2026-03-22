import { useState } from 'react';
import axios from 'axios';
import { X } from 'lucide-react';

export default function AddEventForm({ apiUrl, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'task',
    due_date: new Date(Date.now() + 3600000).toISOString().slice(0, 16) // Default 1 hour ahead
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Convert local datetime-local to ISO string
      const fullIsoDate = new Date(formData.due_date).toISOString();
      await axios.post(`${apiUrl}/events`, {
        ...formData,
        due_date: fullIsoDate
      });
      onSuccess();
    } catch (err) {
      console.error(err);
      alert('Error saving the reminder.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel modal-content">
        <div className="modal-header">
          <h2>New Reminder</h2>
          <button className="btn ghost" onClick={onClose} style={{ padding: '0.5rem' }}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Title</label>
            <input 
              type="text" 
              className="input" 
              required
              placeholder="e.g. Doctor Appointment"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>

          <div className="input-group">
            <label>Description (Optional)</label>
            <textarea 
              className="textarea" 
              rows={3}
              placeholder="Additional details..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            ></textarea>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="input-group">
              <label>Type</label>
              <select 
                className="select"
                value={formData.type}
                onChange={e => setFormData({...formData, type: e.target.value})}
              >
                <option value="task">Task / Tarea</option>
                <option value="meeting">Meeting / Reunión</option>
              </select>
            </div>

            <div className="input-group">
              <label>Date & Time</label>
              <input 
                type="datetime-local" 
                className="input" 
                required
                value={formData.due_date}
                onChange={e => setFormData({...formData, due_date: e.target.value})}
              />
            </div>
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Saving...' : 'Save Reminder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
