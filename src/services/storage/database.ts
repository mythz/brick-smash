import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { GameProgress } from '../../types/storage.types';
import { LevelProgress } from '../../types/level.types';

interface BrickBreakerDB extends DBSchema {
  gameProgress: {
    key: string;
    value: GameProgress;
  };
  levelProgress: {
    key: number;
    value: LevelProgress;
  };
}

const DB_NAME = 'BrickBreakerDB';
const DB_VERSION = 1;

export async function initDatabase(): Promise<IDBPDatabase<BrickBreakerDB>> {
  return openDB<BrickBreakerDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Create object stores
      if (!db.objectStoreNames.contains('gameProgress')) {
        db.createObjectStore('gameProgress');
      }
      if (!db.objectStoreNames.contains('levelProgress')) {
        db.createObjectStore('levelProgress');
      }
    },
  });
}

export async function saveGameProgress(progress: GameProgress): Promise<void> {
  const db = await initDatabase();
  await db.put('gameProgress', progress, 'current');
}

export async function loadGameProgress(): Promise<GameProgress | null> {
  const db = await initDatabase();
  return (await db.get('gameProgress', 'current')) || null;
}

export async function saveLevelProgress(levelNum: number, progress: LevelProgress): Promise<void> {
  const db = await initDatabase();
  await db.put('levelProgress', progress, levelNum);
}

export async function loadLevelProgress(levelNum: number): Promise<LevelProgress | null> {
  const db = await initDatabase();
  return (await db.get('levelProgress', levelNum)) || null;
}

export async function loadAllLevelProgress(): Promise<Map<number, LevelProgress>> {
  const db = await initDatabase();
  const allProgress = new Map<number, LevelProgress>();
  const keys = await db.getAllKeys('levelProgress');

  for (const key of keys) {
    const progress = await db.get('levelProgress', key);
    if (progress) {
      allProgress.set(key, progress);
    }
  }

  return allProgress;
}
