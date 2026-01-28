import { Server } from "@colyseus/core";
import { WebSocketTransport } from "@colyseus/ws-transport";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { GameRoom } from "./GameRoom.js";

const app = express();
app.use(cors());

const PORT = Number(process.env.PORT) || 3001;

app.get("/", (_req, res) => {
  res.json({ greeting: "hello world" });
});

const server = createServer(app);

const gameServer = new Server({
  transport: new WebSocketTransport({ server }),
});

gameServer.define("game", GameRoom);

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Colyseus WebSocket on ws://localhost:${PORT}`);
});
