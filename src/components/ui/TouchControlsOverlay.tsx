import { useRef, useState, type MutableRefObject } from 'react';
import {
  Camera,
  Car,
  Coffee,
  Compass,
  Hand,
  Lightbulb,
  OctagonAlert,
  Radio,
  ShoppingBag,
  Volume2,
  Zap,
} from 'lucide-react';
import type { TouchInputState } from '../../hooks/useTouchDevice';
import type { HudSnapshot } from '../../types/game';

interface TouchControlsOverlayProps {
  hud: HudSnapshot;
  touchInputRef: MutableRefObject<TouchInputState>;
  onInteract: () => void;
  onHorn: () => void;
  onToggleLights: () => void;
  onToggleRadio: () => void;
}

const PAD_RADIUS_PX = 44;

function getPrimaryActionMeta(hud: HudSnapshot): {
  label: string;
  active: boolean;
  kind: 'vehicle' | 'shop' | 'cafe' | 'photo' | 'monument' | 'default';
} {
  if (hud.activeVehicle === 'thar') return { label: 'Exit Thar', active: true, kind: 'vehicle' };
  if (hud.activeVehicle === 'auto') return { label: 'Exit Auto', active: true, kind: 'vehicle' };
  if (hud.activeVehicle === 'bus') return { label: 'Exit Bus', active: true, kind: 'vehicle' };
  if (hud.activeVehicle === 'bullet') return { label: 'Park Bullet', active: true, kind: 'vehicle' };
  if (hud.activeVehicle === 'activa' || hud.activeVehicle === 'sportbike') {
    return { label: 'Park Bike', active: true, kind: 'vehicle' };
  }
  const n = hud.nearbyInteractable;
  if (!n) return { label: 'Interact', active: false, kind: 'default' };
  if (n === 'activa' || n === 'sportbike' || n === 'bullet') {
    return { label: 'Ride', active: true, kind: 'vehicle' };
  }
  if (n === 'thar' || n === 'auto' || n === 'bus') {
    return { label: 'Drive', active: true, kind: 'vehicle' };
  }
  if (n === 'cafe_pickup') return { label: 'Pick Up', active: true, kind: 'cafe' };
  if (n === 'cafe_table') return { label: 'Sit & Eat', active: true, kind: 'cafe' };
  if (n === 'panipuri' || n === 'chai') return { label: 'Enjoy', active: true, kind: 'cafe' };
  if (n.endsWith('_photo')) return { label: 'Photo', active: true, kind: 'photo' };
  if (n.startsWith('jm_') || n.startsWith('cp_')) {
    return { label: 'Explore', active: true, kind: 'monument' };
  }
  if (n.startsWith('cafe_') || n.startsWith('shop_')) {
    return { label: 'Menu', active: true, kind: 'shop' };
  }
  if (n.startsWith('sprint_')) return { label: 'Sprint', active: true, kind: 'default' };
  return { label: 'Interact', active: true, kind: 'default' };
}

