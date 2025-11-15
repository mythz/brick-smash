# Comprehensive Game Development Plan: Brick Breaker

## Game Overview
A classic brick breaker game built with React + Vite + TypeScript, featuring 100 progressively challenging levels. The game uses only browser storage (IndexedDB for game data, localStorage for settings) to support static file hosting.

---

## 1. Project Setup & Architecture

### 1.1 Initial Setup
```bash
npm create vite@latest brick-breaker -- --template react-ts
cd brick-breaker
npm install
npm install idb  # IndexedDB wrapper library
npm install -D @types/node
```

### 1.2 Project Structure
```
src/
├── components/
│   ├── Game/
│   │   ├── GameCanvas.tsx          # Main game rendering component
│   │   ├── Ball.tsx                 # Ball entity component
│   │   ├── Paddle.tsx               # Paddle/platform component
│   │   ├── Brick.tsx                # Brick component
│   │   ├── GameUI.tsx               # Score, lives, level display
│   │   └── PowerUp.tsx              # Power-up effects component
│   ├── Menu/
│   │   ├── MainMenu.tsx             # Start screen
│   │   ├── LevelSelect.tsx          # Level selection grid
│   │   ├── PauseMenu.tsx            # Pause overlay
│   │   └── GameOver.tsx             # Game over/victory screen
│   └── Settings/
│       ├── SettingsMenu.tsx         # Settings interface
│       └── Controls.tsx             # Control customization
├── hooks/
│   ├── useGameLoop.ts               # Game loop logic
│   ├── useCollision.ts              # Collision detection
│   ├── useInput.ts                  # Keyboard/mouse input
│   └── useStorage.ts                # Storage operations
├── services/
│   ├── storage/
│   │   ├── database.ts              # IndexedDB setup
│   │   ├── gameProgress.ts          # Save/load progress
│   │   └── settings.ts              # Settings management
│   ├── audio/
│   │   └── soundManager.ts          # Sound effects (Web Audio API)
│   └── levels/
│       └── levelGenerator.ts        # Level configuration generator
├── types/
│   ├── game.types.ts                # Game entity types
│   ├── level.types.ts               # Level configuration types
│   └── storage.types.ts             # Storage data types
├── utils/
│   ├── physics.ts                   # Physics calculations
│   ├── collision.ts                 # Collision algorithms
│   └── constants.ts                 # Game constants
├── styles/
│   └── game.css                     # Game-specific styles
├── App.tsx
└── main.tsx
```

---

## 2. Core Type Definitions

### 2.1 Game Types (`types/game.types.ts`)
```typescript
export interface Vector2D {
  x: number;
  y: number;
}

export interface Ball {
  position: Vector2D;
  velocity: Vector2D;
  radius: number;
  speed: number;
  active: boolean;
}

export interface Paddle {
  position: Vector2D;
  width: number;
  height: number;
  speed: number;
}

export interface Brick {
  id: string;
  position: Vector2D;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  color: string;
  points: number;
  powerUp?: PowerUpType;
  destroyed: boolean;
}

export enum PowerUpType {
  MULTI_BALL = 'MULTI_BALL',
  WIDER_PADDLE = 'WIDER_PADDLE',
  SLOWER_BALL = 'SLOWER_BALL',
  EXTRA_LIFE = 'EXTRA_LIFE',
  LASER = 'LASER',
  STICKY_PADDLE = 'STICKY_PADDLE'
}

export interface PowerUp {
  id: string;
  type: PowerUpType;
  position: Vector2D;
  velocity: Vector2D;
  active: boolean;
  duration?: number;
}

export interface GameState {
  status: 'menu' | 'playing' | 'paused' | 'gameOver' | 'victory' | 'levelSelect';
  currentLevel: number;
  score: number;
  lives: number;
  highScore: number;
  balls: Ball[];
  paddle: Paddle;
  bricks: Brick[];
  powerUps: PowerUp[];
  activePowerUps: Map<PowerUpType, number>; // type -> expiry timestamp
}
```

