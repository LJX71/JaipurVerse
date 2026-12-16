import { useEffect, useState } from 'react';

export interface TouchInputState {
  moveX: number;
  moveY: number;
  sprint: boolean;
  handbrake: boolean;
}

export function createInitialTouchInput(): TouchInputState {
  return {
    moveX: 0,
    moveY: 0,
    sprint: false,
    handbrake: false,
  };
}

function detectTouchCapability(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const noHover = window.matchMedia?.('(hover: none)').matches ?? false;
  const hasTouchPoints = (navigator.maxTouchPoints ?? 0) > 0;
  return coarse || (noHover && hasTouchPoints) || ('ontouchstart' in window && window.innerWidth < 1280);
}

export function useTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState<boolean>(() => detectTouchCapability());

  useEffect(() => {
    const update = () => setIsTouch(detectTouchCapability());
    const mqCoarse = window.matchMedia?.('(pointer: coarse)');
    const mqHover = window.matchMedia?.('(hover: none)');

    mqCoarse?.addEventListener?.('change', update);
    mqHover?.addEventListener?.('change', update);
    window.addEventListener('resize', update);

    return () => {
      mqCoarse?.removeEventListener?.('change', update);
      mqHover?.removeEventListener?.('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return isTouch;
}
