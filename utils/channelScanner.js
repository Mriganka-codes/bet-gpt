// ============================================================
// utils/channelScanner.js — Scans channel history for related bets
// ============================================================

const { isBetAlert, extractMarket, extractText } = require("./betParser");
const { CHANNEL_HISTORY_LIMIT } = require("../config");

// Words too common to use for matching — would cause false positives

/**
 * Fetches up to CHANNEL_HISTORY_LIMIT messages from a channel
 * in chunks of 100 (Discord's max per request)
 */
async function fetchHistory(channel, limit) {
  const messages = new Map();
  let lastId = null;

  while (messages.size < limit) {
    const options = { limit: Math.min(100, limit - messages.size) };
    if (lastId) options.before = lastId;

    const batch = await channel.messages.fetch(options);
    if (batch.size === 0) break;

    batch.forEach((msg, id) => messages.set(id, msg));
    lastId = batch.last()?.id;
  }

  return messages;
}

/**
 * Normalizes a market string for comparison
 * Handles extra spaces, capitalization, punctuation differences
 */
function normalizeMarket(market) {
  return market
    .toLowerCase()
    .replace(/\s+/g, " ")         // collapse multiple spaces
    .replace(/[?!,\-]/g, "")      // remove punctuation except periods
    .replace(/\.\s/g, " ")        // "vs. " → "vs "
    .replace(/\.$/g, "")          // trailing period
    .trim();
}

/**
 * Scans channel history for bet alerts on the same market/event
 * Uses normalized exact market name matching
 */
async function findRelatedBets(channel, targetMarket, excludeMessageId) {
  const related = [];
  const targetNormalized = normalizeMarket(targetMarket);

  try {
    const messages = await fetchHistory(channel, CHANNEL_HISTORY_LIMIT);

    for (const [id, msg] of messages) {
      if (id === excludeMessageId) continue;
      const msgText = extractText(msg);
      if (!isBetAlert(msgText)) continue;

      const market = extractMarket(msgText);
      if (!market) continue;

      const msgNormalized = normalizeMarket(market);

      if (msgNormalized === targetNormalized) {
        related.push(msgText);
      }
    }
  } catch (e) {
    console.error("Error scanning channel history:", e);
  }

  return related;
}

module.exports = { findRelatedBets };