### 2.2 Level Types (`types/level.types.ts`)
```typescript
export interface BrickPattern {
  row: number;
  col: number;
  health: number;
  powerUp?: PowerUpType;
}

export interface LevelConfig {
  levelNumber: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme';
  brickRows: number;
  brickCols: number;
  brickPattern: BrickPattern[];
  ballSpeed: number;
  paddleWidth: number;
  brickHealth: number[];
  powerUpChance: number;
  backgroundColor: string;
  theme: string;
}

export interface LevelProgress {
  levelNumber: number;
  unlocked: boolean;
  completed: boolean;
  stars: number; // 0-3 based on score/performance
  highScore: number;
  completionTime?: number;
}
```

### 2.3 Storage Types (`types/storage.types.ts`)
```typescript
export interface GameProgress {
  currentLevel: number;
  unlockedLevels: number[];
  levelProgress: Map<number, LevelProgress>;
  totalScore: number;
  highScore: number;
  gamesPlayed: number;
  lastPlayed: Date;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  soundVolume: number;
  musicVolume: number;
  controls: {
    left: string;
    right: string;
    pause: string;
    launch: string;
  };
  difficulty: 'normal' | 'hard';
  theme: 'classic' | 'neon' | 'retro';
}
```

---

## 3. Storage System Implementation

### 3.1 IndexedDB Setup (`services/storage/database.ts`)
```typescript
import { openDB, DBSchema, IDBPDatabase } from 'idb';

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
```

### 3.2 Settings Management (`services/storage/settings.ts`)
```typescript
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
```

---

## 4. Level Generation System

### 4.1 Level Generator (`services/levels/levelGenerator.ts`)
```typescript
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
  const difficulty = getDifficulty(level);
  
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
  // Create interesting patterns
  switch (pattern) {
    case 0: // Full grid
      return false;
    case 1: // Checkerboard
      return (row + col) % 2 === 0;
    case 2: // Diamond
      const centerCol = Math.floor(calculateCols(level) / 2);
      return Math.abs(col - centerCol) > row && Math.abs(col - centerCol) > (calculateRows(level) - row);
    case 3: // Pyramid
      const pyramidCenter = Math.floor(calculateCols(level) / 2);
      return Math.abs(col - pyramidCenter) > (calculateRows(level) - row - 1);
    case 4: // Walls (leave middle empty)
      return col > 2 && col < calculateCols(level) - 3;
    case 5: // X pattern
      return Math.abs(col - row) > 1 && Math.abs(col - (calculateRows(level) - row)) > 1;
    default:
      // Random gaps for variety (more gaps in harder levels)
      return Math.random() < (level > 50 ? 0.15 : 0.05);
  }
}

function calculateBrickHealth(row: number, level: number): number {
  const basehHealth = Math.floor(level / 20) + 1;
  // Top rows have more health
  return basehHealth + Math.floor(row / 3);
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
```

---

## 5. Game Physics & Collision System

### 5.1 Physics Utilities (`utils/physics.ts`)
```typescript
export function updateBallPosition(ball: Ball, deltaTime: number): Ball {
  return {
    ...ball,
    position: {
      x: ball.position.x + ball.velocity.x * deltaTime,
      y: ball.position.y + ball.velocity.y * deltaTime,
    },
  };
}

export function reflectVelocity(velocity: Vector2D, normal: Vector2D): Vector2D {
  // Reflect velocity across normal: v' = v - 2(v·n)n
  const dotProduct = velocity.x * normal.x + velocity.y * normal.y;
  return {
    x: velocity.x - 2 * dotProduct * normal.x,
    y: velocity.y - 2 * dotProduct * normal.y,
  };
}

export function normalizeVector(vector: Vector2D): Vector2D {
  const magnitude = Math.sqrt(vector.x ** 2 + vector.y ** 2);
  if (magnitude === 0) return { x: 0, y: 0 };
  return {
    x: vector.x / magnitude,
    y: vector.y / magnitude,
  };
}

export function setVectorMagnitude(vector: Vector2D, magnitude: number): Vector2D {
  const normalized = normalizeVector(vector);
  return {
    x: normalized.x * magnitude,
    y: normalized.y * magnitude,
  };
}

export function calculatePaddleReflection(
  ballPos: Vector2D,
  paddlePos: Vector2D,
  paddleWidth: number,
  ballSpeed: number
): Vector2D {
  // Calculate hit position on paddle (-1 to 1)
  const relativeHitPos = (ballPos.x - paddlePos.x) / (paddleWidth / 2);
  
  // Angle ranges from -60° to 60° based on hit position
  const maxAngle = Math.PI / 3; // 60 degrees
  const angle = relativeHitPos * maxAngle;
  
  return {
    x: Math.sin(angle) * ballSpeed,
    y: -Math.cos(angle) * ballSpeed, // Negative for upward direction
  };
}
```

