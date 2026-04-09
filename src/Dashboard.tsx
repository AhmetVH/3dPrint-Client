import React, { useState } from 'react';
import { usePrinterHub } from './hooks/usePrinterHub';
import SummaryBar from './components/SummaryBar';
import PrinterCard from './components/PrinterCard';
import AssignJobModal from './components/AssignJobModal';
import { Layout, RefreshCcw, Activity } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { printers, status, sendCommand } = usePrinterHub();
  const [assignTargetId, setAssignTargetId] = useState<string | null>(null);

  const handleAssignSubmit = async (name: string, duration: number, filament: number) => {
    if (!assignTargetId) return;
    try {
      await sendCommand(assignTargetId, 'JobAssigned', { 
        jobName: name, 
        estimatedDurationHours: duration, 
        filamentRequiredGrams: filament 
      });
    } catch (error) {
      alert('Failed to assign job');
    }
  };

  return (
    <div className="dashboard">
      <header className="header glass">
        <div className="container header-content">
          <div className="logo-section">
            <div className="logo">3D</div>
            <div>
              <h1>Printer Farm</h1>
              <p className="subtitle">Live System Overview</p>
            </div>
          </div>
          
          <div className={`connection-status ${status.toLowerCase()}`}>
            <Activity size={14} className={status === 'Connected' ? 'pulse' : ''} />
            <span className="mono">{status}</span>
          </div>
        </div>
      </header>

      <SummaryBar printers={printers} />

      <main className="container">
        <div className="grid">
          {printers.map(printer => (
            <PrinterCard 
              key={printer.id} 
              printer={printer} 
              onAssign={(id) => setAssignTargetId(id)}
              onCommand={sendCommand}
            />
          ))}
        </div>
      </main>

      <AssignJobModal 
        isOpen={!!assignTargetId}
        onClose={() => setAssignTargetId(null)}
        onSubmit={handleAssignSubmit}
      />

      <footer className="footer container">
        <p className="mono">3D Printer Simulator Engine v1.0.0 — &copy; {new Date().getFullYear()}</p>
      </footer>

      <style>{`
        .dashboard {
          min-height: 100vh;
          padding-bottom: 40px;
        }
        .header {
          padding: 20px 0;
          border-left: none;
          border-right: none;
          border-top: none;
          margin-bottom: 0;
        }
        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .logo-section {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .logo {
          width: 44px;
          height: 44px;
          background: var(--accent);
          border-radius: 12px;
          display: grid;
          place-items: center;
          color: white;
          font-family: 'JetBrains Mono', monospace;
          font-weight: 800;
          font-size: 18px;
          box-shadow: 0 4px 14px rgba(59, 130, 246, 0.4);
        }
        .subtitle {
          font-size: 11px;
          color: var(--text-dim);
          text-transform: uppercase;
          letter-spacing: 0.15em;
          margin-top: 2px;
        }
        .connection-status {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          padding: 6px 14px;
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border);
        }
        .connection-status.connected { color: var(--green); border-color: rgba(34, 197, 94, 0.3); }
        .connection-status.reconnecting { color: var(--yellow); }
        .connection-status.disconnected { color: var(--red); }
        
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
        .pulse { animation: pulse 2s infinite; }

        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
          gap: 24px;
          padding: 24px 0;
        }

        .footer {
          margin-top: 40px;
          padding-top: 24px;
          border-top: 1px solid var(--border);
          text-align: center;
          color: var(--text-muted);
          font-size: 11px;
        }

        @media (max-width: 768px) {
          .grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
