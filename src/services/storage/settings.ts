import { GameSettings } from '../../types/storage.types';

const SETTINGS_KEY = 'brickBreaker_settings';

export const defaultSettings: GameSettings = {
  soundEnabled: true,
  musicEnabled: true,
  soundVolume: 0.7,
  musicVolume: 0.5,
  controls: {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    pause: 'Escape',
    launch: 'Space',
  },
  difficulty: 'normal',
  theme: 'classic',
};

export function saveSettings(settings: GameSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadSettings(): GameSettings {
  const saved = localStorage.getItem(SETTINGS_KEY);
  if (!saved) return defaultSettings;

  try {
    return { ...defaultSettings, ...JSON.parse(saved) };
  } catch {
    return defaultSettings;
  }
}
