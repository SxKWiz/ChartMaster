import type { OhlcvData } from '@/lib/types';

export async function fetchBinanceKlines(
  symbol: string,
  interval: string,
  limit: number = 500
): Promise<OhlcvData[]> {
  try {
    const url = `https://api.binance.com/api/v3/klines?symbol=${symbol.toUpperCase()}&interval=${interval}&limit=${limit}`;
    const response = await fetch(url);
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Failed to fetch data from Binance: ${errorData.msg || response.statusText}`);
    }
    const data = await response.json();
    
    // Binance returns: [time, open, high, low, close, volume, ...]
    return data.map((d: any) => ({
      time: d[0] / 1000,
      open: parseFloat(d[1]),
      high: parseFloat(d[2]),
      low: parseFloat(d[3]),
      close: parseFloat(d[4]),
      volume: parseFloat(d[5]),
    }));
  } catch (error) {
    console.error("Binance API Error:", error);
    // Return empty array or re-throw to be handled by caller
    throw error;
  }
}
