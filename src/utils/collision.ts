import { Ball, Paddle, Brick, PowerUp, Vector2D } from '../types/game.types';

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
