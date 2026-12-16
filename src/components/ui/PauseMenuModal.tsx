import { useState } from 'react';
import {
  Camera,
  Moon,
  Play,
  ReceiptText,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
  Wallet,
  Zap,
} from 'lucide-react';
import type {
  CameraPreset,
  GraphicsQuality,
  InventoryEntry,
  ReceiptRecord,
  TimeOfDay,
} from '../../types/game';

interface PauseMenuModalProps {
  walletBalance: number;
  inventory: InventoryEntry[];
  receipts: ReceiptRecord[];
  unlockedOrnaments: string[];
  timeOfDay: TimeOfDay;
  cameraPreset: CameraPreset;
  graphicsQuality: GraphicsQuality;
  isMuted: boolean;
  onConsumeItem: (itemId: string) => void;
  onResume: () => void;
  onChangeTimeOfDay: (t: TimeOfDay) => void;
  onSelectCamera: (c: CameraPreset) => void;
  onChangeGraphicsQuality: (q: GraphicsQuality) => void;
  onToggleMute: () => void;
}

export function PauseMenuModal({
  walletBalance,
  inventory,
  receipts,
  unlockedOrnaments,
  timeOfDay,
  cameraPreset,
  graphicsQuality,
  isMuted,
  onConsumeItem,
  onResume,
  onChangeTimeOfDay,
  onSelectCamera,
  onChangeGraphicsQuality,
  onToggleMute,
}: PauseMenuModalProps) {
  const [tab, setTab] = useState<'settings' | 'bag'>('settings');

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090d14]/84 p-3 sm:p-4 touch-manipulation">
      <div className="flex max-h-[92dvh] sm:max-h-[88vh] w-full max-w-lg flex-col rounded-md border border-[#f2b866]/55 bg-[#15110f] p-4 sm:p-6 shadow-2xl text-[#faf6f0]">
        <div className="flex items-start justify-between gap-2 border-b border-[#f2b866]/20 pb-3.5">
          <div>
            <div className="text-[10px] font-semibold tracking-[0.26em] text-[#f2b866] uppercase">
              Jaipurverse 4.0
            </div>
            <h2 className="mt-0.5 text-lg sm:text-xl font-bold tracking-[0.06em]">
              EXPLORATION PAUSED
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 rounded border border-[#f2b866]/40 bg-[#241c18] px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[#f2b866]">
              <Wallet className="h-3.5 w-3.5" />
              <span>₹{walletBalance.toLocaleString('en-IN')}</span>
            </div>
            <span className="hidden sm:inline-block rounded border border-[#f2b866]/35 bg-[#241c18] px-2 py-1 font-mono text-[11px] text-[#f2b866]">
              ESC / P
            </span>
          </div>
        </div>

        {/* Resume Primary Action */}
        <button
          type="button"
          onClick={onResume}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-[#f7cf8e] bg-[#d96b43] hover:bg-[#e57a52] px-4 py-2.5 text-xs font-bold tracking-[0.18em] text-[#fffaf2] cursor-pointer"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>RESUME GAME</span>
        </button>

        {/* Sub-Tabs: Settings vs Explorer Bag & Receipts */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={`rounded border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === 'settings'
                ? 'border-[#f2b866] bg-[#2a1f1a] text-[#f2b866]'
                : 'border-white/15 bg-[#1b1613] text-[#faf6f0]/75'
            }`}
          >
            World &amp; Controls
          </button>
          <button
            type="button"
            onClick={() => setTab('bag')}
            className={`flex items-center justify-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === 'bag'
                ? 'border-[#f2b866] bg-[#2a1f1a] text-[#f2b866]'
                : 'border-white/15 bg-[#1b1613] text-[#faf6f0]/75'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Explorer Bag ({inventory.reduce((s, e) => s + e.quantity, 0)})</span>
          </button>
        </div>

        <div className="mt-4 overflow-y-auto pr-1 flex-1">
          {tab === 'settings' ? (
            <div>
              {/* Atmosphere Switcher */}
              <div>
                <div className="text-[10px] font-semibold tracking-[0.18em] text-[#f2b866]/85 uppercase">
                  Jaipur Atmosphere
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'daylight', label: 'Daylight', Icon: Sun },
                      { id: 'sunset', label: 'Sunset', Icon: Sunset },
                      { id: 'twilight', label: 'Twilight', Icon: Moon },
                    ] as const
                  ).map(({ id, label, Icon }) => {
                    const active = timeOfDay === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onChangeTimeOfDay(id)}
                        className={`flex items-center justify-center gap-1.5 rounded border px-2.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                          active
                            ? 'border-[#f2b866] bg-[#d96b43] text-[#fffaf2]'
                            : 'border-white/15 bg-[#201916] text-[#faf6f0]/80 hover:border-[#f2b866]/50'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Camera Mode Switcher */}
              <div className="mt-4">
                <div className="text-[10px] font-semibold tracking-[0.18em] text-[#f2b866]/85 uppercase">
                  Camera View (C)
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'chase', label: 'Chase' },
                      { id: 'wide', label: 'Wide' },
                      { id: 'firstperson', label: '1st Person' },
                    ] as const
                  ).map(({ id, label }) => {
                    const active = cameraPreset === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectCamera(id)}
                        className={`flex items-center justify-center gap-1.5 rounded border px-2.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                          active
                            ? 'border-[#38bdf8] bg-[#0c4a6e] text-[#e0f2fe]'
                            : 'border-white/15 bg-[#201916] text-[#faf6f0]/80 hover:border-[#38bdf8]/50'
                        }`}
                      >
                        <Camera className="h-3.5 w-3.5" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Graphics Fidelity Preset */}
              <div className="mt-4">
                <div className="text-[10px] font-semibold tracking-[0.18em] text-[#f2b866]/85 uppercase">
                  Graphics Fidelity (Real-Life Shadows &amp; Peaks)
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'balanced', label: 'Balanced' },
                      { id: 'high', label: 'High' },
                      { id: 'max', label: 'Max Ultra' },
                    ] as const
                  ).map(({ id, label }) => {
                    const active = graphicsQuality === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onChangeGraphicsQuality(id)}
                        className={`flex items-center justify-center gap-1.5 rounded border px-2.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                          active
                            ? 'border-[#38bdf8] bg-[#0c4a6e] text-[#e0f2fe]'
                            : 'border-white/15 bg-[#201916] text-[#faf6f0]/80 hover:border-[#38bdf8]/50'
                        }`}
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Audio Toggle */}
              <div className="mt-4 flex items-center justify-between rounded border border-white/10 bg-[#201916] px-3.5 py-2.5">
                <span className="text-xs font-medium text-[#faf6f0]/90">
                  City &amp; Engine Audio (U)
                </span>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className="flex items-center gap-1.5 rounded border border-[#f2b866]/35 bg-[#15110f] px-3 py-1 text-xs font-semibold text-[#f2b866] hover:bg-[#271f1b] cursor-pointer"
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5 text-[#e07a5f]" />
                      <span>Muted</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-[#f2b866]" />
                      <span>Active</span>
                    </>
                  )}
                </button>
              </div>

              {/* Controls Reference */}
              <div className="mt-4 rounded border border-[#f2b866]/20 bg-[#1c1613] p-3 text-[11px] space-y-1.5">
                <div className="text-[10px] font-semibold tracking-[0.16em] text-[#f2b866] uppercase mb-1">
                  Controls Reference
                </div>
                <div className="flex justify-between">
                  <span className="text-[#faf6f0]/75">Walk / Drive / Reverse</span>
                  <span className="font-mono text-[#faf6f0]">W A S D / Arrows</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#f2b866]">Sprint / Handbrake</span>
                  <span className="font-mono text-[#faf6f0]">Shift / Space</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#faf6f0]/75">Enter Vehicle / Walk-In Shop / Interact</span>
                  <span className="font-mono text-[#faf6f0]">E</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#faf6f0]/75">Horn / Headlights / Maand Radio</span>
                  <span className="font-mono text-[#faf6f0]">H / L / R</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#faf6f0]/75">Camera / Gallery / Controls</span>
                  <span className="font-mono text-[#faf6f0]">C / G / ?</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#faf6f0]/75">Free-Look Mouse Lock</span>
                  <span className="font-mono text-[#faf6f0]">Drag or Tab</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {unlockedOrnaments.length > 0 && (
                <div className="rounded border border-[#f2b866]/35 bg-[#241a13] p-3 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-[#f2b866] uppercase tracking-wider text-[10px]">
                    <Sparkles className="h-3.5 w-3.5" /> Active Vehicle Dashboard Ornaments
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {unlockedOrnaments.map((orn) => (
                      <span
                        key={orn}
                        className="rounded border border-[#f2b866]/45 bg-[#141110] px-2 py-0.5 text-[10px] font-medium text-[#faf6f0]"
                      >
                        {orn.replace('_', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Inventory Items */}
              <div>
                <div className="text-[10px] font-semibold tracking-[0.18em] text-[#f2b866]/85 uppercase mb-2">
                  Purchased Items &amp; Souvenirs
                </div>
                {inventory.length === 0 ? (
                  <div className="rounded border border-white/10 bg-[#1c1613] p-4 text-center text-xs text-[#faf6f0]/65">
                    Walk inside any Jaipur cafe or Pink City bazaar shop and press E at the counter to shop with UPI or Card.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {inventory.map(({ item, quantity }) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded border border-white/12 bg-[#1c1613] px-3 py-2 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-[#faf6f0]">
                            {quantity}× {item.name}
                          </div>
                          <div className="text-[10px] text-[#f2b866]/80">{item.hindiSubtitle}</div>
                        </div>
                        {item.consumable ? (
                          <button
                            type="button"
                            onClick={() => onConsumeItem(item.id)}
                            className="flex items-center gap-1 rounded border border-[#38bdf8]/45 bg-[#0c4a6e] px-2.5 py-1 text-[10px] font-semibold text-[#e0f2fe] hover:bg-[#075985] cursor-pointer"
                          >
                            <Zap className="h-3 w-3 text-[#38bdf8]" />
                            <span>Consume (+Boost)</span>
                          </button>
                        ) : (
                          <span className="text-[10px] text-emerald-300">Owned</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment Receipts */}
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#f2b866]/85 uppercase mb-2">
                  <ReceiptText className="h-3.5 w-3.5" /> Digital UPI &amp; Card Receipts (
                  {receipts.length})
                </div>
                {receipts.length === 0 ? (
                  <div className="rounded border border-white/10 bg-[#1c1613] p-3 text-center text-xs text-[#faf6f0]/60">
                    No transactions recorded yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {receipts.map((rec) => (
                      <div
                        key={rec.receiptId}
                        className="rounded border border-[#f2b866]/20 bg-[#1a1512] p-2.5 text-[11px]"
                      >
                        <div className="flex justify-between font-semibold text-[#faf6f0]">
                          <span>{rec.storeName}</span>
                          <span className="font-mono tabular-nums text-[#f2b866]">
                            ₹{rec.totalInr.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="mt-0.5 flex justify-between text-[10px] text-[#faf6f0]/65">
                          <span>
                            {rec.paymentMethod} · {rec.paymentDetail}
                          </span>
                          <span className="font-mono">{rec.receiptId}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
