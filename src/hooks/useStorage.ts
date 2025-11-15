import { useState, useEffect } from 'react';
import { GameProgress, GameSettings } from '../types/storage.types';
import { loadGameProgress, saveGameProgress } from '../services/storage/database';
import { loadSettings, saveSettings } from '../services/storage/settings';

export function useGameProgress() {
  const [progress, setProgress] = useState<GameProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGameProgress().then(data => {
      setProgress(data);
      setLoading(false);
    });
  }, []);

  const updateProgress = async (updates: Partial<GameProgress>) => {
    const updated = { ...progress, ...updates } as GameProgress;
    setProgress(updated);
    await saveGameProgress(updated);
  };

  return { progress, updateProgress, loading };
}

export function useGameSettings() {
  const [settings, setSettings] = useState<GameSettings>(loadSettings());

  const updateSettings = (updates: Partial<GameSettings>) => {
    const updated = { ...settings, ...updates };
    setSettings(updated);
    saveSettings(updated);
  };

  return { settings, updateSettings };
}
