import { GameProgress } from '../../types/storage.types';
import { saveGameProgress, loadGameProgress } from './database';

export async function updateGameProgress(updates: Partial<GameProgress>): Promise<void> {
  const current = await loadGameProgress();
  const updated: GameProgress = {
    currentLevel: current?.currentLevel || 1,
    unlockedLevels: current?.unlockedLevels || [1],
    levelProgress: current?.levelProgress || new Map(),
    totalScore: current?.totalScore || 0,
    highScore: current?.highScore || 0,
    gamesPlayed: current?.gamesPlayed || 0,
    lastPlayed: new Date(),
    ...updates,
  };

  await saveGameProgress(updated);
}

export async function unlockLevel(levelNumber: number): Promise<void> {
  const current = await loadGameProgress();
  if (!current) {
    await updateGameProgress({
      unlockedLevels: [1, levelNumber],
    });
    return;
  }

  if (!current.unlockedLevels.includes(levelNumber)) {
    current.unlockedLevels.push(levelNumber);
    await saveGameProgress(current);
  }
}

export async function isLevelUnlocked(levelNumber: number): Promise<boolean> {
  if (levelNumber === 1) return true;

  const current = await loadGameProgress();
  if (!current) return false;

  return current.unlockedLevels.includes(levelNumber);
}
