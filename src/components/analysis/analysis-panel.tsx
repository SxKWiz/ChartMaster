"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, AlertCircle } from 'lucide-react';
import CandlestickChart, { type CandlestickChartRef } from './candlestick-chart';
import { AnalysisResultCard } from './analysis-result-card';
import { fetchBinanceKlines } from '@/lib/binance';
import type { OhlcvData, AnalysisResult } from '@/lib/types';
import { analyzeChart } from '@/ai/flows/single-agent-analysis';
import { multiAgentAnalysis } from '@/ai/flows/multi-agent-analysis';
import { saveAnalysis } from '@/services/history';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { useAuth } from '@/hooks/use-auth';

const symbols = ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT', 'ADAUSDT'];
const intervals = ['15m', '1h', '4h', '1d'];

type AnalysisMode = 'single' | 'multi';

export default function AnalysisPanel() {
  const [mode, setMode] = useState<AnalysisMode>('single');
  const [symbol, setSymbol] = useState('BTCUSDT');
  const [interval, setInterval] = useState('1h');
  const [chartData, setChartData] = useState<OhlcvData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const chartRef = useRef<CandlestickChartRef>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const loadChartData = async () => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
    try {
      const data = await fetchBinanceKlines(symbol, interval);
      setChartData(data);
    } catch (e: any) {
      setError(`Failed to load chart data: ${e.message}`);
      setChartData([]);
      toast({
        variant: 'destructive',
        title: 'Error Loading Data',
        description: e.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadChartData();
  }, [symbol, interval]);

  const handleAnalyze = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to run an analysis.',
      });
      return;
    }

    const chartImage = chartRef.current?.takeScreenshot();
    if (!chartImage) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not capture chart image.',
      });
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setError(null);
    try {
      let result;
      if (mode === 'single') {
        result = await analyzeChart({
          ohlcvData: JSON.stringify(chartData),
          chartImage: chartImage,
        });
      } else {
        const multiResult = await multiAgentAnalysis({
          ohlcvData: chartData,
          chartImageUrl: chartImage,
        });
        // Transform multi-agent result to match AnalysisResult interface
        result = {
          analysisSummary: multiResult.consensusAnalysis,
          tradeSignal: multiResult.tradeSignal,
        };
      }
      setAnalysisResult(result);
      
      // Save the analysis to Firestore
      await saveAnalysis({
        symbol,
        interval,
        mode: mode === 'single' ? 'Single-Agent' : 'Multi-Agent',
        result,
      }, user.uid);
      
      toast({
        title: 'Analysis Complete',
        description: 'The analysis has been saved to your history.',
      });

    } catch (e: any) {
      console.error('Analysis failed:', e);
      setError('An error occurred during AI analysis. Please try again.');
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: e.message || 'An unknown error occurred.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formattedVolumeData = chartData.map(d => ({
    time: d.time as any,
    value: d.volume,
    color: d.close > d.open ? 'rgba(38, 166, 154, 0.5)' : 'rgba(239, 83, 80, 0.5)',
  }));

  return (
    <div className="p-4 md:p-6 space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">AI Analysis</h1>
        <p className="text-muted-foreground">
          Select a market and let our AI agents provide a trade signal.
        </p>
      </header>

      <Tabs value={mode} onValueChange={(value) => setMode(value as AnalysisMode)} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="single">Single-Agent</TabsTrigger>
          <TabsTrigger value="multi">Multi-Agent</TabsTrigger>
        </TabsList>
        <TabsContent value="single" className="text-sm text-muted-foreground pt-2">
          A single, powerful Gemini 2.5 Pro agent for fast and strict analysis.
        </TabsContent>
        <TabsContent value="multi" className="text-sm text-muted-foreground pt-2">
          A team of 4 agents with a supervisor for a refined, consensus-based signal.
        </TabsContent>
      </Tabs>
      
      <Card>
        <CardHeader>
          <CardTitle>Market Selection</CardTitle>
          <CardDescription>Choose the cryptocurrency pair and time interval for analysis.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <Select value={symbol} onValueChange={setSymbol}>
            <SelectTrigger>
              <SelectValue placeholder="Select Symbol" />
            </SelectTrigger>
            <SelectContent>
              {symbols.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={interval} onValueChange={setInterval}>
            <SelectTrigger>
              <SelectValue placeholder="Select Interval" />
            </SelectTrigger>
            <SelectContent>
              {intervals.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button onClick={handleAnalyze} disabled={isAnalyzing || isLoading || !!error}>
            {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {isAnalyzing ? 'Analyzing...' : 'Run Analysis'}
          </Button>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card>
          <CardHeader>
            <CardTitle>{symbol} - {interval.toUpperCase()}</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-[400px] flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : error && !chartData.length ? (
                <div className="h-[400px] flex items-center justify-center">
                     <Alert variant="destructive" className="w-auto">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                </div>
            ) : (
              <CandlestickChart ref={chartRef} data={chartData as any} volumeData={formattedVolumeData} />
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          {isAnalyzing && (
            <Card className="flex flex-col items-center justify-center p-8 min-h-[400px]">
              <Loader2 className="h-12 w-12 animate-spin text-accent mb-4" />
              <p className="text-muted-foreground">AI is analyzing the chart...</p>
              <p className="text-sm text-muted-foreground/80">This may take a moment.</p>
            </Card>
          )}

          {error && !isAnalyzing && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Analysis Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {analysisResult && (
            <AnalysisResultCard result={analysisResult} mode={mode === 'single' ? 'Single-Agent' : 'Multi-Agent'}/>
          )}
        </div>
      </div>
    </div>
  );
}
