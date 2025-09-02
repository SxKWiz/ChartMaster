# **App Name**: CryptoAI ChartMaster

## Core Features:

- Single-Agent AI Analysis: Connect to Binance public API to fetch real-time OHLCV data and tradingview lightweight candlestick chart, then uses Gemini 2.5 Pro (via Genkit) to provide a strict, non-creative summary analysis and trade signal (entry price range, take profit/profits, and stop loss).
- Multi-Agent AI Analysis: Utilize four AI agents (via Genkit and Gemini 2.5 Pro) to analyze the same chart data. The agents cross-review each other's results, and a final supervisor agent refines a consensus analysis and provides a strict trade signal using a tool for integrating individual agent analyses.
- Real-time Chart Display: Display real-time candlestick charts via TradingView Lightweight Charts library, updated with data from the Binance API.
- Analysis History: Maintain a history of past AI analyses and trade signals with firebase, allowing users to review previous recommendations and performance.
- Settings Page: Provide a settings page where users can configure parameters, though firebase, but with only a light-mode and dark-mode setting as this is an MVP application.
- Home Page: A welcome and landing page introducing all of the app capabilities, but no bells or whistles.

## Style Guidelines:

- Primary color: Deep indigo (#4B0082) to convey trust, stability, and intelligence.
- Background color: Very dark gray (#222222) to ensure that the other colors have maximal contrast and legibility, providing optimal chart readability.
- Accent color: Electric violet (#8F00FF) to highlight key analysis insights and actionable elements like the 'Analyze' button.
- Font: 'Inter' sans-serif font for both headings and body copy. This sans-serif type provides optimal legibility with a machined, objective, neutral look.
- Use clean, minimalist icons to represent different crypto assets and analysis features. These should be in a high contrast style.
- The layout should be clean and intuitive, with a focus on chart clarity and ease of access to AI analysis results. A dashboard-style layout would work well.
- Subtle animations could be added when loading new chart data or when the AI is processing an analysis to signify activity and keep the user engaged, though this should not be prioritized during MVP development.