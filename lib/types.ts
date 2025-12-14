export type Point = {
  x: number;
  y: number;
};

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type GameStatus = 'IDLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type Skin = 'classic' | 'neon' | 'retro' | 'pixel';

export type GameSettings = {
  speed: number;
  skin: Skin;
};
