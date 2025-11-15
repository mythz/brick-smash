import { useState } from 'react';
import { GameSettings } from '../../types/storage.types';
import { loadSettings, saveSettings } from '../../services/storage/settings';

interface SettingsMenuProps {
  onBack: () => void;
}

export function SettingsMenu({ onBack }: SettingsMenuProps) {
  const [settings, setSettings] = useState<GameSettings>(loadSettings());

  const handleChange = (key: keyof GameSettings, value: any) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    saveSettings(updated);
  };

  const handleVolumeChange = (key: 'soundVolume' | 'musicVolume', value: number) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    saveSettings(updated);
  };

  return (
    <div className="settings-menu">
      <h2>Settings</h2>

      <div className="settings-section">
        <h3>Audio</h3>
        <label>
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(e) => handleChange('soundEnabled', e.target.checked)}
          />
          Sound Effects
        </label>

        <label>
          Sound Volume
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={settings.soundVolume}
            onChange={(e) => handleVolumeChange('soundVolume', parseFloat(e.target.value))}
          />
          {Math.round(settings.soundVolume * 100)}%
        </label>

        <label>
          <input
            type="checkbox"
            checked={settings.musicEnabled}
            onChange={(e) => handleChange('musicEnabled', e.target.checked)}
          />
          Music
        </label>

        <label>
          Music Volume
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={settings.musicVolume}
            onChange={(e) => handleVolumeChange('musicVolume', parseFloat(e.target.value))}
          />
          {Math.round(settings.musicVolume * 100)}%
        </label>
      </div>

      <div className="settings-section">
        <h3>Gameplay</h3>
        <label>
          Difficulty
          <select
            value={settings.difficulty}
            onChange={(e) => handleChange('difficulty', e.target.value as 'normal' | 'hard')}
          >
            <option value="normal">Normal</option>
            <option value="hard">Hard</option>
          </select>
        </label>

        <label>
          Theme
          <select
            value={settings.theme}
            onChange={(e) => handleChange('theme', e.target.value as 'classic' | 'neon' | 'retro')}
          >
            <option value="classic">Classic</option>
            <option value="neon">Neon</option>
            <option value="retro">Retro</option>
          </select>
        </label>
      </div>

      <button className="back-button" onClick={onBack}>Back</button>
    </div>
  );
}
