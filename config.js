// ============================================================
// config.js — Loads tokens from .env
// ============================================================
// Copy .env.example to .env and fill in your values
// Get free Groq API key:  https://console.groq.com/keys
// Create Discord bot:     https://discord.com/developers/applications
// ============================================================

module.exports = {
  DISCORD_TOKEN: process.env.DISCORD_TOKEN,
  GROQ_API_KEY: process.env.GROQ_API_KEY,

  // How many messages to scan back for related bets
  // Discord fetches in chunks of 100, so 500 = 5 fetches
  CHANNEL_HISTORY_LIMIT: 500,
};
