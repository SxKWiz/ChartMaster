"use client";

import { createChart, type IChartApi, type ISeriesApi, type CandlestickData, type UTCTimestamp } from 'lightweight-charts';
import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { useTheme } from '../layout/theme-provider';

interface ChartProps {
  data: CandlestickData<UTCTimestamp>[];
  volumeData: { time: UTCTimestamp; value: number; color: string }[];
}

export interface CandlestickChartRef {
  takeScreenshot: () => string | undefined;
}

const CandlestickChart = forwardRef<CandlestickChartRef, ChartProps>(({ data, volumeData }, ref) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candlestickSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);

  const { theme } = useTheme();
  
  const isDark = theme === 'dark';

  useEffect(() => {
    if (!chartContainerRef.current) return;

    chartRef.current = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: 400,
      layout: {
        background: { color: isDark ? '#191919' : '#FFFFFF' },
        textColor: isDark ? '#D1D4DC' : '#333',
      },
      grid: {
        vertLines: { color: isDark ? '#2B2B43' : '#E6E6E6' },
        horzLines: { color: isDark ? '#2B2B43' : '#E6E6E6' },
      },
      timeScale: {
        borderColor: isDark ? '#484848' : '#D1D4DC',
      },
    });

    candlestickSeriesRef.current = chartRef.current.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });
    
    volumeSeriesRef.current = chartRef.current.addHistogramSeries({
      color: '#26a69a',
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: '',
    });
    chartRef.current.priceScale('').applyOptions({
        scaleMargins: {
            top: 0.7,
            bottom: 0,
        },
    });

    const handleResize = () => {
      if (chartRef.current && chartContainerRef.current) {
        chartRef.current.resize(chartContainerRef.current.clientWidth, 400);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chartRef.current?.remove();
    };
  }, [isDark]);

  useEffect(() => {
    if (chartRef.current) {
        chartRef.current.applyOptions({
            layout: {
                background: { color: isDark ? '#191919' : '#FFFFFF' },
                textColor: isDark ? '#D1D4DC' : '#333',
            },
            grid: {
                vertLines: { color: isDark ? '#2B2B43' : '#E6E6E6' },
                horzLines: { color: isDark ? '#2B2B43' : '#E6E6E6' },
            },
        });
    }
  }, [isDark]);

  useEffect(() => {
    if (candlestickSeriesRef.current) {
      candlestickSeriesRef.current.setData(data);
    }
    if (volumeSeriesRef.current) {
      volumeSeriesRef.current.setData(volumeData);
    }
    chartRef.current?.timeScale().fitContent();
  }, [data, volumeData]);

  useImperativeHandle(ref, () => ({
    takeScreenshot: () => {
      return chartRef.current?.takeScreenshot().toDataURL();
    },
  }));

  return <div ref={chartContainerRef} className="w-full h-[400px]" />;
});

CandlestickChart.displayName = 'CandlestickChart';
export default CandlestickChart;
