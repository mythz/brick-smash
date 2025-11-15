import { useEffect, useState } from 'react';
import { LevelProgress } from '../../types/level.types';
import { loadAllLevelProgress } from '../../services/storage/database';

interface LevelSelectProps {
  onSelectLevel: (level: number) => void;
  onBack: () => void;
}

export function LevelSelect({ onSelectLevel, onBack }: LevelSelectProps) {
  const [levelProgress, setLevelProgress] = useState<Map<number, LevelProgress>>(new Map());

  useEffect(() => {
    loadAllLevelProgress().then(setLevelProgress);
  }, []);

  const levels = Array.from({ length: 100 }, (_, i) => i + 1);

  return (
    <div className="level-select">
      <h2>Select Level</h2>

      <div className="level-grid">
        {levels.map(level => {
          const progress = levelProgress.get(level);
          const isUnlocked = level === 1 || levelProgress.get(level - 1)?.completed || false;

          return (
            <button
              key={level}
              className={`level-button ${!isUnlocked ? 'locked' : ''} ${progress?.completed ? 'completed' : ''}`}
              onClick={() => isUnlocked && onSelectLevel(level)}
              disabled={!isUnlocked}
            >
              <div className="level-number">{level}</div>
              {progress?.completed && progress.stars > 0 && (
                <div className="stars">{'⭐'.repeat(progress.stars)}</div>
              )}
              {!isUnlocked && <div className="lock">🔒</div>}
            </button>
          );
        })}
      </div>

      <button className="back-button" onClick={onBack}>Back</button>
    </div>
  );
}
