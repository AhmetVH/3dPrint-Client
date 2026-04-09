import React from 'react';
import type { PrinterUpdate } from '../types/printer';

interface SummaryBarProps {
  printers: PrinterUpdate[];
}

const SummaryBar: React.FC<SummaryBarProps> = ({ printers }) => {
  const counts = {
    Offline: 0,
    Idle: 0,
    Heating: 0,
    Printing: 0,
    Cooling: 0,
    Paused: 0,
    Error: 0,
  };

  printers.forEach((p) => {
    if (counts[p.status] !== undefined) {
      counts[p.status]++;
    }
  });

  const colors: Record<string, string> = {
    Offline: 'var(--text-dim)',
    Idle: 'var(--green)',
    Heating: 'var(--yellow)',
    Printing: 'var(--accent)',
    Cooling: 'var(--cyan)',
    Paused: 'var(--purple)',
    Error: 'var(--red)',
  };

  return (
    <div className="summary-bar-container glass">
      <div className="container">
        <div className="summary-bar">
          {Object.entries(counts).map(([status, count]) => (
            <div key={status} className="summary-item">
              <div className="count" style={{ color: colors[status] }}>
                {count}
              </div>
              <div className="label">{status}</div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .summary-bar-container {
          padding: 16px 0;
          border-left: none;
          border-right: none;
          margin-bottom: 24px;
        }
        .summary-bar {
          display: flex;
          justify-content: space-between;
          gap: 16px;
        }
        .summary-item {
          flex: 1;
          text-align: center;
          padding: 8px;
          border-right: 1px solid var(--border);
        }
        .summary-item:last-child {
          border-right: none;
        }
        .summary-item .count {
          font-family: 'JetBrains Mono', monospace;
          font-size: 28px;
          font-weight: 700;
          line-height: 1;
        }
        .summary-item .label {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-dim);
          margin-top: 4px;
        }
        @media (max-width: 768px) {
          .summary-bar {
            flex-wrap: wrap;
          }
          .summary-item {
            flex: 1 1 30%;
            border-bottom: 1px solid var(--border);
            border-right: none;
          }
          .summary-item:nth-child(3n) {
            border-right: none;
          }
        }
      `}</style>
    </div>
  );
};

export default SummaryBar;
