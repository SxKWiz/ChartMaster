import type { HistoryItem } from '@/lib/types';

export const mockHistory: HistoryItem[] = [
  {
    id: '1',
    date: '2024-05-20T10:30:00Z',
    symbol: 'BTCUSDT',
    interval: '4h',
    mode: 'Multi-Agent',
    analysisSummary: 'A strong bullish trend is identified with a potential breakout above the recent resistance level. RSI is not overbought, suggesting more room for upside movement.',
    tradeSignal: {
      entryPriceRange: '68,500 - 69,000',
      takeProfitLevels: ['72,000', '74,500'],
      stopLoss: '67,000',
    },
  },
  {
    id: '2',
    date: '2024-05-19T18:00:00Z',
    symbol: 'ETHUSDT',
    interval: '1h',
    mode: 'Single-Agent',
    analysisSummary: 'The asset is currently consolidating within a narrow range. A bearish divergence is spotted on the MACD, suggesting a potential downward move.',
    tradeSignal: {
      entryPriceRange: '3,780 - 3,800',
      takeProfit: '3,650',
      stopLoss: '3,850',
    },
  },
  {
    id: '3',
    date: '2024-05-19T14:45:00Z',
    symbol: 'SOLUSDT',
    interval: '1d',
    mode: 'Multi-Agent',
    analysisSummary: 'Following a significant correction, SOLUSDT has found strong support. A golden cross is forming on the daily chart, indicating a long-term bullish reversal.',
    tradeSignal: {
      entryPriceRange: '165 - 170',
      takeProfitLevels: ['190', '210', '240'],
      stopLoss: '155',
    },
  },
    {
    id: '4',
    date: '2024-05-18T09:00:00Z',
    symbol: 'BNBUSDT',
    interval: '1h',
    mode: 'Single-Agent',
    analysisSummary: 'Price is approaching a key resistance level. Volume is decreasing, indicating a potential rejection and pullback.',
    tradeSignal: {
      entryPriceRange: '585 - 588',
      takeProfit: '570',
      stopLoss: '595',
    },
  },
];
