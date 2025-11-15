import { useEffect, useRef, useState, useCallback } from 'react';
import { useGameLoop } from '../../hooks/useGameLoop';
import { useInput } from '../../hooks/useInput';
import { GameState, Ball, Brick, PowerUp, PowerUpType, Paddle, Vector2D } from '../../types/game.types';
import { generateLevelConfig } from '../../services/levels/levelGenerator';
import { loadSettings } from '../../services/storage/settings';
import * as physics from '../../utils/physics';
import * as collision from '../../utils/collision';
import * as constants from '../../utils/constants';
import { GameUI } from './GameUI';

interface GameCanvasProps {
  levelNumber: number;
  onGameOver: (score: number) => void;
  onLevelComplete: (score: number) => void;
}

export function GameCanvas({ levelNumber, onGameOver, onLevelComplete }: GameCanvasProps) {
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
      const activeBalls = newState.balls.filter(b => b.active);
      if (activeBalls.length === 0 && newState.balls[0] && newState.balls[0].active) {
        // All balls fell
        newState.lives--;
        if (newState.lives <= 0) {
          newState.status = 'gameOver';
          onGameOver(newState.score);
        } else {
          newState = resetBall(newState);
        }
      }

      const remainingBricks = newState.bricks.filter(b => !b.destroyed);
      if (remainingBricks.length === 0) {
        newState.status = 'victory';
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
        width={constants.CANVAS_WIDTH}
        height={constants.CANVAS_HEIGHT}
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
    lives: constants.INITIAL_LIVES,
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
    position: { x: constants.CANVAS_WIDTH / 2, y: constants.PADDLE_Y - 20 },
    velocity: { x: 0, y: 0 },
    radius: constants.BALL_RADIUS,
    speed: 5,
    active: false, // Ball stuck to paddle initially
  };
}

function createPaddle(width: number): Paddle {
  return {
    position: { x: constants.CANVAS_WIDTH / 2 - width / 2, y: constants.PADDLE_Y },
    width,
    height: constants.PADDLE_HEIGHT,
    speed: 400,
  };
}

function createBricksFromPattern(config: any): Brick[] {
  const bricks: Brick[] = [];
  const brickWidth = constants.BRICK_WIDTH;
  const brickHeight = constants.BRICK_HEIGHT;
  const padding = constants.BRICK_PADDING;
  const offsetX = (constants.CANVAS_WIDTH - (config.brickCols * (brickWidth + padding))) / 2;
  const offsetY = constants.BRICK_OFFSET_Y;

  config.brickPattern.forEach((pattern: any) => {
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
    if (mouseX > 0 && mouseX < constants.CANVAS_WIDTH) {
      paddleX = mouseX - state.paddle.width / 2;
    }
  }

  // Clamp to canvas bounds
  paddleX = Math.max(0, Math.min(paddleX, constants.CANVAS_WIDTH - state.paddle.width));

  newState.paddle = {
    ...state.paddle,
    position: { ...state.paddle.position, x: paddleX },
  };

  // Launch ball if stuck and space pressed
  if (state.balls[0] && !state.balls[0].active && input.isLaunchPressed) {
    newState.balls[0] = {
      ...state.balls[0],
      active: true,
      velocity: { x: 0, y: -state.balls[0].speed },
    };
  }

  // Keep ball attached to paddle if not active
  if (state.balls[0] && !state.balls[0].active) {
    newState.balls[0] = {
      ...newState.balls[0],
      position: { x: paddleX + state.paddle.width / 2, y: constants.PADDLE_Y - 20 },
    };
  }

  return newState;
}

function updateBalls(state: GameState, deltaTime: number): GameState {
  return {
    ...state,
    balls: state.balls.map(ball => {
      if (!ball.active) return ball;
      return physics.updateBallPosition(ball, deltaTime);
    }).filter(ball => {
      // Remove balls that fell off
      return ball.position.y < constants.CANVAS_HEIGHT + 50;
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
        y: powerUp.position.y + constants.POWER_UP_FALL_SPEED * deltaTime,
      },
    }))
    .filter(powerUp => powerUp.position.y < constants.CANVAS_HEIGHT);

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
    const wallCollision = collision.checkBallWallCollision(ball, constants.CANVAS_WIDTH, constants.CANVAS_HEIGHT);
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
    for (let i = 0; i < newState.bricks.length; i++) {
      const brick = newState.bricks[i];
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
        newState.bricks[i] = damagedBrick;
        break; // Only collide with one brick per frame
      }
    }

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
    velocity: { x: 0, y: constants.POWER_UP_FALL_SPEED },
    active: true,
  };
}

function applyPowerUp(state: GameState, type: PowerUpType): void {
  const duration = constants.POWER_UP_DURATION;
  state.activePowerUps.set(type, Date.now() + duration);

  // Immediate effects
  switch (type) {
    case PowerUpType.EXTRA_LIFE:
      state.lives++;
      state.activePowerUps.delete(type); // Don't need timer for this
      break;
    case PowerUpType.MULTI_BALL:
      // Add 2 more balls
      if (state.balls.length > 0) {
        const originalBall = state.balls[0];
        state.balls.push(
          {
            ...originalBall,
            position: { ...originalBall.position },
            velocity: { x: 3, y: -5 },
            active: true
          },
          {
            ...originalBall,
            position: { ...originalBall.position },
            velocity: { x: -3, y: -5 },
            active: true
          }
        );
      }
      state.activePowerUps.delete(type); // Don't need timer for this
      break;
    case PowerUpType.WIDER_PADDLE:
      state.paddle.width = Math.min(state.paddle.width * 1.5, 200);
      break;
    case PowerUpType.SLOWER_BALL:
      state.balls = state.balls.map(ball => ({
        ...ball,
        speed: ball.speed * 0.7
      }));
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
  ctx.fillRect(0, 0, constants.CANVAS_WIDTH, constants.CANVAS_HEIGHT);

  // Draw bricks
  state.bricks.forEach(brick => {
    if (!brick.destroyed) {
      ctx.fillStyle = brick.color;
      ctx.fillRect(brick.position.x, brick.position.y, brick.width, brick.height);

      // Border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 2;
      ctx.strokeRect(brick.position.x, brick.position.y, brick.width, brick.height);

      // Health indicator
      if (brick.health > 1) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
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
    ctx.fillRect(powerUp.position.x, powerUp.position.y, constants.POWER_UP_SIZE, constants.POWER_UP_SIZE);
    ctx.strokeStyle = 'white';
    ctx.strokeRect(powerUp.position.x, powerUp.position.y, constants.POWER_UP_SIZE, constants.POWER_UP_SIZE);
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
