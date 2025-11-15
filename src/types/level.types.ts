import { PowerUpType } from './game.types';

export interface BrickPattern {
  row: number;
  col: number;
  health: number;
  powerUp?: PowerUpType;
}

export interface LevelConfig {
  levelNumber: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  brickRows: number;
  brickCols: number;
  brickPattern: BrickPattern[];
  ballSpeed: number;
  paddleWidth: number;
  brickHealth: number[];
  powerUpChance: number;
  backgroundColor: string;
  theme: string;
}

export interface LevelProgress {
  levelNumber: number;
  unlocked: boolean;
  completed: boolean;
  stars: number; // 0-3 based on score/performance
  highScore: number;
  completionTime?: number;
}
