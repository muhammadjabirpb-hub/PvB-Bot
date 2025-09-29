// ===============================
// PvB Stock Bot for Discord
// Safe & ready for .env usage
// ===============================

// --- Load environment variables ---
require("dotenv").config();

// --- Error handling to prevent crashes ---
process.on("unhandledRejection", console.error);
process.on("uncaughtException", console.error);

// --- Keep-alive server ---
const express = require("express");
const keepAlive = express();
keepAlive.get("/", (req, res) => res.send("Bot is alive!"));
const PORT = process.env.PORT || 3000;
keepAlive.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// --- Discord.js setup ---
const { Client, GatewayIntentBits } = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// PvB stock bot ID
const STOCK_BOT_ID = "1420266208946683964";

// Plants mapped to role mentions
const PLANT_ROLE_PINGS = {
    "tomatrio": "<@&1421807447445602334>",
    "mr carrot": "<@&1421807650974335070>",
    "cocotank": "<@&1421807915332796498>",
    "shroombino": "<@&1421807258731282454>",
    "carnivorous plant": "<@&1421808551604785202>",
    "pumpkin": "<@&1421861848671715510>",
    "sunflower": "<@&1421861981295480982>",
    "dragon fruit": "<@&1421862109171548260>",
    "grape": "<@&1421862261638693016>",
    "watermelon": "<@&1421861723375144970>"
};

// --- Bot ready event ---
client.on("ready", () => {
    console.log(`✅ Logged in as ${client.user.tag}`);
});

// --- Message handler ---
client.on("messageCreate", async (message) => {
    try {
        // Only respond to PvB bot messages or webhooks
        if (message.author.id !== STOCK_BOT_ID && !message.webhookId) return;

        // Combine message content + embeds
        let rawText = message.content || "";
        message.embeds.forEach(embed => {
            if (embed.title) rawText += "\n" + embed.title;
            if (embed.description) rawText += "\n" + embed.description;
            if (embed.fields) {
                embed.fields.forEach(field => {
                    if (field.name) rawText += "\n" + field.name;
                    if (field.value) rawText += "\n" + field.value;
                });
            }
        });

        // Normalize: remove emojis, punctuation, extra spaces, lowercase
        const lowerMsg = rawText
            .normalize("NFKD")
            .replace(/[\u{1F300}-\u{1FAFF}]/gu, '') // remove emojis
            .replace(/[^a-zA-Z\s]/g, ' ')           // remove punctuation
            .toLowerCase()
            .replace(/\s+/g, ' ')                   // collapse spaces
            .trim();

        // Check for matching plants
        const matchedPlants = Object.entries(PLANT_ROLE_PINGS)
            .filter(([plant]) => lowerMsg.includes(plant));

        if (matchedPlants.length > 0) {
            // Send one message with all matches
            const rolesText = matchedPlants.map(([_, rolePing]) => rolePing).join(" ");
            const plantsText = matchedPlants.map(([plant]) => `**${plant}**`).join(", ");
            await message.channel.send(`${rolesText} your plant(s) ${plantsText} is in stock!`);
        }

    } catch (err) {
        console.error("Error in messageCreate handler:", err);
    }
});

// --- Login with token from .env ---
client.login(process.env.DISCORD_TOKEN);
