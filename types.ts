
export type Page = 'home' | 'scanner' | 'result' | 'history' | 'settings';

export interface ScanResult {
  id: string;
  data: string;
  isAuthentic: boolean;
  timestamp: number;
}
