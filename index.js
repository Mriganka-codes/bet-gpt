// ============================================================
// Degen - Entry Point
// ============================================================

require("dotenv").config();

const { client } = require("./bot/client");
const { DISCORD_TOKEN } = require("./config");

require("./bot/events"); // register all event handlers

client.login(DISCORD_TOKEN);
