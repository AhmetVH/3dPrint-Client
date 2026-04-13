import React from 'react';
import { motion } from 'framer-motion';
import type { PrinterUpdate } from '../types/printer';
import { Thermometer, Timer, Cpu, Box, AlertTriangle, Play, RotateCcw, Plus } from 'lucide-react';

interface PrinterCardProps {
  printer: PrinterUpdate;
  onAssign: (id: string) => void;
  onCommand: (id: string, trigger: string) => void;
}

const PrinterCard: React.FC<PrinterCardProps> = ({ printer, onAssign, onCommand }) => {
  const statusClass = printer.status.toLowerCase();
  
  const getTempColor = (t: number) => {
    if (t > 150) return 'var(--orange)';
    if (t > 60) return 'var(--yellow)';
    return 'var(--cyan)';
  };

  const filamentPct = (printer.filamentRemainingGrams / 2000) * 100;
  const filamentStatus = printer.hasFilamentRunout ? 'runout' : printer.hasFilamentWarning ? 'warning' : '';

  const canAssign = printer.permittedTriggers.includes('JobAssigned');
  const canResume = printer.permittedTriggers.includes('Resume');
  const canReset = printer.permittedTriggers.includes('Reset');

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card glass"
    >
      <div className="card-header">
        <div>
          <div className="card-name">{printer.name}</div>
          <div className="card-model mono">{printer.brand} {printer.model} · {printer.printerType}</div>
        </div>
        <div className={`badge badge-${statusClass}`}>{printer.status}</div>
      </div>

      <div className="card-body">
        <div className="sensor-grid">
          <div className="sensor">
            <div className="sensor-label"><Thermometer size={10} /> Nozzle</div>
            <div className="sensor-value mono" style={{ color: getTempColor(printer.nozzleTemp) }}>
              {printer.nozzleTemp.toFixed(1)}°C <span className="target">→ {printer.targetNozzleTemp}°C</span>
            </div>
          </div>
          <div className="sensor">
            <div className="sensor-label"><Thermometer size={10} /> Bed</div>
            <div className="sensor-value mono" style={{ color: getTempColor(printer.bedTemp) }}>
              {printer.bedTemp.toFixed(1)}°C <span className="target">→ {printer.targetBedTemp}°C</span>
            </div>
          </div>
          <div className="sensor">
            <div className="sensor-label"><Cpu size={10} /> Feed Rate</div>
            <div className="sensor-value mono">{printer.feedRate.toFixed(2)}x</div>
          </div>
          <div className="sensor">
            <div className="sensor-label"><Box size={10} /> Filament</div>
            <div className="sensor-value mono" style={{ color: filamentStatus === 'runout' ? 'var(--red)' : filamentStatus === 'warning' ? 'var(--yellow)' : 'inherit' }}>
              {printer.filamentRemainingGrams.toFixed(0)}g
            </div>
          </div>
        </div>

        <div className="progress-section">
          <div className="progress-header">
            <div className="sensor-label">Progress</div>
            <div className="progress-pct mono">{printer.progress}%</div>
          </div>
          <div className="progress-track">
            <div 
              className={`progress-fill ${statusClass === 'printing' ? 'printing' : ''}`} 
              style={{ width: `${printer.progress}%` }} 
            />
          </div>
        </div>

        <div className="filament-section">
          <div className="progress-header">
            <div className="sensor-label">Filament Level</div>
          </div>
          <div className="filament-track">
            <div 
              className={`filament-fill ${filamentStatus}`} 
              style={{ width: `${Math.min(100, filamentPct)}%` }} 
            />
          </div>
        </div>

        {printer.currentJobName && (
          <div className="job-info">
            <span className="job-name"><Box size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }}/> {printer.currentJobName}</span>
            {printer.estimatedRemainingHours !== null && (
              <span className="mono"><Timer size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }}/> {printer.estimatedRemainingHours?.toFixed(1)}h left</span>
            )}
          </div>
        )}

        {printer.errorMessage && (
          <div className="error-msg">
            <AlertTriangle size={14} /> {printer.errorMessage}
          </div>
        )}
      </div>

      <div className="card-actions">
        {canAssign && (
          <button className="btn btn-outline-accent" onClick={() => onAssign(printer.id)}>
            <Plus size={14} /> Assign Job
          </button>
        )}
        {canResume && (
          <button className="btn btn-resume" onClick={() => onCommand(printer.id, 'Resume')}>
            <Play size={14} /> Resume
          </button>
        )}
        {canReset && (
          <button className="btn btn-reset" onClick={() => onCommand(printer.id, 'Reset')}>
            <RotateCcw size={14} /> Reset
          </button>
        )}
      </div>

      <style>{`
        .card {
          border-radius: 12px;
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .card:hover {
          background: rgba(25, 28, 40, 0.8);
          border-color: var(--border-strong);
          transform: translateY(-4px);
          box-shadow: var(--shadow-lg), var(--shadow-glow);
        }
        .card-header {
          padding: 20px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 1px solid var(--border);
        }
        .card-name {
          font-weight: 700;
          font-size: 16px;
          color: var(--text);
        }
        .card-model {
          font-size: 11px;
          color: var(--text-dim);
          margin-top: 2px;
        }
        .badge {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 6px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .badge-offline { background: #1e1e2a; color: #6b7394; }
        .badge-idle { background: rgba(34, 197, 94, 0.15); color: #22c55e; }
        .badge-heating { background: rgba(234, 179, 8, 0.15); color: #eab308; }
        .badge-printing { background: rgba(59, 130, 246, 0.15); color: #3b82f6; }
        .badge-cooling { background: rgba(6, 182, 212, 0.15); color: #06b6d4; }
        .badge-paused { background: rgba(168, 85, 247, 0.15); color: #a855f7; }
        .badge-error { background: rgba(239, 68, 68, 0.15); color: #ef4444; }

        .card-body { padding: 20px; }
        .sensor-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 20px;
        }
        .sensor { display: flex; flex-direction: column; gap: 4px; }
        .sensor-label {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--text-dim);
        }
        .sensor-value { font-size: 15px; font-weight: 600; }
        .sensor-value .target { font-size: 11px; opacity: 0.5; color: var(--text-dim) !important; font-weight: 400; }

        .progress-section { margin-top: 16px; }
        .progress-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        .progress-pct { font-size: 13px; font-weight: 700; color: var(--accent); }
        .progress-track {
          width: 100%;
          height: 8px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 4px;
          overflow: hidden;
        }
        .progress-fill {
          height: 100%;
          border-radius: 4px;
          background: var(--accent);
          transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }
        .progress-fill.printing::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          animation: shimmer 2s infinite;
        }

        .filament-section { margin-top: 12px; }
        .filament-track {
          width: 100%;
          height: 4px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 2px;
          overflow: hidden;
        }
        .filament-fill {
          height: 100%;
          background: var(--green);
          transition: width 0.6s ease;
        }
        .filament-fill.warning { background: var(--yellow); }
        .filament-fill.runout { background: var(--red); }

        .job-info {
          margin-top: 16px;
          padding: 10px 12px;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 8px;
          font-size: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: var(--text-dim);
        }
        .job-name { color: var(--text); font-weight: 600; }

        .error-msg {
          margin-top: 16px;
          padding: 10px 12px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 8px;
          color: var(--red);
          font-size: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .card-actions {
          padding: 16px 20px;
          border-top: 1px solid var(--border);
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .btn-resume { border-color: rgba(34, 197, 94, 0.3); color: var(--green); }
        .btn-resume:hover { background: rgba(34, 197, 94, 0.1); border-color: var(--green); }
        .btn-reset { border-color: rgba(239, 68, 68, 0.3); color: var(--red); }
        .btn-reset:hover { background: rgba(239, 68, 68, 0.1); border-color: var(--red); }
      `}</style>
    </motion.div>
  );
};

export default PrinterCard;
