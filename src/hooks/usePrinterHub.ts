import { useEffect, useState, useCallback, useRef } from 'react';
import * as signalR from '@microsoft/signalr';
import type { PrinterUpdate } from '../types/printer';

const HUB_URL = import.meta.env.VITE_HUB_URL || 'https://localhost:7218/hubs/printer';
const API_BASE = import.meta.env.VITE_API_URL || 'https://localhost:7218/api/printers';

export function usePrinterHub() {
  const [printers, setPrinters] = useState<PrinterUpdate[]>([]);
  const [connection, setConnection] = useState<signalR.HubConnection | null>(null);
  const [status, setStatus] = useState<'Connected' | 'Disconnected' | 'Reconnecting' | 'Failed'>('Disconnected');
  const isStarted = useRef(false);

  const loadInitial = useCallback(async () => {
    try {
      const response = await fetch(API_BASE);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setPrinters(data);
    } catch (error) {
      console.error('Failed to load initial printers:', error);
    }
  }, []);

  useEffect(() => {
    if (isStarted.current) return;
    isStarted.current = true;

    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL)
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(signalR.LogLevel.Information)
      .build();

    setConnection(newConnection);

    newConnection.on('ReceivePrinterUpdates', (data: PrinterUpdate[]) => {
      setPrinters(data);
    });

    newConnection.onreconnecting(() => setStatus('Reconnecting'));
    newConnection.onreconnected(() => setStatus('Connected'));
    newConnection.onclose(() => setStatus('Disconnected'));

    const start = async () => {
      try {
        await newConnection.start();
        setStatus('Connected');
        await loadInitial();
      } catch (err) {
        console.error('SignalR connection failed:', err);
        setStatus('Failed');
        setTimeout(start, 5000);
      }
    };

    start();

    return () => {
      newConnection.stop();
    };
  }, [loadInitial]);

  const sendCommand = useCallback(async (printerId: string, trigger: string, data?: any) => {
    try {
      const url = `${API_BASE}/${printerId}/trigger`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ trigger, ...data }),
      });

      if (!response.ok) {
        let errorMessage = 'Command failed';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch {
          // If not JSON, try text or just use default
          const errorText = await response.text();
          errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
      }
      return true;
    } catch (error) {
      console.error(`Failed to send command ${trigger}:`, error);
      throw error;
    }
  }, []);

  return { printers, status, sendCommand };
}
