import { useEffect, useState, useCallback } from 'react';
import { Vector2D } from '../types/game.types';
import { GameSettings } from '../types/storage.types';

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
