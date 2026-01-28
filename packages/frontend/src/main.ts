import { Client, Room } from "colyseus.js";
import type { GameState, Player } from "@cursor-town/shared/schema";
import { PlayerState } from "@cursor-town/shared/schema";
import { GongService } from "./GongService";
import "./style.css";

const TICK_RATE = 10;
const SERVER_URL = "ws://localhost:3001";

enum MessageType {
  StateUpdate = "state",
  MouseUpdate = "mouse",
  Slide = "slide",
}

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
  <h1>Cursor Town</h1>
  <p id="status">Connecting...</p>
  <p id="players">Players: 0</p>
  <button id="gong-button">GONG</button>
  <div id="slide">
    <button id="slide-button">🛝</button>
  </div>
  <div id="cursors"></div>
`;

const statusEl = document.querySelector<HTMLParagraphElement>("#status")!;
const playersEl = document.querySelector<HTMLParagraphElement>("#players")!;
const cursorsEl = document.querySelector<HTMLDivElement>("#cursors")!;
const gongButton = document.querySelector<HTMLButtonElement>("#gong-button")!;
const slideButton = document.querySelector<HTMLButtonElement>("#slide-button")!;

let mouseX = 0;
let mouseY = 0;
let mySessionId: string | null = null;
let gongService: GongService | null = null;
let currentRoom: Room | null = null;

document.addEventListener("mousemove", (e) => {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseY = (e.clientY / window.innerHeight) * 2 - 1;
});

function updateCursors(players: Player[]) {
  const existingIds = new Set<string>();

  for (const player of players) {
    existingIds.add(player.id);

    let cursor = document.getElementById(`cursor-${player.id}`);
    if (!cursor) {
      cursor = document.createElement("div");
      cursor.id = `cursor-${player.id}`;
      cursor.className = "cursor";
      if (player.id === mySessionId) {
        cursor.classList.add("self");
      }
      cursorsEl.appendChild(cursor);
    }

    const screenX = ((player.x + 1) / 2) * window.innerWidth;
    const screenY = ((player.y + 1) / 2) * window.innerHeight;
    cursor.style.left = `${screenX}px`;
    cursor.style.top = `${screenY}px`;
  }

  for (const el of cursorsEl.children) {
    const id = el.id.replace("cursor-", "");
    if (!existingIds.has(id)) {
      el.remove();
    }
  }

  playersEl.textContent = `Players: ${players.length}`;
}

function updateSlideButton(players: Player[]) {
  const myPlayer = players.find(p => p.id === mySessionId);
  if (myPlayer) {
    slideButton.disabled = myPlayer.state !== PlayerState.ACTIVE;
  }
}

slideButton.addEventListener("click", () => {
  if (currentRoom && !slideButton.disabled) {
    currentRoom.send(MessageType.Slide);
  }
});

async function connect() {
  const client = new Client(SERVER_URL);

  try {
    const room: Room = await client.joinOrCreate("game");
    currentRoom = room;
    mySessionId = room.sessionId;
    statusEl.textContent = `Connected as ${room.sessionId}`;

    gongService = new GongService(gongButton, room);

    setInterval(() => {
      room.send(MessageType.MouseUpdate, { x: mouseX, y: mouseY });
    }, 1000 / TICK_RATE);

    room.onMessage(MessageType.StateUpdate, (state: GameState) => {
      updateCursors(state.players);
      updateSlideButton(state.players);
      gongService?.update(state.gong);
    });

    room.onLeave(() => {
      statusEl.textContent = "Disconnected";
      currentRoom = null;
    });
  } catch (err) {
    statusEl.textContent = `Failed to connect: ${err}`;
  }
}

connect();
