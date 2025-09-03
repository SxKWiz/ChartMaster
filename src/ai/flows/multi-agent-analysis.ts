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
      "A URL of the candlestick chart image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
});
export type MultiAgentAnalysisInput = z.infer<typeof MultiAgentAnalysisInputSchema>;

// Define the output schema for individual agents
const AgentAnalysisOutputSchema = z.object({
  analysisSummary: z.string().describe('A summary of the chart analysis.'),
  tradeSignal: z.object({
    entryPriceRange: z.string().describe('The entry price range for the trade.'),
    takeProfit: z.string().describe('The take profit price for the trade.'),
    stopLoss: z.string().describe('The stop loss price for the trade.'),
  }).describe('Trade signal details including entry, take profit, and stop loss.'),
});
export type AgentAnalysisOutput = z.infer<typeof AgentAnalysisOutputSchema>;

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

// Define the prompt for the individual AI agents
const agentPrompt = ai.definePrompt({
  name: 'agentPrompt',
  input: {schema: MultiAgentAnalysisInputSchema},
  output: {schema: AgentAnalysisOutputSchema},
  prompt: `You are an expert cryptocurrency trader providing analysis and trade signals.

Analyze the provided candlestick chart image and OHLCV data to provide a summary analysis and a trade signal.

The trade signal should include:
- entry price range
- take profit price
- stop loss price

Be very strict with the analysis and trade signal. Do not be creative. Focus on providing accurate and precise information.

Chart Image: {{media url=chartImageUrl}}
OHLCV Data: {{{json ohlcvData}}}

Analysis Summary:
Trade Signal:`,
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

// Define the prompt for the supervisor agent
const supervisorPrompt = ai.definePrompt({
  name: 'supervisorPrompt',
  input: { schema: z.object({ analyses: z.array(AgentAnalysisOutputSchema) }) },
  output: { schema: MultiAgentAnalysisOutputSchema },
  prompt: `You are a supervisor AI agent. You have received analyses from multiple expert trading agents.
Your task is to review these analyses, synthesize them, and produce a single, refined consensus analysis and a final trade signal.

Here are the analyses from the agents:
{{#each analyses}}
- Agent Analysis: {{{json this}}}
{{/each}}

Based on all the provided analyses, generate a final consensus analysis and trade signal with multiple take profit levels.
`,
});


// Define the flow for the multi-agent analysis
const multiAgentAnalysisFlow = ai.defineFlow(
  {
    name: 'multiAgentAnalysisFlow',
    inputSchema: MultiAgentAnalysisInputSchema,
    outputSchema: MultiAgentAnalysisOutputSchema,
  },
  async input => {
    // Call four AI agents to analyze the chart data
    const agentPromises = [
      agentPrompt(input),
      agentPrompt(input),
      agentPrompt(input),
      agentPrompt(input),
    ];

    const agentResults = await Promise.allSettled(agentPromises);

    // Filter out rejected promises and extract the valid structured outputs
    const agentAnalyses = agentResults
      .filter((result): result is PromiseFulfilledResult<{ output: AgentAnalysisOutput }> =>
        result.status === 'fulfilled' &&
        result.value !== null &&
        result.value.output !== null &&
        typeof result.value.output === 'object' &&
        result.value.output.analysisSummary &&
        result.value.output.tradeSignal
      )
      .map(result => result.value.output);

    if (agentAnalyses.length === 0) {
      console.error("All agent analyses failed or returned null.", agentResults);
      throw new Error('All AI agents failed to provide a valid analysis.');
    }

    // Call the supervisor agent to refine a consensus analysis
    const supervisorResult = await supervisorPrompt({ analyses: agentAnalyses });
    
    if (!supervisorResult.output) {
        throw new Error('Supervisor agent failed to produce a valid output.');
    }

    return supervisorResult.output;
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
