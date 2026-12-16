import { useState } from 'react';
import { Camera, Images, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { PhotoSpotId, TimeOfDay } from '../../types/game';
import { PHOTO_REWARD_INR, PHOTO_SPOT_TITLES } from '../../world/catalog';

interface PhotoViewfinderOverlayProps {
  photoSpot: PhotoSpotId;
  timeOfDay: TimeOfDay;
  photoCount: number;
  isTouchDevice?: boolean;
  onCapture: () => void;
  onExit: () => void;
  onOpenGallery: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
}

export function PhotoViewfinderOverlay({
  photoSpot,
  timeOfDay,
  photoCount,
  isTouchDevice = false,
  onCapture,
  onExit,
  onOpenGallery,
  onZoomIn,
  onZoomOut,
}: PhotoViewfinderOverlayProps) {
  const [flash, setFlash] = useState(false);
  const spotMeta = PHOTO_SPOT_TITLES[photoSpot];

  const handleCaptureClick = () => {
    setFlash(true);
    onCapture();
    window.setTimeout(() => setFlash(false), 180);
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
      {/* Crisp shutter flash */}
      {flash && <div className="fixed inset-0 bg-white/75 pointer-events-none z-30" />}

      {/* Optical Viewfinder Corner Reticles */}
      <div className="fixed inset-4 sm:inset-10 pointer-events-none">
        <div className="absolute top-0 left-0 h-8 w-8 border-t-2 border-l-2 border-[#f2b866]" />
        <div className="absolute top-0 right-0 h-8 w-8 border-t-2 border-r-2 border-[#f2b866]" />
        <div className="absolute bottom-0 left-0 h-8 w-8 border-b-2 border-l-2 border-[#f2b866]" />
        <div className="absolute bottom-0 right-0 h-8 w-8 border-b-2 border-r-2 border-[#f2b866]" />

        {/* Rule-of-thirds subtle hairlines */}
        <div className="absolute inset-x-0 top-1/3 h-px bg-white/15" />
        <div className="absolute inset-x-0 top-2/3 h-px bg-white/15" />
        <div className="absolute inset-y-0 left-1/3 w-px bg-white/15" />
        <div className="absolute inset-y-0 left-2/3 w-px bg-white/15" />

        {/* Center AF Crosshair */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-7 w-7 border border-[#f2b866]/80" />
      </div>

      {/* Top Viewfinder Info Bar */}
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-2">
        <div className="pointer-events-auto rounded-md border border-[#f2b866]/45 bg-[#141110]/90 px-3 py-1.5 sm:px-4 sm:py-2 text-xs text-[#faf6f0] shadow-lg max-w-full sm:max-w-none">
          <div className="font-bold tracking-[0.14em] sm:tracking-[0.16em] text-[#f2b866] uppercase">
            {spotMeta.title}
          </div>
          <div className="text-[10px] sm:text-[11px] text-[#faf6f0]/75">
            {isTouchDevice ? 'Swipe to Aim · Pinch to Zoom' : 'Drag to Aim · Scroll to Zoom'} ·{' '}
            {timeOfDay.toUpperCase()} LIGHT · First Shot +₹{PHOTO_REWARD_INR}
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 touch-manipulation">
          <button
            type="button"
            onClick={onOpenGallery}
            className="flex h-10 sm:h-auto items-center gap-1.5 rounded-md border border-[#f2b866]/45 bg-[#141110]/90 px-3 py-2 text-xs font-medium text-[#faf6f0] hover:text-[#f2b866] cursor-pointer shadow-lg"
          >
            <Images className="h-4 w-4 text-[#f2b866]" />
            <span>Gallery ({photoCount})</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            className="flex h-10 sm:h-auto items-center gap-1 rounded-md border border-white/25 bg-[#141110]/90 px-3 py-2 text-xs font-medium text-[#faf6f0] hover:bg-[#2a211d] cursor-pointer shadow-lg"
          >
            <X className="h-4 w-4" />
            <span>Exit{isTouchDevice ? '' : ' (Esc)'}</span>
          </button>
        </div>
      </div>

      {/* Bottom Shutter & Touch Optical Zoom Controls */}
      <div className="relative z-10 flex items-center justify-center gap-2.5 pb-2 touch-manipulation">
        {isTouchDevice && onZoomOut && (
          <button
            type="button"
            onClick={onZoomOut}
            aria-label="Zoom Out"
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-md border border-[#f2b866]/45 bg-[#141110]/90 text-[#f2b866] shadow-lg"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={handleCaptureClick}
          className="pointer-events-auto flex items-center gap-2.5 rounded-md border border-[#f2b866] bg-[#d96b43] px-5 py-3 sm:px-6 text-xs font-bold tracking-[0.16em] sm:tracking-[0.18em] text-[#fffaf2] shadow-[0_8px_28px_rgba(0,0,0,0.55)] hover:bg-[#e57a52] cursor-pointer"
        >
          <Camera className="h-4 w-4" />
          <span>CAPTURE PHOTO{isTouchDevice ? '' : ' (SPACE)'}</span>
        </button>

        {isTouchDevice && onZoomIn && (
          <button
            type="button"
            onClick={onZoomIn}
            aria-label="Zoom In"
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-md border border-[#f2b866]/45 bg-[#141110]/90 text-[#f2b866] shadow-lg"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
