import { Room, Client } from "@colyseus/core";
import { type GameState, type Player, PlayerState, createInitialState } from "@cursor-town/shared/schema";

const TICK_RATE = 10;
const GONG_COOLDOWN_MS = 3000;

// Slide covers 50% of viewport width (50vw in CSS = 1 NDC since full viewport is 2 NDC)
const SLIDE_WIDTH_NDC = 1;
const SLIDE_DURATION_FRAMES = 10;
const SLIDE_SPEED = SLIDE_WIDTH_NDC / SLIDE_DURATION_FRAMES;

export enum MessageType {
  StateUpdate = "state",
  MouseUpdate = "mouse",
  Gong = "gong",
  Slide = "slide",
}

interface SlideAnimation {
  framesRemaining: number;
}

export class GameRoom extends Room {
  private gameState: GameState = createInitialState();
  private playerMap: Map<string, Player> = new Map();
  private slideAnimations: Map<string, SlideAnimation> = new Map();

  onCreate() {
    this.onMessage(MessageType.MouseUpdate, (client, data: { x: number; y: number }) => {
      const player = this.playerMap.get(client.sessionId);
      if (player && player.state === PlayerState.ACTIVE) {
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

    this.onMessage(MessageType.Slide, (client) => {
      const player = this.playerMap.get(client.sessionId);
      if (player && player.state === PlayerState.ACTIVE) {
        player.state = PlayerState.SLIDE_ANIMATION;
        this.slideAnimations.set(client.sessionId, { framesRemaining: SLIDE_DURATION_FRAMES });
      }
    });

    this.setSimulationInterval(() => this.tick(), 1000 / TICK_RATE);
  }

  onJoin(client: Client) {
    console.log(`Player ${client.sessionId} joined`);

    const player: Player = {
      id: client.sessionId,
      x: 0,
      y: 0,
      state: PlayerState.ACTIVE,
    };

    this.playerMap.set(client.sessionId, player);
    this.gameState.players = Array.from(this.playerMap.values());
  }

  onLeave(client: Client) {
    console.log(`Player ${client.sessionId} left`);

    this.playerMap.delete(client.sessionId);
    this.slideAnimations.delete(client.sessionId);
    this.gameState.players = Array.from(this.playerMap.values());
  }

  private tick() {
    for (const [sessionId, animation] of this.slideAnimations) {
      const player = this.playerMap.get(sessionId);
      if (!player) continue;

      player.x = Math.min(1, player.x + SLIDE_SPEED);
      animation.framesRemaining--;

      if (animation.framesRemaining <= 0) {
        player.state = PlayerState.ACTIVE;
        this.slideAnimations.delete(sessionId);
      }
    }

    this.gameState.players = Array.from(this.playerMap.values());
    this.broadcast(MessageType.StateUpdate, this.gameState);
  }
}