### 5.2 Collision Detection (`utils/collision.ts`)
```typescript
export function checkBallWallCollision(ball: Ball, canvasWidth: number, canvasHeight: number): {
  collision: boolean;
  normal?: Vector2D;
  lostLife?: boolean;
} {
  const { position, radius } = ball;
  
  // Left wall
  if (position.x - radius <= 0) {
    return { collision: true, normal: { x: 1, y: 0 } };
  }
  
  // Right wall
  if (position.x + radius >= canvasWidth) {
    return { collision: true, normal: { x: -1, y: 0 } };
  }
  
  // Top wall
  if (position.y - radius <= 0) {
    return { collision: true, normal: { x: 0, y: 1 } };
  }
  
  // Bottom wall (life lost)
  if (position.y - radius >= canvasHeight) {
    return { collision: true, lostLife: true };
  }
  
  return { collision: false };
}

export function checkBallPaddleCollision(ball: Ball, paddle: Paddle): boolean {
  const ballBottom = ball.position.y + ball.radius;
  const ballTop = ball.position.y - ball.radius;
  const ballLeft = ball.position.x - ball.radius;
  const ballRight = ball.position.x + ball.radius;
  
  const paddleTop = paddle.position.y;
  const paddleBottom = paddle.position.y + paddle.height;
  const paddleLeft = paddle.position.x;
  const paddleRight = paddle.position.x + paddle.width;
  
  // Check if ball is moving downward and intersects paddle
  return (
    ball.velocity.y > 0 &&
    ballBottom >= paddleTop &&
    ballTop <= paddleBottom &&
    ballRight >= paddleLeft &&
    ballLeft <= paddleRight
  );
}

export function checkBallBrickCollision(ball: Ball, brick: Brick): {
  collision: boolean;
  normal?: Vector2D;
} {
  if (brick.destroyed) return { collision: false };
  
  const ballLeft = ball.position.x - ball.radius;
  const ballRight = ball.position.x + ball.radius;
  const ballTop = ball.position.y - ball.radius;
  const ballBottom = ball.position.y + ball.radius;
  
  const brickLeft = brick.position.x;
  const brickRight = brick.position.x + brick.width;
  const brickTop = brick.position.y;
  const brickBottom = brick.position.y + brick.height;
  
  // AABB collision detection
  if (
    ballRight < brickLeft ||
    ballLeft > brickRight ||
    ballBottom < brickTop ||
    ballTop > brickBottom
  ) {
    return { collision: false };
  }
  
  // Determine collision normal based on overlap
  const overlapLeft = ballRight - brickLeft;
  const overlapRight = brickRight - ballLeft;
  const overlapTop = ballBottom - brickTop;
  const overlapBottom = brickBottom - ballTop;
  
  const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
  
  let normal: Vector2D;
  if (minOverlap === overlapLeft) {
    normal = { x: -1, y: 0 };
  } else if (minOverlap === overlapRight) {
    normal = { x: 1, y: 0 };
  } else if (minOverlap === overlapTop) {
    normal = { x: 0, y: -1 };
  } else {
    normal = { x: 0, y: 1 };
  }
  
  return { collision: true, normal };
}

export function checkPowerUpPaddleCollision(powerUp: PowerUp, paddle: Paddle): boolean {
  return (
    powerUp.position.x + 20 >= paddle.position.x &&
    powerUp.position.x <= paddle.position.x + paddle.width &&
    powerUp.position.y + 20 >= paddle.position.y &&
    powerUp.position.y <= paddle.position.y + paddle.height
  );
}
```

---

## 6. Game Loop Implementation

