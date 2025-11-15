import { useState, useEffect } from 'react';
import { MainMenu } from './components/Menu/MainMenu';
import { LevelSelect } from './components/Menu/LevelSelect';
import { GameCanvas } from './components/Game/GameCanvas';
import { SettingsMenu } from './components/Settings/SettingsMenu';
import { GameOver } from './components/Menu/GameOver';
import { loadLevelProgress, saveLevelProgress, loadGameProgress, saveGameProgress } from './services/storage/database';
import { initializeSoundManager } from './services/audio/soundManager';
import './styles/game.css';

type Screen = 'menu' | 'game' | 'levelSelect' | 'settings' | 'gameOver' | 'victory';

function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [currentLevel, setCurrentLevel] = useState(1);
  const [finalScore, setFinalScore] = useState(0);

  useEffect(() => {
    // Initialize sound manager on first render
    const handleFirstClick = () => {
      initializeSoundManager();
      document.removeEventListener('click', handleFirstClick);
    };
    document.addEventListener('click', handleFirstClick);

    return () => {
      document.removeEventListener('click', handleFirstClick);
    };
  }, []);

  const handleStartGame = (level: number) => {
    setCurrentLevel(level);
    setScreen('game');
  };

  const handleLevelComplete = async (score: number) => {
    setFinalScore(score);

    // Save progress
    const progress = await loadLevelProgress(currentLevel) || {
      levelNumber: currentLevel,
      unlocked: true,
      completed: false,
      stars: 0,
      highScore: 0,
    };

    progress.completed = true;
    progress.highScore = Math.max(progress.highScore, score);

    // Calculate stars based on score (simple algorithm)
    const stars = score > 1000 ? 3 : score > 500 ? 2 : 1;
    progress.stars = Math.max(progress.stars, stars);

    await saveLevelProgress(currentLevel, progress);

    // Unlock next level
    if (currentLevel < 100) {
      const nextProgress = await loadLevelProgress(currentLevel + 1) || {
        levelNumber: currentLevel + 1,
        unlocked: true,
        completed: false,
        stars: 0,
        highScore: 0,
      };
      await saveLevelProgress(currentLevel + 1, nextProgress);
    }

    // Update game progress
    const gameProgress = await loadGameProgress() || {
      currentLevel: 1,
      unlockedLevels: [1],
      levelProgress: new Map(),
      totalScore: 0,
      highScore: 0,
      gamesPlayed: 0,
      lastPlayed: new Date(),
    };

    gameProgress.currentLevel = Math.max(gameProgress.currentLevel, currentLevel + 1);
    gameProgress.highScore = Math.max(gameProgress.highScore, score);
    gameProgress.totalScore += score;
    gameProgress.lastPlayed = new Date();

    if (!gameProgress.unlockedLevels.includes(currentLevel + 1)) {
      gameProgress.unlockedLevels.push(currentLevel + 1);
    }

    await saveGameProgress(gameProgress);

    setScreen('victory');
  };

  const handleGameOver = async (score: number) => {
    setFinalScore(score);

    // Update high score if needed
    const progress = await loadLevelProgress(currentLevel);
    if (progress && score > progress.highScore) {
      progress.highScore = score;
      await saveLevelProgress(currentLevel, progress);
    }

    setScreen('gameOver');
  };

  const handleNextLevel = () => {
    if (currentLevel < 100) {
      setCurrentLevel(currentLevel + 1);
      setScreen('game');
    } else {
      setScreen('menu');
    }
  };

  const handleRestart = () => {
    setScreen('game');
  };

  return (
    <div className="app">
      {screen === 'menu' && (
        <MainMenu
          onStartGame={handleStartGame}
          onLevelSelect={() => setScreen('levelSelect')}
          onSettings={() => setScreen('settings')}
        />
      )}

      {screen === 'game' && (
        <GameCanvas
          key={`level-${currentLevel}`}
          levelNumber={currentLevel}
          onGameOver={handleGameOver}
          onLevelComplete={handleLevelComplete}
        />
      )}

      {screen === 'levelSelect' && (
        <LevelSelect
          onSelectLevel={handleStartGame}
          onBack={() => setScreen('menu')}
        />
      )}

      {screen === 'settings' && (
        <SettingsMenu onBack={() => setScreen('menu')} />
      )}

      {screen === 'gameOver' && (
        <GameOver
          score={finalScore}
          isVictory={false}
          onRestart={handleRestart}
          onMainMenu={() => setScreen('menu')}
        />
      )}

      {screen === 'victory' && (
        <GameOver
          score={finalScore}
          isVictory={true}
          onRestart={handleRestart}
          onNextLevel={currentLevel < 100 ? handleNextLevel : undefined}
          onMainMenu={() => setScreen('menu')}
        />
      )}
    </div>
  );
}

export default App;
