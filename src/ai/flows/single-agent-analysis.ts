'use server';

/**
 * @fileOverview Implements the Genkit flow for single AI agent analysis of cryptocurrency charts.
 *
 * - analyzeChart - Analyzes the chart and provides a trade signal.
 * - AnalyzeChartInput - The input type for analyzeChart.
 * - AnalyzeChartOutput - The output type for analyzeChart.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeChartInputSchema = z.object({
  ohlcvData: z.string().describe('OHLCV data for the chart, as a JSON string.'),
  chartImage: z
    .string()
    .describe(
      'A snapshot of the chart as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected description
    ),
});
export type AnalyzeChartInput = z.infer<typeof AnalyzeChartInputSchema>;

const AnalyzeChartOutputSchema = z.object({
  analysisSummary: z.string().describe('A summary of the chart analysis.'),
  tradeSignal: z.object({
    entryPriceRange: z.string().describe('The entry price range for the trade.'),
    takeProfit: z.string().describe('The take profit price for the trade.'),
    stopLoss: z.string().describe('The stop loss price for the trade.'),
  }).describe('Trade signal details including entry, take profit, and stop loss.'),
});
export type AnalyzeChartOutput = z.infer<typeof AnalyzeChartOutputSchema>;

export async function analyzeChart(input: AnalyzeChartInput): Promise<AnalyzeChartOutput> {
  return analyzeChartFlow(input);
}

const analyzeChartPrompt = ai.definePrompt({
  name: 'analyzeChartPrompt',
  input: {schema: AnalyzeChartInputSchema},
  output: {schema: AnalyzeChartOutputSchema},
  prompt: `You are an expert cryptocurrency trader providing analysis and trade signals.

  Analyze the provided candlestick chart image and OHLCV data to provide a summary analysis and a trade signal.

  The trade signal should include:
  - entry price range
  - take profit price
  - stop loss price

  Be very strict with the analysis and trade signal. Do not be creative. Focus on providing accurate and precise information.

  Chart Image: {{media url=chartImage}}
  OHLCV Data: {{{ohlcvData}}}

  Analysis Summary:
  Trade Signal:`, // Added chartImage and OHLCV data to the prompt
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const analyzeChartFlow = ai.defineFlow(
  {
    name: 'analyzeChartFlow',
    inputSchema: AnalyzeChartInputSchema,
    outputSchema: AnalyzeChartOutputSchema,
  },
  async input => {
    const {output} = await analyzeChartPrompt(input);
    return output!;
  }
);

