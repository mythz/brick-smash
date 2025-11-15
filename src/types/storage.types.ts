import { LevelProgress } from './level.types';

export interface GameProgress {
  currentLevel: number;
  unlockedLevels: number[];
  levelProgress: Map<number, LevelProgress>;
  totalScore: number;
  highScore: number;
  gamesPlayed: number;
  lastPlayed: Date;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  soundVolume: number;
  musicVolume: number;
  controls: {
    left: string;
    right: string;
    pause: string;
    launch: string;
  };
  difficulty: 'normal' | 'hard';
  theme: 'classic' | 'neon' | 'retro';
}
