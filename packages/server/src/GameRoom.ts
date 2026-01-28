import { Room, Client } from "@colyseus/core";
import { type GameState, type Player, createInitialState } from "@cursor-town/shared/schema";

const TICK_RATE = 10;
const GONG_COOLDOWN_MS = 3000;

export enum MessageType {
  StateUpdate = "state",
  MouseUpdate = "mouse",
  Gong = "gong",
}

export class GameRoom extends Room {
  private gameState: GameState = createInitialState();
  private playerMap: Map<string, Player> = new Map();

  onCreate() {
    this.onMessage(MessageType.MouseUpdate, (client, data: { x: number; y: number }) => {
      const player = this.playerMap.get(client.sessionId);
      if (player) {
        player.x = data.x;
        player.y = data.y;
      }
    });

    this.onMessage(MessageType.Gong, () => {
      if (!this.gameState.gong.isReady) return;

      this.gameState.gong.isReady = false;
      this.gameState.gong.isGonging = true;

      setTimeout(() => {
        this.gameState.gong.isReady = true;
        this.gameState.gong.isGonging = false;
      }, GONG_COOLDOWN_MS);
    });

    this.setSimulationInterval(() => this.broadcastState(), 1000 / TICK_RATE);
  }

  onJoin(client: Client) {
    console.log(`Player ${client.sessionId} joined`);

    const player: Player = {
      id: client.sessionId,
      x: 0,
      y: 0,
    };

    this.playerMap.set(client.sessionId, player);
    this.gameState.players = Array.from(this.playerMap.values());
  }

  onLeave(client: Client) {
    console.log(`Player ${client.sessionId} left`);

    this.playerMap.delete(client.sessionId);
    this.gameState.players = Array.from(this.playerMap.values());
  }

  private broadcastState() {
    this.broadcast(MessageType.StateUpdate, this.gameState);
  }
}