export function TouchControlsOverlay({
  hud,
  touchInputRef,
  onInteract,
  onHorn,
  onToggleLights,
  onToggleRadio,
}: TouchControlsOverlayProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const joyPointerIdRef = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [sprintHeld, setSprintHeld] = useState(false);

  const isDriving = hud.activeVehicle !== 'none';
  const primary = getPrimaryActionMeta(hud);

  const updateJoystickFromPoint = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > PAD_RADIUS_PX) {
      dx = (dx / dist) * PAD_RADIUS_PX;
      dy = (dy / dist) * PAD_RADIUS_PX;
    }

    const normX = Math.abs(dx / PAD_RADIUS_PX) < 0.08 ? 0 : dx / PAD_RADIUS_PX;
    const normY = Math.abs(-dy / PAD_RADIUS_PX) < 0.08 ? 0 : -dy / PAD_RADIUS_PX;

    touchInputRef.current.moveX = normX;
    touchInputRef.current.moveY = normY;
    setKnobOffset({ x: dx, y: dy });
  };

  const resetJoystick = () => {
    joyPointerIdRef.current = null;
    touchInputRef.current.moveX = 0;
    touchInputRef.current.moveY = 0;
    setKnobOffset({ x: 0, y: 0 });
  };

  const handlePadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (joyPointerIdRef.current !== null) return;
    joyPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
    updateJoystickFromPoint(e.clientX, e.clientY);
  };

  const handlePadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoystickFromPoint(e.clientX, e.clientY);
  };

  const handlePadPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }
    resetJoystick();
  };

  const handleSprintBrakeDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors
    }
    setSprintHeld(true);
    if (isDriving) {
      touchInputRef.current.handbrake = true;
    } else {
      touchInputRef.current.sprint = true;
    }
  };

  const handleSprintBrakeUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setSprintHeld(false);
    touchInputRef.current.sprint = false;
    touchInputRef.current.handbrake = false;
  };

  const ActionIcon =
    primary.kind === 'vehicle'
      ? Car
      : primary.kind === 'shop'
        ? ShoppingBag
        : primary.kind === 'cafe'
          ? Coffee
          : primary.kind === 'photo'
            ? Camera
            : primary.kind === 'monument'
              ? Compass
              : Hand;

  return (
    <div className="fixed inset-x-0 bottom-0 z-10 pointer-events-none flex items-end justify-between px-3 pb-3 sm:px-6 sm:pb-5">
      {/* Left-Thumb Virtual Joystick */}
      <div
        ref={padRef}
        onPointerDown={handlePadPointerDown}
        onPointerMove={handlePadPointerMove}
        onPointerUp={handlePadPointerUp}
        onPointerCancel={handlePadPointerUp}
        role="application"
        aria-label="Touch Movement and Steering Pad"
        className="pointer-events-auto relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-2xl border border-[#f2b866]/45 bg-[#141110]/72 shadow-xl touch-none select-none"
      >
        {/* Crosshair directional guides */}
        <div className="pointer-events-none absolute inset-x-4 top-1/2 h-px -translate-y-1/2 bg-[#f2b866]/20" />
        <div className="pointer-events-none absolute inset-y-4 left-1/2 w-px -translate-x-1/2 bg-[#f2b866]/20" />
        <span className="pointer-events-none absolute top-1.5 text-[9px] font-bold tracking-wider text-[#f2b866]/65 uppercase">
          {isDriving ? 'Gas' : 'Fwd'}
        </span>
        <span className="pointer-events-none absolute bottom-1.5 text-[9px] font-bold tracking-wider text-[#f2b866]/55 uppercase">
          {isDriving ? 'Rev' : 'Back'}
        </span>

        {/* Thumb Knob */}
        <div
          className="pointer-events-none h-11 w-11 sm:h-12 sm:w-12 rounded-xl border-2 border-[#f7cf8e] bg-[#d96b43]/90 shadow-lg"
          style={{
            transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
          }}
        />
      </div>

      {/* Right-Thumb Action Cluster */}
      <div className="pointer-events-auto flex flex-col items-end gap-2 touch-none select-none">
        {/* Driving utility row (Lights, Radio, Horn) */}
        <div className="flex items-center gap-2">
          {isDriving && (
            <>
              <button
                type="button"
                onClick={onToggleLights}
                aria-label="Toggle Headlights"
                className={`flex h-11 w-11 items-center justify-center rounded-md border shadow-md touch-manipulation ${
                  hud.headlightsOn
                    ? 'border-[#f2b866] bg-[#362614]/95 text-[#f2b866]'
                    : 'border-[#f2b866]/35 bg-[#141110]/88 text-[#faf6f0]/80'
                }`}
              >
                <Lightbulb className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onToggleRadio}
                aria-label="Toggle Maand Radio"
                className={`flex h-11 w-11 items-center justify-center rounded-md border shadow-md touch-manipulation ${
                  hud.radioOn
                    ? 'border-[#f2b866] bg-[#362614]/95 text-[#f2b866]'
                    : 'border-[#f2b866]/35 bg-[#141110]/88 text-[#faf6f0]/80'
                }`}
              >
                <Radio className="h-4 w-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onHorn}
            aria-label="Horn"
            className="flex h-11 w-11 items-center justify-center rounded-md border border-[#f2b866]/35 bg-[#141110]/88 text-[#f2b866] active:bg-[#2a1f1a] shadow-md touch-manipulation"
          >
            <Volume2 className="h-4 w-4" />
          </button>
        </div>

        {/* Primary Sprint / Brake + Contextual Interact Row */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onPointerDown={handleSprintBrakeDown}
            onPointerUp={handleSprintBrakeUp}
            onPointerCancel={handleSprintBrakeUp}
            className={`flex h-12 min-w-[74px] items-center justify-center gap-1.5 rounded-md border px-3 text-xs font-bold tracking-wider uppercase shadow-lg touch-none ${
              sprintHeld
                ? isDriving
                  ? 'border-[#ef4444] bg-[#991b1b] text-white'
                  : 'border-[#38bdf8] bg-[#0c4a6e] text-[#e0f2fe]'
                : 'border-[#f2b866]/40 bg-[#141110]/90 text-[#faf6f0]'
            }`}
          >
            {isDriving ? (
              <OctagonAlert className="h-4 w-4 text-[#ef4444]" />
            ) : (
              <Zap className="h-4 w-4 text-[#38bdf8]" />
            )}
            <span>{isDriving ? 'Brake' : 'Run'}</span>
          </button>

          <button
            type="button"
            onClick={onInteract}
            disabled={!primary.active}
            className={`flex h-12 min-w-[92px] items-center justify-center gap-1.5 rounded-md border px-3.5 text-xs font-bold tracking-wider uppercase shadow-lg touch-manipulation transition-colors ${
              primary.active
                ? 'border-[#f7cf8e] bg-[#d96b43] text-[#fffaf2] active:bg-[#e57a52]'
                : 'border-white/15 bg-[#141110]/70 text-[#faf6f0]/45'
            }`}
          >
            <ActionIcon className="h-4 w-4 shrink-0" />
            <span>{primary.label}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
