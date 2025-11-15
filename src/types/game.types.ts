export interface Vector2D {
  x: number;
  y: number;
}

export interface Ball {
  position: Vector2D;
  velocity: Vector2D;
  radius: number;
  speed: number;
  active: boolean;
}

export interface Paddle {
  position: Vector2D;
  width: number;
  height: number;
  speed: number;
}

export interface Brick {
  id: string;
  position: Vector2D;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  color: string;
  points: number;
  powerUp?: PowerUpType;
  destroyed: boolean;
}

export enum PowerUpType {
  MULTI_BALL = 'MULTI_BALL',
  WIDER_PADDLE = 'WIDER_PADDLE',
  SLOWER_BALL = 'SLOWER_BALL',
  EXTRA_LIFE = 'EXTRA_LIFE',
  LASER = 'LASER',
  STICKY_PADDLE = 'STICKY_PADDLE'
}

export interface PowerUp {
  id: string;
  type: PowerUpType;
  position: Vector2D;
  velocity: Vector2D;
  active: boolean;
  duration?: number;
}

export interface GameState {
  status: 'menu' | 'playing' | 'paused' | 'gameOver' | 'victory' | 'levelSelect';
  currentLevel: number;
  score: number;
  lives: number;
  highScore: number;
  balls: Ball[];
  paddle: Paddle;
  bricks: Brick[];
  powerUps: PowerUp[];
  activePowerUps: Map<PowerUpType, number>; // type -> expiry timestamp
}