### 6.1 Game Loop Hook (`hooks/useGameLoop.ts`)
```typescript
import { useEffect, useRef, useCallback } from 'react';

export function useGameLoop(
  callback: (deltaTime: number) => void,
  isActive: boolean
) {
  const requestRef = useRef<number>();
  const previousTimeRef = useRef<number>();
  
  const animate = useCallback((time: number) => {
    if (previousTimeRef.current !== undefined) {
      const deltaTime = (time - previousTimeRef.current) / 1000; // Convert to seconds
      callback(deltaTime);
    }
    previousTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  }, [callback]);
  
  useEffect(() => {
    if (isActive) {
      requestRef.current = requestAnimationFrame(animate);
      return () => {
        if (requestRef.current) {
          cancelAnimationFrame(requestRef.current);
        }
      };
    }
  }, [isActive, animate]);
}
```

### 6.2 Input Hook (`hooks/useInput.ts`)
```typescript
import { useEffect, useState, useCallback } from 'react';

export function useInput(controls: GameSettings['controls']) {
  const [keysPressed, setKeysPressed] = useState<Set<string>>(new Set());
  const [mousePosition, setMousePosition] = useState<Vector2D>({ x: 0, y: 0 });
  const [mouseDown, setMouseDown] = useState(false);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setKeysPressed(prev => new Set(prev).add(e.code));
    };
    
    const handleKeyUp = (e: KeyboardEvent) => {
      setKeysPressed(prev => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    };
    
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    
    const handleMouseDown = () => setMouseDown(true);
    const handleMouseUp = () => setMouseDown(false);
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);
  
  const isKeyPressed = useCallback((key: string) => {
    return keysPressed.has(key);
  }, [keysPressed]);
  
  return {
    isKeyPressed,
    mousePosition,
    mouseDown,
    isLeftPressed: keysPressed.has(controls.left),
    isRightPressed: keysPressed.has(controls.right),
    isPausePressed: keysPressed.has(controls.pause),
    isLaunchPressed: keysPressed.has(controls.launch),
  };
}
```

---

## 7. React Components

