import { useEffect, useState } from 'react';
import { GameProgress } from '../../types/storage.types';
import { loadGameProgress } from '../../services/storage/database';

interface MainMenuProps {
  onStartGame: (level: number) => void;
  onLevelSelect: () => void;
  onSettings: () => void;
}

export function MainMenu({ onStartGame, onLevelSelect, onSettings }: MainMenuProps) {
  const [progress, setProgress] = useState<GameProgress | null>(null);

  useEffect(() => {
    loadGameProgress().then(setProgress);
  }, []);

  return (
    <div className="main-menu">
      <h1 className="game-title">Brick Breaker</h1>

      <div className="menu-buttons">
        <button onClick={() => onStartGame(progress?.currentLevel || 1)}>
          {progress ? 'Continue' : 'New Game'}
        </button>
        <button onClick={() => onStartGame(1)}>New Game</button>
        <button onClick={onLevelSelect}>Level Select</button>
        <button onClick={onSettings}>Settings</button>
      </div>

      {progress && (
        <div className="stats">
          <p>High Score: {progress.highScore}</p>
          <p>Current Level: {progress.currentLevel}</p>
        </div>
      )}
    </div>
  );
}
