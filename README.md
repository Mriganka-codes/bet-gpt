# 🐋 Degen — Polymarket Whale Tracker Analyzer

A Discord bot that analyzes [Polymarket](https://polymarket.com/) whale tracker bet alerts using OS models from [Groq](https://groq.com/) AI. When you reply to a whale alert and mention the bot, it scans channel history for related bets on the same market, structures the data into JSON, and delivers a sharp, concise analysis — telling you whether to **FOLLOW**, **FADE**, or **SKIP** the trade.

---
**specially built for [The whale tracker](https://github.com/Mriganka-codes/polymarket-big_bets-track)**

## ✨ Features

- **Whale Alert Detection** — Identifies whale tracker alerts from both plain text and Discord embeds
- **Structured Data Extraction** — Parses trader profiles, odds, sizing, PnL, and tier info into clean JSON
- **Smart Market Matching** — Normalized exact matching to find related bets across channel history
- **Channel History Scanning** — Scans up to 500 recent messages (configurable) for bets on the same market
- **AI-Powered Analysis** — Sends structured bet data to Groq (GPT-oss-120B) for fast, consistent analysis
- **Actionable Verdicts** — Every analysis ends with a clear **FOLLOW / FADE / SKIP** recommendation
- **Rate Limit Handling** — Gracefully handles Groq API rate limits with user-friendly messages

---
## Screenshots

<div align="center">
  <img width="477" height="367" alt="image" src="https://github.com/user-attachments/assets/b2438920-c0cf-4ad7-80bd-183d10a5f7c2" />
  &nbsp;&nbsp;&nbsp;
  <img width="485" height="468" alt="image" src="https://github.com/user-attachments/assets/774165b0-fb8f-4622-afe3-f4416b388077" />
</div>


---

## 📁 Project Structure

```
degen/
├── index.js                        # Entry point — logs in the bot
├── config.js                       # Tokens & settings
├── package.json
├── bot/
│   ├── client.js                   # Discord client setup (intents, partials)
│   ├── events.js                   # Event listeners (ready, messageCreate)
│   └── handlers/
│       └── mentionHandler.js       # Orchestrates the full analysis flow
├── utils/
│   ├── betParser.js                # Detects & parses whale alerts (text + embeds)
│   ├── betStructurer.js            # Converts raw bet text → structured JSON
│   ├── channelScanner.js           # Fetches channel history, finds related bets
│   └── promptBuilder.js            # Builds the Groq analysis prompt
└── services/
    └── groqService.js              # Groq API integration
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18.0.0 or higher (requires native `fetch`)
- A [Discord Bot Token](https://discord.com/developers/applications)
- A [Groq API Key](https://console.groq.com/keys) (free tier available)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/degen.git
cd degen
```

### 2. Install Dependencies

```bash
npm install
```

This installs:
- **[discord.js](https://discord.js.org/)** `^14.0.0` — Discord API wrapper
- **[dotenv](https://www.npmjs.com/package/dotenv)** — Loads environment variables from `.env`

> **Note:** Groq uses the native `fetch` API (built into Node.js 18+), no additional SDK required.

### 3. Set Up Environment Variables

Copy the example env file and fill in your credentials:

```bash
cp .env.example .env
```

Then edit `.env`:

```env
DISCORD_TOKEN=your_discord_bot_token_here
GROQ_API_KEY=your_groq_api_key_here
```

> ⚠️ **The `.env` file is gitignored and will never be committed.** Your tokens stay local.

### 4. Start the Bot

```bash
npm start
```

You should see:

```
✅ Degen is online as Degen#1234
```

---

## 🤖 Discord Bot Setup

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a **New Application** → go to the **Bot** tab
3. Enable these **Privileged Gateway Intents**:
   - ✅ Message Content Intent
   - ✅ Server Members Intent (optional)
4. Go to **OAuth2 → URL Generator**:
   - Scopes: `bot`
   - Permissions: `Send Messages`, `Read Message History`, `Read Messages/View Channels`
5. Use the generated URL to invite the bot to your server

---

## 💬 Usage

1. In a Discord channel where whale tracker alerts are posted:
2. **Reply** to a whale tracker bet alert message
3. **Mention** the bot in your reply (e.g., `@Degen`)
4. The bot will:
   - Extract text from the message (including embeds)
   - Validate it's a whale alert
   - Parse trader profile, odds, sizing into structured JSON
   - Scan channel history for other bets on the same market
   - Send structured data to Groq for analysis
   - Reply with the AI-generated breakdown

### Example Response

```
📊 Found 2 other bet(s) on this market in channel history

Trader Quality: Apex Whale, Score 91, 75.4% win rate, +$663k realized PnL — sharp money.
Odds Analysis: SELL at 85% implies fading the favorite. High probability market, low upside.
Verdict: FOLLOW — elite trader selling overpriced favorite, strong edge signal.
```

---

## ⚙️ Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `DISCORD_TOKEN` | — | Your Discord bot token |
| `GROQ_API_KEY` | — | Your Groq API key |
| `CHANNEL_HISTORY_LIMIT` | `500` | Max messages to scan for related bets |

---

## 🔧 How It Works

```
User replies to whale alert + mentions bot
            │
            ▼
   mentionHandler.js
   ├── Extracts text from message + embeds (betParser)
   ├── Validates it's a bet alert (betParser)
   ├── Extracts market name (betParser)
   ├── Scans channel history for related bets (channelScanner)
   ├── Structures raw text → JSON (betStructurer)
   ├── Builds analysis prompt (promptBuilder)
   └── Sends to Groq and replies with result (groqService)
```

### Bet Detection

A message is identified as a whale alert if it contains:
- `"Bet Detected"` or `"Whale Bet"` **AND**
- `"Trader"` or `"Market"`

The bot reads both plain text and Discord embeds (title, description, fields).

### Structured Data Extraction

Raw bet text is parsed into clean JSON with:
- **Market info**: market name, outcome, action, price, odds, shares, value
- **Trader profile**: name, tier, score, win rate, last 20, markets, realized PnL, portfolio

### Market Matching

Related bets are found using normalized exact matching — handles capitalization, extra spaces, and punctuation differences.

---

## 📝 License

This project is licensed under the **Business Source License 1.1 (BSL-1.1)**. 

You may not use this software for commercial purposes, including selling, licensing, or offering it as a service. The source code will convert to an **MIT License** on **2030-01-01**. See the [LICENSE](LICENSE) file for more details.

---

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Commit your changes (`git commit -m 'Add my feature'`)
4. Push to the branch (`git push origin feature/my-feature`)
5. Open a Pull Request