### 7.1 Main Game Canvas (`components/Game/GameCanvas.tsx`)
```typescript
import { useEffect, useRef, useState, useCallback } from 'react';
import { useGameLoop } from '../../hooks/useGameLoop';
import { useInput } from '../../hooks/useInput';
import { GameState, Ball, Brick, PowerUp } from '../../types/game.types';
import { generateLevelConfig } from '../../services/levels/levelGenerator';
import * as physics from '../../utils/physics';
import * as collision from '../../utils/collision';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const PADDLE_Y = 550;

export function GameCanvas({ levelNumber, onGameOver, onLevelComplete }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>(() => initializeGameState(levelNumber));
  const settings = loadSettings();
  const input = useInput(settings.controls);
  
  // Game update logic
  const updateGame = useCallback((deltaTime: number) => {
    setGameState(prevState => {
      if (prevState.status !== 'playing') return prevState;
      
      let newState = { ...prevState };
      
      // Update paddle position
      newState = updatePaddle(newState, input, deltaTime);
      
      // Update balls
      newState = updateBalls(newState, deltaTime);
      
      // Update power-ups
      newState = updatePowerUps(newState, deltaTime);
      
      // Check collisions
      newState = checkCollisions(newState);
      
      // Check win/lose conditions
      if (newState.balls.length === 0) {
        newState.lives--;
        if (newState.lives <= 0) {
          onGameOver(newState.score);
        } else {
          newState = resetBall(newState);
        }
      }
      
      if (newState.bricks.every(b => b.destroyed)) {
        onLevelComplete(newState.score);
      }
      
      return newState;
    });
  }, [input, onGameOver, onLevelComplete]);
  
  // Render game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    render(ctx, gameState);
  }, [gameState]);
  
  useGameLoop(updateGame, gameState.status === 'playing');
  
  return (
    <div className="game-container">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="game-canvas"
      />
      <GameUI gameState={gameState} />
    </div>
  );
}

// Helper functions
function initializeGameState(levelNumber: number): GameState {
  const levelConfig = generateLevelConfig(levelNumber);
  const bricks = createBricksFromPattern(levelConfig);
  
  return {
    status: 'playing',
    currentLevel: levelNumber,
    score: 0,
    lives: 3,
    highScore: 0,
    balls: [createInitialBall()],
    paddle: createPaddle(levelConfig.paddleWidth),
    bricks,
    powerUps: [],
    activePowerUps: new Map(),
  };
}

function createInitialBall(): Ball {
  return {
    position: { x: CANVAS_WIDTH / 2, y: PADDLE_Y - 20 },
    velocity: { x: 0, y: 0 },
    radius: 8,
    speed: 5,
    active: false, // Ball stuck to paddle initially
  };
}

function createPaddle(width: number): Paddle {
  return {
    position: { x: CANVAS_WIDTH / 2 - width / 2, y: PADDLE_Y },
    width,
    height: 15,
    speed: 400,
  };
}

function createBricksFromPattern(config: LevelConfig): Brick[] {
  const bricks: Brick[] = [];
  const brickWidth = 60;
  const brickHeight = 20;
  const padding = 5;
  const offsetX = (CANVAS_WIDTH - (config.brickCols * (brickWidth + padding))) / 2;
  const offsetY = 50;
  
  config.brickPattern.forEach(pattern => {
    const x = offsetX + pattern.col * (brickWidth + padding);
    const y = offsetY + pattern.row * (brickHeight + padding);
    
    bricks.push({
      id: `${pattern.row}-${pattern.col}`,
      position: { x, y },
      width: brickWidth,
      height: brickHeight,
      health: pattern.health,
      maxHealth: pattern.health,
      color: getBrickColor(pattern.health),
      points: pattern.health * 10,
      powerUp: pattern.powerUp,
      destroyed: false,
    });
  });
  
  return bricks;
}

function getBrickColor(health: number): string {
  const colors = ['#3498db', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6', '#1abc9c'];
  return colors[Math.min(health - 1, colors.length - 1)];
}

function updatePaddle(state: GameState, input: any, deltaTime: number): GameState {
  const newState = { ...state };
  let paddleX = state.paddle.position.x;
  
  // Keyboard control
  if (input.isLeftPressed) {
    paddleX -= state.paddle.speed * deltaTime;
  }
  if (input.isRightPressed) {
    paddleX += state.paddle.speed * deltaTime;
  }
  
  // Mouse control (optional)
  const canvas = document.querySelector('.game-canvas') as HTMLCanvasElement;
  if (canvas) {
    const rect = canvas.getBoundingClientRect();
    const mouseX = input.mousePosition.x - rect.left;
    paddleX = mouseX - state.paddle.width / 2;
  }
  
  // Clamp to canvas bounds
  paddleX = Math.max(0, Math.min(paddleX, CANVAS_WIDTH - state.paddle.width));
  
  newState.paddle = {
    ...state.paddle,
    position: { ...state.paddle.position, x: paddleX },
  };
  
  // Launch ball if stuck and space pressed
  if (!state.balls[0].active && input.isLaunchPressed) {
    newState.balls[0] = {
      ...state.balls[0],
      active: true,
      velocity: { x: 0, y: -state.balls[0].speed },
    };
  }
  
  // Keep ball attached to paddle if not active
  if (!state.balls[0].active) {
    newState.balls[0].position.x = paddleX + state.paddle.width / 2;
  }
  
  return newState;
}

function updateBalls(state: GameState, deltaTime: number): GameState {
  return {
    ...state,
    balls: state.balls.map(ball => {
      if (!ball.active) return ball;
      return physics.updateBallPosition(ball, deltaTime);
    }),
  };
}

function updatePowerUps(state: GameState, deltaTime: number): GameState {
  const now = Date.now();
  
  // Update falling power-ups
  const updatedPowerUps = state.powerUps
    .map(powerUp => ({
      ...powerUp,
      position: {
        x: powerUp.position.x,
        y: powerUp.position.y + powerUp.velocity.y * deltaTime,
      },
    }))
    .filter(powerUp => powerUp.position.y < CANVAS_HEIGHT);
  
  // Remove expired active power-ups
  const updatedActivePowerUps = new Map(state.activePowerUps);
  state.activePowerUps.forEach((expiry, type) => {
    if (now > expiry) {
      updatedActivePowerUps.delete(type);
    }
  });
  
  return {
    ...state,
    powerUps: updatedPowerUps,
    activePowerUps: updatedActivePowerUps,
  };
}

function checkCollisions(state: GameState): GameState {
  let newState = { ...state };
  
  // Ball collisions
  newState.balls = newState.balls.map(ball => {
    if (!ball.active) return ball;
    
    let updatedBall = { ...ball };
    
    // Wall collisions
    const wallCollision = collision.checkBallWallCollision(ball, CANVAS_WIDTH, CANVAS_HEIGHT);
    if (wallCollision.collision && wallCollision.normal) {
      updatedBall.velocity = physics.reflectVelocity(ball.velocity, wallCollision.normal);
    }
    
    // Paddle collision
    if (collision.checkBallPaddleCollision(ball, newState.paddle)) {
      updatedBall.velocity = physics.calculatePaddleReflection(
        ball.position,
        newState.paddle.position,
        newState.paddle.width,
        ball.speed
      );
    }
    
    // Brick collisions
    newState.bricks = newState.bricks.map(brick => {
      const brickCollision = collision.checkBallBrickCollision(ball, brick);
      if (brickCollision.collision && brickCollision.normal) {
        updatedBall.velocity = physics.reflectVelocity(ball.velocity, brickCollision.normal);
        
        const damagedBrick = { ...brick, health: brick.health - 1 };
        if (damagedBrick.health <= 0) {
          damagedBrick.destroyed = true;
          newState.score += brick.points;
          
          // Spawn power-up
          if (brick.powerUp) {
            newState.powerUps.push(createPowerUp(brick.powerUp, brick.position));
          }
        }
        return damagedBrick;
      }
      return brick;
    });
    
    return updatedBall;
  });
  
  // Power-up collisions
  newState.powerUps = newState.powerUps.filter(powerUp => {
    if (collision.checkPowerUpPaddleCollision(powerUp, newState.paddle)) {
      applyPowerUp(newState, powerUp.type);
      return false;
    }
    return true;
  });
  
  return newState;
}

function createPowerUp(type: PowerUpType, position: Vector2D): PowerUp {
  return {
    id: Math.random().toString(36),
    type,
    position: { ...position },
    velocity: { x: 0, y: 100 },
    active: true,
  };
}

function applyPowerUp(state: GameState, type: PowerUpType): void {
  const duration = 10000; // 10 seconds
  state.activePowerUps.set(type, Date.now() + duration);
  
  // Immediate effects
  switch (type) {
    case PowerUpType.EXTRA_LIFE:
      state.lives++;
      break;
    case PowerUpType.MULTI_BALL:
      // Add 2 more balls
      const originalBall = state.balls[0];
      state.balls.push(
        { ...originalBall, id: Math.random().toString(), velocity: { x: 3, y: -5 } },
        { ...originalBall, id: Math.random().toString(), velocity: { x: -3, y: -5 } }
      );
      break;
  }
}

function resetBall(state: GameState): GameState {
  return {
    ...state,
    balls: [createInitialBall()],
  };
}

function render(ctx: CanvasRenderingContext2D, state: GameState): void {
  // Clear canvas
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  
  // Draw bricks
  state.bricks.forEach(brick => {
    if (!brick.destroyed) {
      ctx.fillStyle = brick.color;
      ctx.fillRect(brick.position.x, brick.position.y, brick.width, brick.height);
      
      // Health indicator
      if (brick.health > 1) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        const healthWidth = (brick.width * brick.health) / brick.maxHealth;
        ctx.fillRect(brick.position.x, brick.position.y + brick.height - 3, healthWidth, 3);
      }
    }
  });
  
  // Draw paddle
  ctx.fillStyle = '#ecf0f1';
  ctx.fillRect(
    state.paddle.position.x,
    state.paddle.position.y,
    state.paddle.width,
    state.paddle.height
  );
  
  // Draw balls
  state.balls.forEach(ball => {
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(ball.position.x, ball.position.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
  });
  
  // Draw power-ups
  state.powerUps.forEach(powerUp => {
    ctx.fillStyle = getPowerUpColor(powerUp.type);
    ctx.fillRect(powerUp.position.x, powerUp.position.y, 20, 20);
  });
}

function getPowerUpColor(type: PowerUpType): string {
  const colors = {
    [PowerUpType.MULTI_BALL]: '#3498db',
    [PowerUpType.WIDER_PADDLE]: '#2ecc71',
    [PowerUpType.SLOWER_BALL]: '#f39c12',
    [PowerUpType.EXTRA_LIFE]: '#e74c3c',
    [PowerUpType.LASER]: '#9b59b6',
    [PowerUpType.STICKY_PADDLE]: '#1abc9c',
  };
  return colors[type];
}
```

