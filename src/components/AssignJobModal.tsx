import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send } from 'lucide-react';

interface AssignJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, duration: number, filament: number) => void;
}

const AssignJobModal: React.FC<AssignJobModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('');
  const [filament, setFilament] = useState('');

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(name, parseFloat(duration), parseFloat(filament));
    setName('');
    setDuration('');
    setFilament('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="modal-overlay">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="modal glass"
          >
            <div className="modal-header">
              <h3>Assign Print Job</h3>
              <button className="close-btn" onClick={onClose}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleApply}>
              <div className="form-group">
                <label>Job Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  placeholder="e.g. Phone Case v2" 
                  required
                />
              </div>
              <div className="form-group">
                <label>Estimated Duration (hours)</label>
                <input 
                  type="number" 
                  value={duration} 
                  onChange={e => setDuration(e.target.value)} 
                  placeholder="2.5" 
                  step="0.1" 
                  min="0.1" 
                  required
                />
              </div>
              <div className="form-group">
                <label>Filament Required (grams)</label>
                <input 
                  type="number" 
                  value={filament} 
                  onChange={e => setFilament(e.target.value)} 
                  placeholder="45" 
                  step="1" 
                  min="1" 
                  required
                />
              </div>
              
              <div className="modal-actions">
                <button type="button" className="btn" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  <Send size={14} /> Assign Job
                </button>
              </div>
            </form>
          </motion.div>
          <style>{`
            .modal-overlay {
              position: fixed;
              inset: 0;
              background: rgba(0, 0, 0, 0.8);
              backdrop-filter: blur(8px);
              display: grid;
              place-items: center;
              z-index: 1000;
              padding: 20px;
            }
            .modal {
              width: 100%;
              max-width: 440px;
              padding: 32px;
              border-radius: 16px;
              box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            }
            .modal-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 24px;
            }
            .close-btn {
              background: transparent;
              border: none;
              color: var(--text-dim);
              cursor: pointer;
              padding: 4px;
              border-radius: 50%;
              transition: all 0.2s;
            }
            .close-btn:hover { background: var(--surface-hover); color: var(--text); }

            .form-group { margin-bottom: 20px; }
            .form-group label {
              display: block;
              font-size: 11px;
              text-transform: uppercase;
              letter-spacing: 0.1em;
              color: var(--text-dim);
              margin-bottom: 8px;
            }
            .form-group input {
              width: 100%;
              background: var(--bg);
              border: 1px solid var(--border);
              border-radius: 8px;
              padding: 12px 16px;
              color: var(--text);
              font-family: inherit;
              font-size: 14px;
              transition: all 0.2s;
              outline: none;
            }
            .form-group input:focus { border-color: var(--accent); background: var(--bg-subtle); }

            .modal-actions {
              display: flex;
              gap: 12px;
              justify-content: flex-end;
              margin-top: 32px;
            }
          `}</style>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AssignJobModal;
