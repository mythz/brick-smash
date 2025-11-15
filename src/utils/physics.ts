import { Ball, Vector2D } from '../types/game.types';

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
  const relativeHitPos = (ballPos.x - (paddlePos.x + paddleWidth / 2)) / (paddleWidth / 2);

  // Angle ranges from -60° to 60° based on hit position
  const maxAngle = Math.PI / 3; // 60 degrees
  const angle = relativeHitPos * maxAngle;

  return {
    x: Math.sin(angle) * ballSpeed,
    y: -Math.cos(angle) * ballSpeed, // Negative for upward direction
  };
}