### 7.2 Game UI Component (`components/Game/GameUI.tsx`)
```typescript
export function GameUI({ gameState }: { gameState: GameState }) {
  return (
    <div className="game-ui">
      <div className="ui-top">
        <div className="score">Score: {gameState.score}</div>
        <div className="level">Level: {gameState.currentLevel}</div>
        <div className="lives">Lives: {'❤️'.repeat(gameState.lives)}</div>
      </div>
      
      <div className="active-powerups">
        {Array.from(gameState.activePowerUps.entries()).map(([type, expiry]) => (
          <div key={type} className="powerup-indicator">
            {type}
          </div>
        ))}
      </div>
    </div>
  );
}
```

### 7.3 Main Menu (`components/Menu/MainMenu.tsx`)
```typescript
export function MainMenu({ onStartGame, onLevelSelect, onSettings }: Props) {
  const [progress, setProgress] = useState<GameProgress | null>(null);
  
  useEffect(() => {
    loadGameProgress().then(setProgress);
  }, []);
  
  return (
    <div className="main-menu">
      <h1 className="game-title">Brick Breaker</h1>
      
      <div className="menu-buttons">
        <button onClick={() => onStartGame(progress?.currentLevel || 1)}>
          Continue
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
```

### 7.4 Level Select (`components/Menu/LevelSelect.tsx`)
```typescript
export function LevelSelect({ onSelectLevel, onBack }: Props) {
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
          const isUnlocked = level === 1 || levelProgress.get(level - 1)?.completed;
          
          return (
            <button
              key={level}
              className={`level-button ${!isUnlocked ? 'locked' : ''} ${progress?.completed ? 'completed' : ''}`}
              onClick={() => isUnlocked && onSelectLevel(level)}
              disabled={!isUnlocked}
            >
              <div className="level-number">{level}</div>
              {progress?.completed && (
                <div className="stars">{'⭐'.repeat(progress.stars)}</div>
              )}
              {!isUnlocked && <div className="lock">🔒</div>}
            </button>
          );
        })}
      </div>
      
      <button onClick={onBack}>Back</button>
    </div>
  );
}
```

