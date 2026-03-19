// ============================================================
// bot/handlers/mentionHandler.js — Main flow when bot is mentioned
// ============================================================

const { isBetAlert, extractMarket, extractText } = require("../../utils/betParser");
const { findRelatedBets } = require("../../utils/channelScanner");
const { analyzeBets } = require("../../services/groqService");

async function handleMention(message) {
  // Must be a reply to another message
  if (!message.reference?.messageId) {
    await message.reply(
      "Reply to a whale tracker bet alert and mention me to analyze it!"
    );
    return;
  }

  try {
    await message.channel.sendTyping();

    // Fetch the message being replied to
    const repliedTo = await message.channel.messages.fetch(
      message.reference.messageId
    );

    const mainBet = extractText(repliedTo);

    if (!isBetAlert(mainBet)) {
      await message.reply(
        "⚠️ That doesn't look like a whale tracker alert. Reply to a bet detection message."
      );
      return;
    }
    const market = extractMarket(mainBet);

    // Scan channel history for other bets on same market
    let relatedBets = [];
    if (market) {
      relatedBets = await findRelatedBets(
        message.channel,
        market,
        repliedTo.id
      );
    }

    // Get analysis from Gemini
    const analysis = await analyzeBets(mainBet, relatedBets);

    // Build response
    const relatedNote =
      relatedBets.length > 0
        ? `📊 *Found ${relatedBets.length} other bet(s) on this market in channel history*\n\n`
        : `📊 *No other bets found on this market in recent history*\n\n`;

    await message.reply(`${relatedNote}${analysis}`);
  } catch (err) {
    console.error("Error in handleMention:", err);
    if (err.message?.includes("429") || err.message?.includes("Too Many Requests")) {
      await message.reply("⏳ Groq rate limit hit — wait about 20 seconds and try again.");
    } else {
      await message.reply("❌ Something went wrong. Check the console.");
    }
  }
}

module.exports = { handleMention };