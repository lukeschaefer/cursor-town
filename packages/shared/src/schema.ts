export interface Player {
  id: string;
  x: number;
  y: number;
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
