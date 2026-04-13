import { useEffect, useState, useCallback, useRef } from 'react';
import * as signalR from '@microsoft/signalr';
import type { PrinterUpdate } from '../types/printer';

// KRİTİK DEĞİŞİKLİK: 
// Tam URL (https://localhost...) yerine sadece path (yol) kullanıyoruz.
// Vite Proxy bu istekleri yakalayıp backend'e yönlendirecek.
const HUB_URL = '/hubs/printer'; 
const API_BASE = '/api/printers';

export function usePrinterHub() {
  const [printers, setPrinters] = useState<PrinterUpdate[]>([]);
  const [_connection, setConnection] = useState<signalR.HubConnection | null>(null);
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
      let url: string;
      let body: string | undefined;
 
      if (trigger === 'JobAssigned') {
        url = `${API_BASE}/${printerId}/assign-job`;
        body = JSON.stringify({
          name: data?.jobName ?? data?.name ?? 'Manuel İş',
          estimatedDurationHours: data?.estimatedDurationHours ?? 2.0,
          filamentRequiredGrams: data?.filamentRequiredGrams ?? 50.0,
        });
      } else if (trigger === 'Resume') {
        url = `${API_BASE}/${printerId}/resume`;
      } else if (trigger === 'Reset') {
        url = `${API_BASE}/${printerId}/reset`;
      } else {
        throw new Error(`Bilinmeyen trigger: ${trigger}`);
      }
 
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });
 
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Command failed');
      }
      return true;
    } catch (error) {
      console.error(`Failed to send command ${trigger}:`, error);
      throw error;
    }
  }, []);
 
  return { printers, status, sendCommand };
}