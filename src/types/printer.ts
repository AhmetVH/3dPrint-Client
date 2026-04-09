export type PrinterStatus = 'Offline' | 'Idle' | 'Heating' | 'Printing' | 'Cooling' | 'Paused' | 'Error';

export interface PrinterUpdate {
  id: string;
  name: string;
  brand: string;
  model: string;
  printerType: string;
  status: PrinterStatus;
  nozzleTemp: number;
  targetNozzleTemp: number;
  bedTemp: number;
  targetBedTemp: number;
  feedRate: number;
  progress: number;
  filamentRemainingGrams: number;
  hasFilamentWarning: boolean;
  hasFilamentRunout: boolean;
  currentJobName?: string;
  estimatedRemainingHours?: number;
  errorMessage?: string;
  permittedTriggers: string[];
}
