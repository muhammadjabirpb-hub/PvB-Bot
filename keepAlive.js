// keepAlive.js
const express = require("express");
const app = express();

// Root route just returns a simple message
app.get("/", (req, res) => {
  res.send("Bot is alive!");
});

// Export the app so index.js can use it
module.exports = app;