---

## 8. Audio System (Web Audio API)

### 8.1 Sound Manager (`services/audio/soundManager.ts`)
```typescript
class SoundManager {
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();
  private settings: GameSettings;
  
  constructor() {
    this.settings = loadSettings();
  }
  
  async init() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    await this.loadSounds();
  }
  
  async loadSounds() {
    // Generate sounds programmatically using oscillators
    this.generateSound('paddle', 200, 0.05);
    this.generateSound('brick', 400, 0.1);
    this.generateSound('wall', 300, 0.05);
    this.generateSound('powerup', 600, 0.2);
    this.generateSound('life-lost', 100, 0.3);
  }
  
  private generateSound(name: string, frequency: number, duration: number) {
    if (!this.audioContext) return;
    
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      data[i] = Math.sin(2 * Math.PI * frequency * t) * Math.exp(-t * 5);
    }
    
    this.sounds.set(name, buffer);
  }
  
  play(soundName: string) {
    if (!this.audioContext || !this.settings.soundEnabled) return;
    
    const buffer = this.sounds.get(soundName);
    if (!buffer) return;
    
    const source = this.audioContext.createBufferSource();
    const gainNode = this.audioContext.createGain();
    
    source.buffer = buffer;
    gainNode.gain.value = this.settings.soundVolume;
    
    source.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    source.start();
  }
}

export const soundManager = new SoundManager();
```

---

## 9. Main App Structure

