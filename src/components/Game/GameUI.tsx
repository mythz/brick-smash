import { GameState } from '../../types/game.types';

interface GameUIProps {
  gameState: GameState;
}

export function GameUI({ gameState }: GameUIProps) {
  return (
    <div className="game-ui">
      <div className="ui-top">
        <div className="score">Score: {gameState.score}</div>
        <div className="level">Level: {gameState.currentLevel}</div>
        <div className="lives">
          Lives: {Array.from({ length: gameState.lives }).map(() => '❤️').join('')}
        </div>
      </div>

      {gameState.activePowerUps.size > 0 && (
        <div className="active-powerups">
          {Array.from(gameState.activePowerUps.entries()).map(([type]) => (
            <div key={type} className="powerup-indicator">
              {type.replace('_', ' ')}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
