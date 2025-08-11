# 🤖 L1ngual Crypto Twitter Bot

[![Node.js](https://img.shields.io/badge/node-%3E%3D18-green)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Built with pnpm](https://img.shields.io/badge/Built%20with-pnpm-orange)](https://pnpm.io)

A **Node.js + TypeScript** bot that fetches top crypto headlines, summarizes them with AI, and formats them into a **Twitter-ready thread** — perfect for daily automated crypto news posts.

---

## 📸 Example Output

Crypto headlines — 2025-08-09
• These three catalysts will help Bitcoin break $122K
Bitcoin may hit $122K in 2025 due to global money supply growth, ETF adoption, and retail demand.
Why: Highlights key drivers for Bitcoin's potential surge, aiding investor…
• VivoPower shares jump 32% on $100M Ripple buy plan to boost XRP treasury
VivoPower shares surged 32% after announcing a $100M plan to buy Ripple Labs shares, boosting XRP treasury exposure.
Why: Signals strong institutional interest in Ripple and XRP, potentially driving…
...


---

## 🚀 Features
- 🔍 **Fetches crypto news** from multiple RSS feeds
- 📊 **Ranks** stories by importance
- ✍ **Summarizes** each article using AI (via OpenRouter)
- 🧵 **Composes a Twitter thread** automatically
- 🖥 **Outputs** results to the console for review or manual posting

---

## 🛠 Tech Stack
- **Language:** TypeScript
- **Runtime:** Node.js
- **Packages:** RSS Parser, Axios, Zod, jsdom
- **AI Provider:** OpenRouter (default: free model)
- **Build Tools:** pnpm, tsx
- **Lint/Format:** ESLint, Prettier

---

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/l1ngual-crypto-twitter-bot.git
   cd l1ngual-crypto-twitter-bot
pnpm install
cp .env.example .env
PROVIDER=openrouter
OPENROUTER_API_KEY=sk-...
OPENROUTER_MODEL=deepseek/deepseek-chat-v3-0324:free
MAX_ITEMS=5
pnpm dev



📌 Roadmap

 Automate posting to Twitter/X
 
 Add more crypto news sources
 
 Support multiple AI models with fallback
 
 Deploy with a cloud scheduler






📄 License
MIT License — feel free to use and modify.


Auther - me nathan AKA delboy


# L1ngual Twitter Bot

## Quick start

1. Copy `.env.example` to `.env` and fill values.
2. Install dependencies: `pnpm i`
3. Dry run: `pnpm dev` (no posting)
4. Post once: `pnpm run post:once`
5. Schedule daily posting: `pnpm run post:schedule`

## Env

See `.env.example` for all keys. Required for posting:
- `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, `X_ACCESS_SECRET`
- `POST_TIMEZONE` (default `UTC`), `POST_CRON` (default `0 13 * * *`)
- Summaries: set `PROVIDER` and relevant API keys.


