export enum PlayerState {
  ACTIVE = "ACTIVE",
  SLIDE_ANIMATION = "SLIDE_ANIMATION",
}

export interface Player {
  id: string;
  x: number;
  y: number;
  state: PlayerState;
}

export interface GongState {
  isReady: boolean;
  isGonging: boolean;
}

export interface GameState {
  players: Player[];
  gong: GongState;
}

export function createInitialState(): GameState {
  return {
    players: [],
    gong: {
      isReady: true,
      isGonging: false,
    },
  };
}
