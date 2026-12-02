
const express = require("express");
const { AccessToken } = require("livekit-server-sdk");

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Mithu Live Token Server is running!");
});

app.get("/getToken", async (req, res) => {
  try {
    const roomName = req.query.room || "mithu-live-room";
    const identity = req.query.identity || "guest-" + Date.now();

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!apiKey || !apiSecret) {
      return res.status(500).json({ error: "Server keys missing" });
    }

    const token = new AccessToken(apiKey, apiSecret, {
      identity: identity,
      ttl: "1h"
    });

    token.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true
    });

    const jwt = await token.toJwt();

    res.json({
      token: jwt,
      url: process.env.LIVEKIT_URL
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Token generation failed" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Mithu Live server running on port " + PORT);
});
