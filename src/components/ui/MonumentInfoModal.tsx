import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Landmark,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type { MonumentExploreId, TimeOfDay } from '../../types/game';
import {
  MONUMENT_ENTRIES,
  computeJaipurSolarTelemetry,
} from '../../world/monuments';
import { InstrumentDiagrams } from './InstrumentDiagrams';

interface MonumentInfoModalProps {
  monumentId: MonumentExploreId;
  timeOfDay: TimeOfDay;
  onSelectMonument: (id: MonumentExploreId) => void;
  onClose: () => void;
}

export function MonumentInfoModal({
  monumentId,
  timeOfDay,
  onSelectMonument,
  onClose,
}: MonumentInfoModalProps) {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'KeyE') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const entry = MONUMENT_ENTRIES[monumentId];
  const solar = computeJaipurSolarTelemetry(timeOfDay, elapsedSec);

  const complexIds = (Object.keys(MONUMENT_ENTRIES) as MonumentExploreId[]).filter(
    (k) => MONUMENT_ENTRIES[k].complex === entry.complex,
  );
  const currentIdx = complexIds.indexOf(monumentId);
  const prevId = complexIds[(currentIdx - 1 + complexIds.length) % complexIds.length];
  const nextId = complexIds[(currentIdx + 1) % complexIds.length];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-3 sm:p-5 touch-manipulation">
      <div className="flex max-h-[82dvh] w-full max-w-2xl flex-col overflow-hidden rounded-md border border-[#f2b866]/55 bg-[#141110]/96 shadow-2xl">
        {/* Compact Heritage Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#f2b866]/20 bg-[#1d1613] px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#f2b866]">
              {entry.complex === 'jantar_mantar' ? (
                <Compass className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Landmark className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{entry.categoryLabel}</span>
            </div>
            <h2 className="mt-0.5 text-base sm:text-lg font-bold tracking-wide text-[#faf6f0]">
              {entry.name}
            </h2>
            <p className="text-[11px] text-[#f2b866]/85">
              {entry.hindiTitle} · {entry.era}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#f2b866]/35 bg-[#241b17] text-[#faf6f0]/80 hover:text-[#f2b866] cursor-pointer"
            title="Close Panel (E / Esc)"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Museum Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5 text-xs text-[#faf6f0]/90">
          {/* Illustrated Diagram + Live Jaipur Solar Telemetry */}
          <div className="space-y-2">
            <InstrumentDiagrams
              id={entry.id}
              solarElevationDeg={solar.solarElevationDeg}
              solarAzimuthDeg={solar.solarAzimuthDeg}
            />

            {entry.hasLiveSolar && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded border border-[#f2b866]/30 bg-[#1e1713] p-2">
                <div>
                  <div className="flex items-center gap-1 text-[9px] uppercase tracking-wider text-[#f2b866]/80">
                    <Sun className="h-2.5 w-2.5 text-[#fbbf24]" />
                    <span>Jaipur Solar Time</span>
                  </div>
                  <div className="font-mono text-[11px] font-bold tabular-nums text-[#faf6f0]">
                    {solar.solarTimeLabel}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-[#f2b866]/80">
                    Solar Elevation
                  </div>
                  <div className="font-mono text-[11px] font-bold tabular-nums text-[#38bdf8]">
                    {solar.solarElevationDeg}°
                  </div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-[#f2b866]/80">
                    Azimuth Bearing
                  </div>
                  <div className="font-mono text-[11px] font-bold tabular-nums text-[#fbbf24]">
                    {solar.solarAzimuthDeg}°
                  </div>
                </div>
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-[#f2b866]/80">
                    Shadow Face
                  </div>
                  <div className="truncate text-[10px] font-semibold text-emerald-300">
                    {solar.shadowBearingLabel}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Lead Summary */}
          <p className="rounded border-l-2 border-[#f2b866] bg-[#1e1714] px-3 py-2 text-[12px] leading-relaxed text-[#fff5e4]">
            {entry.summary}
          </p>

          {/* Metadata Strip */}
          <div className="flex flex-wrap gap-2 text-[10px]">
            <span className="rounded border border-white/15 bg-[#201916] px-2 py-0.5 text-[#faf6f0]/80">
              Patron: <strong className="text-[#f2b866]">{entry.patron}</strong>
            </span>
            {entry.coordinateSystem && (
              <span className="rounded border border-white/15 bg-[#201916] px-2 py-0.5 text-[#faf6f0]/80">
                System: <strong className="text-[#38bdf8]">{entry.coordinateSystem}</strong>
              </span>
            )}
            {entry.dimensions && (
              <span className="rounded border border-white/15 bg-[#201916] px-2 py-0.5 text-[#faf6f0]/80">
                Scale: <strong className="text-[#faf6f0]">{entry.dimensions}</strong>
              </span>
            )}
          </div>

          {/* Core Museum Sections */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="rounded border border-white/10 bg-[#1a1412] p-2.5">
              <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#f2b866]">
                Historical Background
              </div>
              <p className="leading-relaxed text-[11px] text-[#faf6f0]/82">
                {entry.historicalBackground}
              </p>
            </div>
            <div className="rounded border border-white/10 bg-[#1a1412] p-2.5">
              <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#38bdf8]">
                {entry.complex === 'jantar_mantar'
                  ? 'Purpose & Scientific Function'
                  : 'Architectural Purpose'}
              </div>
              <p className="leading-relaxed text-[11px] text-[#faf6f0]/82">
                {entry.scientificPurpose}
              </p>
            </div>
          </div>

          <div className="rounded border border-white/10 bg-[#1a1412] p-2.5">
            <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#fb923c]">
              {entry.complex === 'jantar_mantar' ? 'How It Works' : 'Key Details & Highlights'}
            </div>
            <p className="leading-relaxed text-[11px] text-[#faf6f0]/85">
              {entry.howItWorks}
            </p>
          </div>

          {/* Verified Historical Facts */}
          <div className="rounded border border-[#f2b866]/20 bg-[#1a1412] p-2.5">
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#f2b866]">
              <Sparkles className="h-3 w-3" />
              <span>Verified Facts</span>
            </div>
            <ul className="space-y-1 text-[11px] text-[#faf6f0]/85 list-disc pl-4">
              {entry.facts.map((fact, idx) => (
                <li key={idx}>{fact}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Complex Browser */}
        <div className="flex items-center justify-between gap-2 border-t border-[#f2b866]/20 bg-[#1a1412] px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectMonument(prevId)}
              className="flex items-center gap-1 rounded border border-[#f2b866]/30 bg-[#251d19] px-2.5 py-1 text-[11px] font-medium text-[#faf6f0] hover:border-[#f2b866] cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5 text-[#f2b866]" />
              <span>Prev</span>
            </button>
            <span className="px-1 font-mono text-[10px] tabular-nums text-[#faf6f0]/65">
              {currentIdx + 1}/{complexIds.length}
            </span>
            <button
              type="button"
              onClick={() => onSelectMonument(nextId)}
              className="flex items-center gap-1 rounded border border-[#f2b866]/30 bg-[#251d19] px-2.5 py-1 text-[11px] font-medium text-[#faf6f0] hover:border-[#f2b866] cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5 text-[#f2b866]" />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded bg-[#d96b43] px-3.5 py-1.5 text-xs font-semibold text-[#fffaf2] hover:bg-[#e07a5f] cursor-pointer"
          >
            Continue Exploring
          </button>
        </div>
      </div>
    </div>
  );
}
