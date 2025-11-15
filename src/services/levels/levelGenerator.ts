import { LevelConfig, BrickPattern } from '../../types/level.types';
import { PowerUpType } from '../../types/game.types';

export function generateLevelConfig(levelNumber: number): LevelConfig {
  const difficulty = getDifficulty(levelNumber);

  return {
    levelNumber,
    difficulty,
    brickRows: calculateRows(levelNumber),
    brickCols: calculateCols(levelNumber),
    brickPattern: generateBrickPattern(levelNumber),
    ballSpeed: calculateBallSpeed(levelNumber),
    paddleWidth: calculatePaddleWidth(levelNumber),
    brickHealth: generateHealthDistribution(levelNumber),
    powerUpChance: calculatePowerUpChance(levelNumber),
    backgroundColor: getBackgroundColor(difficulty),
    theme: getTheme(levelNumber),
  };
}

function getDifficulty(level: number): LevelConfig['difficulty'] {
  if (level <= 25) return 'easy';
  if (level <= 50) return 'medium';
  if (level <= 75) return 'hard';
  return 'extreme';
}

function calculateRows(level: number): number {
  // Levels 1-25: 3-6 rows
  // Levels 26-50: 6-9 rows
  // Levels 51-75: 9-12 rows
  // Levels 76-100: 12-15 rows
  return Math.min(3 + Math.floor(level / 8), 15);
}

function calculateCols(level: number): number {
  // Start with 8 cols, gradually increase to 14
  return Math.min(8 + Math.floor(level / 20), 14);
}

function generateBrickPattern(level: number): BrickPattern[] {
  const rows = calculateRows(level);
  const cols = calculateCols(level);
  const pattern: BrickPattern[] = [];

  // Pattern types based on level ranges
  const patternType = level % 10;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      // Skip bricks based on pattern
      if (shouldSkipBrick(row, col, patternType, level)) continue;

      const health = calculateBrickHealth(row, level);
      const powerUp = Math.random() < 0.1 ? getRandomPowerUp() : undefined;

      pattern.push({ row, col, health, powerUp });
    }
  }

  return pattern;
}

function shouldSkipBrick(row: number, col: number, pattern: number, level: number): boolean {
  const rows = calculateRows(level);
  const cols = calculateCols(level);

  // Create interesting patterns
  switch (pattern) {
    case 0: // Full grid
      return false;
    case 1: // Checkerboard
      return (row + col) % 2 === 0;
    case 2: // Diamond
      const centerCol = Math.floor(cols / 2);
      return Math.abs(col - centerCol) > row && Math.abs(col - centerCol) > (rows - row);
    case 3: // Pyramid
      const pyramidCenter = Math.floor(cols / 2);
      return Math.abs(col - pyramidCenter) > (rows - row - 1);
    case 4: // Walls (leave middle empty)
      return col > 2 && col < cols - 3;
    case 5: // X pattern
      return Math.abs(col - row) > 1 && Math.abs(col - (rows - row)) > 1;
    case 6: // Horizontal stripes
      return row % 2 === 0;
    case 7: // Vertical stripes
      return col % 2 === 0;
    case 8: // Circle pattern
      const centerRow = rows / 2;
      const centerColCircle = cols / 2;
      const distance = Math.sqrt(Math.pow(row - centerRow, 2) + Math.pow(col - centerColCircle, 2));
      return distance > Math.min(rows, cols) / 2;
    case 9: // Border only
      return row > 0 && row < rows - 1 && col > 0 && col < cols - 1;
    default:
      // Random gaps for variety (more gaps in harder levels)
      return Math.random() < (level > 50 ? 0.15 : 0.05);
  }
}

function calculateBrickHealth(row: number, level: number): number {
  const baseHealth = Math.floor(level / 20) + 1;
  // Top rows have more health
  return baseHealth + Math.floor(row / 3);
}

function calculateBallSpeed(level: number): number {
  // Speed increases from 4 to 8
  return Math.min(4 + (level / 25), 8);
}

function calculatePaddleWidth(level: number): number {
  // Paddle gets smaller as game progresses: 120px to 70px
  return Math.max(120 - (level / 2), 70);
}

function calculatePowerUpChance(level: number): number {
  // 10% to 25% chance
  return Math.min(0.1 + (level / 500), 0.25);
}

function getRandomPowerUp(): PowerUpType {
  const powerUps = Object.values(PowerUpType);
  return powerUps[Math.floor(Math.random() * powerUps.length)];
}

function getBackgroundColor(difficulty: LevelConfig['difficulty']): string {
  const colors = {
    easy: '#1a1a2e',
    medium: '#16213e',
    hard: '#0f3460',
    extreme: '#0a0e27',
  };
  return colors[difficulty];
}

function getTheme(level: number): string {
  if (level <= 33) return 'classic';
  if (level <= 66) return 'neon';
  return 'space';
}

// Generate health distribution for variety
function generateHealthDistribution(level: number): number[] {
  const maxHealth = Math.floor(level / 15) + 1;
  const distribution: number[] = [];

  for (let i = 1; i <= maxHealth; i++) {
    distribution.push(i);
  }

  return distribution;
}
