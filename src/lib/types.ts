import { Timestamp } from "firebase/firestore";

export interface OhlcvData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface AnalysisResult {
  analysisSummary: string;
  tradeSignal: {
    entryPriceRange: string;
    takeProfit?: string;
    takeProfitLevels?: string[]; // For multi-agent
    stopLoss: string;
  };
}

export interface HistoryItem extends AnalysisResult {
  id: string;
  date: string | Timestamp;
  symbol: string;
  interval: string;
  mode: 'Single-Agent' | 'Multi-Agent';
  userId: string;
}

export interface UserSettings {
    theme: 'light' | 'dark';
}
