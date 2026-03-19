// ============================================================
// utils/betParser.js — Parse and identify whale tracker messages
// ============================================================

/**
 * Extracts all readable text from a Discord message
 * Handles both plain text and embedded messages (whale tracker sends embeds)
 */
function extractText(message) {
  const parts = [];

  // Plain message content
  if (message.content) parts.push(message.content);

  // Embeds — whale tracker posts as embeds
  if (message.embeds?.length > 0) {
    for (const embed of message.embeds) {
      if (embed.title) parts.push(embed.title);
      if (embed.description) parts.push(embed.description);
      if (embed.fields?.length > 0) {
        for (const field of embed.fields) {
          parts.push(`${field.name}\n${field.value}`);
        }
      }
    }
  }

  return parts.join("\n");
}

/**
 * Returns true if a message looks like a whale tracker bet alert
 */
function isBetAlert(text) {
  return (
    (text.includes("Bet Detected") || text.includes("Whale Bet")) &&
    (text.includes("Trader") || text.includes("Market"))
  );
}

/**
 * Extracts the market/event name from a whale tracker message
 * e.g. "Spread: Wisconsin Badgers (-10.5)" or "Miami Open: Duckworth vs RBA"
 */
function extractMarket(text) {
  // Primary: grab the line after "Market"
  const match = text.match(/Market\s*\n([^\n]+)/i);
  if (match) return match[1].trim();

  // Fallback: look for known sport/event keywords
  const sportMatch = text.match(
    /(Miami Open|Roland Garros|Wimbledon|US Open|Australian Open|NCAA|NBA|NFL|NHL|MLB|Spread:|Total:)[^\n]*/i
  );
  if (sportMatch) return sportMatch[0].trim();

  return null;
}

/**
 * Extracts keywords from a market string for fuzzy matching
 * Filters out short/common words to avoid false positives
 */
function extractKeywords(market) {
  return market
    .toLowerCase()
    .split(/[\s:\-\(\)]+/)
    .filter((w) => w.length > 3);
}

module.exports = { extractText, isBetAlert, extractMarket, extractKeywords };