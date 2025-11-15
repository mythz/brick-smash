interface GameOverProps {
  score: number;
  isVictory: boolean;
  onRestart: () => void;
  onNextLevel?: () => void;
  onMainMenu: () => void;
}

export function GameOver({ score, isVictory, onRestart, onNextLevel, onMainMenu }: GameOverProps) {
  return (
    <div className="game-over-overlay">
      <div className="game-over">
        <h2>{isVictory ? 'Level Complete!' : 'Game Over'}</h2>
        <p className="final-score">Score: {score}</p>
        <div className="menu-buttons">
          <button onClick={onRestart}>Restart Level</button>
          {isVictory && onNextLevel && (
            <button onClick={onNextLevel}>Next Level</button>
          )}
          <button onClick={onMainMenu}>Main Menu</button>
        </div>
      </div>
    </div>
  );
}
