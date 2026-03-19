// ============================================================
// bot/events.js — Discord event handlers
// ============================================================

const { client } = require("./client");
const { handleMention } = require("./handlers/mentionHandler");

client.once("ready", () => {
  console.log(`✅ Degen is online as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  // Ignore self
  if (message.author.id === client.user.id) return;

  // Only respond when mentioned
  if (!message.mentions.has(client.user)) return;

  await handleMention(message);
});
