'use server';

/**
 * @fileOverview Implements the multi-agent AI analysis flow for crypto chart analysis.
 *
 * - multiAgentAnalysis - The main function to trigger the multi-agent analysis.
 * - MultiAgentAnalysisInput - The input type for the multiAgentAnalysis function, including OHLCV data.
 * - MultiAgentAnalysisOutput - The return type for the multiAgentAnalysis function, providing a refined consensus analysis and trade signal.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the schema for OHLCV data (Open, High, Low, Close, Volume)
const OhlcvSchema = z.object({
  open: z.number(),
  high: z.number(),
  low: z.number(),
  close: z.number(),
  volume: z.number(),
  time: z.number(),
});

// Define the input schema for the multi-agent analysis, including the OHLCV data
const MultiAgentAnalysisInputSchema = z.object({
  ohlcvData: z.array(OhlcvSchema).describe('Array of OHLCV data for the crypto chart.'),
  chartImageUrl: z
    .string()
    .describe(
      "A URL of the candlestick chart image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'." /* Updated description */
    ),
});
export type MultiAgentAnalysisInput = z.infer<typeof MultiAgentAnalysisInputSchema>;

// Define the output schema for the multi-agent analysis, including the refined analysis and trade signal
const MultiAgentAnalysisOutputSchema = z.object({
  consensusAnalysis: z.string().describe('Refined consensus analysis from the supervisor agent.'),
  tradeSignal: z.object({
    entryPriceRange: z.string().describe('Entry price range for the trade.'),
    takeProfitLevels: z.array(z.string()).describe('Array of take profit levels.'),
    stopLoss: z.string().describe('Stop loss level for the trade.'),
  }).describe('Trade signal based on the consensus analysis.'),
});
export type MultiAgentAnalysisOutput = z.infer<typeof MultiAgentAnalysisOutputSchema>;

// Define the tool to integrate individual agent analyses
const integrateAgentAnalyses = ai.defineTool(
  {
    name: 'integrateAgentAnalyses',
    description: 'Integrates individual agent analyses to produce a refined consensus analysis and trade signal.',
    inputSchema: z.array(z.string()).describe('Array of individual agent analyses.'),
    outputSchema: MultiAgentAnalysisOutputSchema,
  },
  async (agentAnalyses) => {
    // Implement the logic to integrate agent analyses and produce a refined consensus analysis and trade signal
    // This is a placeholder implementation; replace with actual logic
    console.log('Integrating agent analyses:', agentAnalyses);
    return {
      consensusAnalysis: `Consensus analysis based on ${agentAnalyses.length} agents.`, // Placeholder
      tradeSignal: {
        entryPriceRange: 'Placeholder entry price range',
        takeProfitLevels: ['Placeholder take profit 1', 'Placeholder take profit 2'],
        stopLoss: 'Placeholder stop loss',
      },
    };
  }
);

// Define the prompt for the individual AI agents
const agentPrompt = ai.definePrompt({
  name: 'agentPrompt',
  input: {schema: z.object({
    ohlcvData: z.string(),
    chartImageUrl: z.string(),
  })},
  output: {schema: z.string()},
  prompt: `You are an expert crypto trading agent analyzing the following chart data and image to provide a trade signal.

OHLCV Data: {{{ohlcvData}}}
Chart Image: {{media url=chartImageUrl}}

Provide a detailed analysis of the chart and a trade signal including entry price range, take profit levels, and stop loss. Be strict and avoid creativity.

YOUR ANALYSIS:`, /* Updated Prompt */
});

// Define the flow for the multi-agent analysis
const multiAgentAnalysisFlow = ai.defineFlow(
  {
    name: 'multiAgentAnalysisFlow',
    inputSchema: MultiAgentAnalysisInputSchema,
    outputSchema: MultiAgentAnalysisOutputSchema,
  },
  async input => {
    const stringifiedInput = {
      ...input,
      ohlcvData: JSON.stringify(input.ohlcvData),
    }
    
    // Call four AI agents to analyze the chart data
    const agentPromises = [
      agentPrompt(stringifiedInput),
      agentPrompt(stringifiedInput),
      agentPrompt(stringifiedInput),
      agentPrompt(stringifiedInput),
    ];

    const agentResults = await Promise.allSettled(agentPromises);

    // Filter out rejected promises and extract the valid string outputs
    const agentAnalyses = agentResults
      .filter((result): result is PromiseFulfilledResult<{ output: string | null }> => result.status === 'fulfilled')
      .map(result => result.value.output)
      .filter((output): output is string => typeof output === 'string');
      
    if (agentAnalyses.length === 0) {
      throw new Error('All AI agents failed to provide a valid analysis.');
    }
    
    // Call the supervisor agent to refine a consensus analysis and provide a trade signal using the tool
    const integrationResult = await integrateAgentAnalyses(agentAnalyses);

    return integrationResult;
  }
);

/**
 * Triggers the multi-agent analysis flow.
 * @param input - The input for the multi-agent analysis.
 * @returns A promise that resolves with the refined consensus analysis and trade signal.
 */
export async function multiAgentAnalysis(input: MultiAgentAnalysisInput): Promise<MultiAgentAnalysisOutput> {
  return multiAgentAnalysisFlow(input);
}