### 9.1 App.tsx
```typescript
function App() {
  const [screen, setScreen] = useState<'menu' | 'game' | 'levelSelect' | 'settings'>('menu');
  const [currentLevel, setCurrentLevel] = useState(1);
  
  const handleStartGame = (level: number) => {
    setCurrentLevel(level);
    setScreen('game');
  };
  
  const handleLevelComplete = async (score: number) => {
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
    
    // Move to next level or victory screen
    if (currentLevel < 100) {
      setCurrentLevel(currentLevel + 1);
    } else {
      // Game completed!
      setScreen('menu');
    }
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
          levelNumber={currentLevel}
          onGameOver={() => setScreen('menu')}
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
    </div>
  );
}
```

---

## 10. Styling & Polish

### 10.1 CSS Structure (`styles/game.css`)
```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Arial', sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

.app {
  max-width: 800px;
  margin: 0 auto;
}

.game-canvas {
  border: 3px solid #fff;
  border-radius: 8px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}

.main-menu {
  background: rgba(255, 255, 255, 0.95);
  padding: 3rem;
  border-radius: 16px;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.game-title {
  font-size: 3rem;
  color: #667eea;
  margin-bottom: 2rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}

.menu-buttons button {
  display: block;
  width: 100%;
  padding: 1rem 2rem;
  margin: 1rem 0;
  font-size: 1.2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.menu-buttons button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
}

.level-grid {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 10px;
  max-height: 500px;
  overflow-y: auto;
  padding: 1rem;
}

.level-button {
  aspect-ratio: 1;
  border: 2px solid #667eea;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.level-button:hover:not(.locked) {
  transform: scale(1.1);
  background: #667eea;
  color: white;
}

.level-button.completed {
  background: #2ecc71;
  border-color: #27ae60;
  color: white;
}

.level-button.locked {
  opacity: 0.3;
  cursor: not-allowed;
}

.game-ui {
  position: absolute;
  top: 20px;
  left: 0;
  right: 0;
  padding: 0 20px;
}

.ui-top {
  display: flex;
  justify-content: space-between;
  color: white;
  font-size: 1.2rem;
  font-weight: bold;
}

/* Animations */
@keyframes brick-break {
  0% { transform: scale(1); opacity: 1; }
  100% { transform: scale(0); opacity: 0; }
}

@keyframes powerup-collect {
  0% { transform: scale(1); }
  50% { transform: scale(1.5); }
  100% { transform: scale(0); }
}
```

---

## 11. Performance Optimizations

1. **Canvas Optimization**:
   - Use `requestAnimationFrame` for smooth 60 FPS
   - Only redraw changed portions when possible
   - Use canvas layers for static elements

2. **State Management**:
   - Minimize re-renders with `useMemo` and `useCallback`
   - Batch state updates
   - Use immutable update patterns

3. **Storage**:
   - Debounce save operations
   - Lazy load level data
   - Cache frequently accessed data

4. **Asset Loading**:
   - Generate sounds programmatically (no external files)
   - Use CSS gradients instead of images where possible

---

## 12. Build & Deployment

### 12.1 Build Configuration
```json
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './', // For static hosting
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
})
```

### 12.2 Deployment Steps
```bash
npm run build
# Deploy the 'dist' folder to any static host (GitHub Pages, Netlify, Vercel, etc.)
```

---

## 13. Testing Checklist

- [ ] All 100 levels generate correctly
- [ ] Ball physics feel responsive
- [ ] Collision detection is accurate
- [ ] Power-ups work as intended
- [ ] Progress saves/loads correctly
- [ ] Game runs smoothly at 60 FPS
- [ ] Responsive to different screen sizes
- [ ] Keyboard and mouse controls work
- [ ] Sound effects play correctly
- [ ] Level progression unlocks properly

---

## 14. Future Enhancements (Optional)

1. **Leaderboards** (using cloud storage APIs)
2. **Daily challenges**
3. **Custom level editor**
4. **Particle effects**
5. **More power-up types**
6. **Boss levels every 10 levels**
7. **Achievement system**
8. **Multiplayer mode**

---

This plan provides a complete blueprint for implementing a fully-featured brick breaker game with React + Vite + TypeScript, using only browser storage for persistence. An LLM can follow this structure to build the entire game systematically.