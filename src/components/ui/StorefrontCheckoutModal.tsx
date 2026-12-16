import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  QrCode,
  ReceiptText,
  ShoppingBag,
  Sparkles,
  Store,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import type { CartItem, ReceiptRecord, ShopId } from '../../types/game';
import { CATALOG_ITEMS, STORES } from '../../world/catalog';
import { INTERIOR_ZONES } from '../../world/colliders';
import { getCatalogItemPhoto } from '../../world/itemArt';

interface StorefrontCheckoutModalProps {
  shopId: ShopId;
  walletBalance: number;
  onCompletePurchase: (
    storeId: ShopId,
    cart: CartItem[],
    method: 'UPI' | 'CARD',
    paymentDetail: string,
  ) => ReceiptRecord;
  onConsumeItem: (itemId: string) => void;
  onClose: () => void;
}

type CheckoutStage = 'browse' | 'payment' | 'processing' | 'receipt';
type PaymentTab = 'UPI' | 'CARD';
type UpiApp = 'GPay' | 'PhonePe' | 'Paytm' | 'BHIM';

/**
 * Deterministic crisp SVG QR matrix so UPI Scan & Pay looks authentic with zero external assets.
 */
function ProceduralUpiQrSvg({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const size = 21;
    const out: Array<{ x: number; y: number }> = [];
    const isFinder = (r: number, c: number) =>
      (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          if (border || inner) {
            out.push({ x: c0 + c, y: r0 + r });
          }
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinder(r, c)) continue;
        if (r === 6 || c === 6) {
          if ((r + c) % 2 === 0) out.push({ x: c, y: r });
          continue;
        }
        const v = Math.abs(Math.sin(r * 31.7 + c * 17.3 + (hash & 0xffff)));
        if (v > 0.48) {
          out.push({ x: c, y: r });
        }
      }
    }
    return out;
  }, [seed]);

  return (
    <svg
      width="112"
      height="112"
      viewBox="0 0 21 21"
      className="rounded border-4 border-white bg-white shrink-0"
      aria-label="UPI Merchant QR Code"
    >
      {cells.map((cell, idx) => (
        <rect key={idx} x={cell.x} y={cell.y} width="0.92" height="0.92" fill="#141110" />
      ))}
    </svg>
  );
}

export function StorefrontCheckoutModal({
  shopId,
  walletBalance,
  onCompletePurchase,
  onConsumeItem,
  onClose,
}: StorefrontCheckoutModalProps) {
  const store = STORES[shopId];
  const storeItems = store.itemIds.map((id) => CATALOG_ITEMS[id]).filter(Boolean);
  const isDineInVenue = Boolean(INTERIOR_ZONES.find((z) => z.id === shopId)?.tableX !== undefined);

  const [stage, setStage] = useState<CheckoutStage>('browse');
  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const first = storeItems[0];
    return first ? { [first.id]: 1 } : {};
  });
  const [paymentTab, setPaymentTab] = useState<PaymentTab>('UPI');
  const [upiApp, setUpiApp] = useState<UpiApp>('GPay');
  const [upiId, setUpiId] = useState('explorer@okaxis');
  const [upiPin, setUpiPin] = useState('2026');
  const [cardHolder, setCardHolder] = useState('ARJUN RATHORE');
  const [cardNumber, setCardNumber] = useState('4532 8910 3421 7584');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('742');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ReceiptRecord | null>(null);

  const cart: CartItem[] = storeItems
    .filter((item) => (quantities[item.id] ?? 0) > 0)
    .map((item) => ({ item, quantity: quantities[item.id] ?? 0 }));

  const totalCount = cart.reduce((acc, c) => acc + c.quantity, 0);
  const totalInr = cart.reduce((acc, c) => acc + c.item.priceInr * c.quantity, 0);
  const canAfford = totalInr > 0 && totalInr <= walletBalance;

  const adjustQty = (itemId: string, delta: number) => {
    setErrorMsg(null);
    setQuantities((prev) => {
      const next = Math.max(0, Math.min(10, (prev[itemId] ?? 0) + delta));
      return { ...prev, [itemId]: next };
    });
  };

  const executePayment = (method: PaymentTab, instantLabel?: string) => {
    setErrorMsg(null);
    if (!canAfford) {
      setErrorMsg('Insufficient Jaipur Explorer Wallet balance for this cart.');
      return;
    }

    if (method === 'UPI' && !instantLabel) {
      if (!upiId.includes('@') || upiId.trim().length < 5) {
        setErrorMsg('Enter a valid UPI ID (e.g., explorer@okaxis).');
        return;
      }
      if (upiPin.trim().length < 4) {
        setErrorMsg('Enter a 4-digit demo UPI PIN.');
        return;
      }
    }

    if (method === 'CARD') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12) {
        setErrorMsg('Enter a valid 16-digit card number.');
        return;
      }
      if (cardCvv.trim().length < 3) {
        setErrorMsg('Enter 3-digit CVV.');
        return;
      }
    }

    setStage('processing');

    const detail =
      method === 'UPI'
        ? instantLabel ?? `${upiApp} · ${upiId.trim()}`
        : `Card ·••• ${cardNumber.replace(/\D/g, '').slice(-4) || '7584'}`;

    window.setTimeout(() => {
      const generated = onCompletePurchase(shopId, cart, method, detail);
      setReceipt(generated);
      setStage('receipt');
    }, 650);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090d14]/84 p-2.5 sm:p-4 touch-manipulation">
      <div className="flex max-h-[92dvh] sm:max-h-[88vh] w-full max-w-2xl flex-col rounded-md border border-[#f2b866]/55 bg-[#141110] text-[#faf6f0] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#f2b866]/25 px-3.5 py-3 sm:px-5 sm:py-4">
          <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded border border-[#f2b866]/40 bg-[#241b17] text-[#f2b866]">
              <Store className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-[10px] sm:text-[11px] font-semibold tracking-[0.14em] text-[#f2b866]">
                {store.hindiName} · {store.district}
              </div>
              <h2 className="truncate text-sm sm:text-lg font-bold tracking-wide text-[#faf6f0]">
                {store.name}
              </h2>
              <p className="truncate text-[10px] sm:text-[11px] text-[#faf6f0]/70">{store.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 rounded border border-[#f2b866]/35 bg-[#1e1714] px-2 py-1 sm:px-2.5 sm:py-1.5 text-xs">
              <Wallet className="h-3.5 w-3.5 text-[#f2b866]" />
              <span className="font-mono font-bold tabular-nums text-[#faf6f0]">
                ₹{walletBalance.toLocaleString('en-IN')}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 sm:h-auto sm:w-auto items-center justify-center rounded border border-white/20 bg-[#231b18] p-1.5 text-[#faf6f0]/80 hover:text-[#f2b866] cursor-pointer"
              aria-label="Close Store"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-3.5 sm:p-5 flex-1">
          {stage === 'browse' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#f2b866]/85">
                <span>
                  {isDineInVenue
                    ? 'Freshly Brewed & Rajasthani Kitchen · Counter Pickup & Dine-In'
                    : 'Authentic Jaipur Craft Catalog'}
                </span>
                <span>Select Quantity to Add</span>
              </div>

              {storeItems.map((item) => {
                const qty = quantities[item.id] ?? 0;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-md border p-3.5 transition-colors ${
                      qty > 0
                        ? 'border-[#f2b866]/65 bg-[#211915]'
                        : 'border-white/12 bg-[#1a1512]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={getCatalogItemPhoto(item.id)}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 rounded border border-[#f2b866]/35 object-cover shrink-0 bg-[#231915]"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#faf6f0]">{item.name}</span>
                          <span className="text-[11px] text-[#f2b866]/85">{item.hindiSubtitle}</span>
                        </div>
                        <p className="text-xs text-[#faf6f0]/75 leading-relaxed">{item.description}</p>
                        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[10px]">
                          {item.consumable && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#0c4a6e]/80 border border-[#38bdf8]/40 px-1.5 py-0.5 font-semibold text-[#e0f2fe]">
                              <Zap className="h-2.5 w-2.5 text-[#38bdf8]" /> Sprint Boost Snack
                            </span>
                          )}
                          {item.ornamentId && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#3b2611] border border-[#f2b866]/45 px-1.5 py-0.5 font-semibold text-[#f2b866]">
                              <Sparkles className="h-2.5 w-2.5" /> Unlocks Vehicle Dash Ornament
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0">
                      <div className="font-mono text-sm font-bold tabular-nums text-[#f2b866]">
                        ₹{item.priceInr.toLocaleString('en-IN')}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => adjustQty(item.id, -1)}
                          disabled={qty === 0}
                          className="flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center rounded border border-white/20 bg-[#261f1b] text-[#faf6f0] disabled:opacity-35 hover:border-[#f2b866] cursor-pointer"
                          aria-label={`Remove one ${item.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-bold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustQty(item.id, 1)}
                          className="flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center rounded border border-[#f2b866]/55 bg-[#d96b43] text-[#fffaf2] hover:bg-[#e57a52] cursor-pointer"
                          aria-label={`Add one ${item.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {stage === 'payment' && (
            <div className="space-y-4">
              {/* Order Summary Strip */}
              <div className="flex items-center justify-between rounded border border-[#f2b866]/30 bg-[#1c1613] px-3.5 py-2.5 text-xs">
                <span className="text-[#faf6f0]/80">
                  Paying {store.name} ({totalCount} {totalCount === 1 ? 'item' : 'items'})
                </span>
                <span className="font-mono text-base font-bold tabular-nums text-[#f2b866]">
                  ₹{totalInr.toLocaleString('en-IN')}
                </span>
              </div>

              {/* Payment Tabs */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPaymentTab('UPI');
                    setErrorMsg(null);
                  }}
                  className={`flex items-center justify-center gap-2 rounded border px-3 py-2.5 text-xs font-bold tracking-wider uppercase cursor-pointer transition-colors ${
                    paymentTab === 'UPI'
                      ? 'border-[#f2b866] bg-[#d96b43] text-[#fffaf2]'
                      : 'border-white/15 bg-[#1e1815] text-[#faf6f0]/75 hover:border-[#f2b866]/50'
                  }`}
                >
                  <QrCode className="h-4 w-4" />
                  <span>UPI / QR Pay</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentTab('CARD');
                    setErrorMsg(null);
                  }}
                  className={`flex items-center justify-center gap-2 rounded border px-3 py-2.5 text-xs font-bold tracking-wider uppercase cursor-pointer transition-colors ${
                    paymentTab === 'CARD'
                      ? 'border-[#f2b866] bg-[#d96b43] text-[#fffaf2]'
                      : 'border-white/15 bg-[#1e1815] text-[#faf6f0]/75 hover:border-[#f2b866]/50'
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  <span>Credit / Debit Card</span>
                </button>
              </div>

              {paymentTab === 'UPI' ? (
                <div className="space-y-4 rounded border border-[#f2b866]/25 bg-[#1a1512] p-4">
                  {/* Scan & Pay QR Row */}
                  <div className="flex flex-col sm:flex-row items-center gap-4 border-b border-white/10 pb-4">
                    <ProceduralUpiQrSvg seed={`${shopId}-${totalInr}`} />
                    <div className="flex-1 text-center sm:text-left space-y-1.5">
                      <div className="text-xs font-bold text-[#f2b866] uppercase tracking-wider">
                        Scan Any UPI App · Instant Verify
                      </div>
                      <div className="text-[11px] font-mono text-[#faf6f0]/80">
                        VPA: jaipurverse.{shopId}@okaxis
                      </div>
                      <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 pt-1">
                        {(['GPay', 'PhonePe', 'Paytm', 'BHIM'] as const).map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() => setUpiApp(app)}
                            className={`rounded border px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                              upiApp === app
                                ? 'border-[#38bdf8] bg-[#0c4a6e] text-[#e0f2fe]'
                                : 'border-white/15 bg-[#241d19] text-[#faf6f0]/75'
                            }`}
                          >
                            {app}
                          </button>
                        ))}
                      </div>
                      <div className="pt-1.5">
                        <button
                          type="button"
                          onClick={() => executePayment('UPI', `${upiApp} Instant QR Scan`)}
                          disabled={!canAfford}
                          className="w-full sm:w-auto rounded border border-[#f7cf8e] bg-[#d96b43] hover:bg-[#e57a52] px-4 py-1.5 text-xs font-bold text-[#fffaf2] cursor-pointer disabled:opacity-40"
                        >
                          Instant Scan &amp; Pay ₹{totalInr.toLocaleString('en-IN')}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Manual UPI ID & PIN */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] uppercase tracking-wider text-[#f2b866]/80 mb-1">
                        Enter UPI ID
                      </label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full rounded border border-white/20 bg-[#120e0d] px-3 py-2 sm:py-1.5 text-base sm:text-xs font-mono text-[#faf6f0] focus:border-[#f2b866] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#f2b866]/80 mb-1">
                        4-Digit UPI PIN
                      </label>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={6}
                        value={upiPin}
                        onChange={(e) => setUpiPin(e.target.value)}
                        className="w-full rounded border border-white/20 bg-[#120e0d] px-3 py-2 sm:py-1.5 text-base sm:text-xs font-mono text-[#faf6f0] focus:border-[#f2b866] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 rounded border border-[#f2b866]/25 bg-[#1a1512] p-4">
                  {/* RuPay / Visa Card Preview */}
                  <div className="rounded-md border border-[#f2b866]/45 bg-[#231915] p-3.5 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[10px] tracking-[0.18em] text-[#f2b866] uppercase">
                      <span>Jaipur Heritage RuPay / Visa</span>
                      <span className="font-bold">PLATINUM</span>
                    </div>
                    <div className="mt-3 font-mono text-sm sm:text-base font-bold tracking-[0.18em] text-[#faf6f0]">
                      {cardNumber || '•••• •••• •••• ••••'}
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[11px] text-[#faf6f0]/80">
                      <span className="uppercase">{cardHolder || 'CARDHOLDER'}</span>
                      <span className="font-mono">EXP {cardExpiry}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#f2b866]/80 mb-1">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="w-full rounded border border-white/20 bg-[#120e0d] px-3 py-2 sm:py-1.5 text-base sm:text-xs text-[#faf6f0] focus:border-[#f2b866] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#f2b866]/80 mb-1">
                        Card Number
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={19}
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full rounded border border-white/20 bg-[#120e0d] px-3 py-2 sm:py-1.5 text-base sm:text-xs font-mono text-[#faf6f0] focus:border-[#f2b866] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#f2b866]/80 mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full rounded border border-white/20 bg-[#120e0d] px-3 py-2 sm:py-1.5 text-base sm:text-xs font-mono text-[#faf6f0] focus:border-[#f2b866] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-[#f2b866]/80 mb-1">
                        CVV
                      </label>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full rounded border border-white/20 bg-[#120e0d] px-3 py-2 sm:py-1.5 text-base sm:text-xs font-mono text-[#faf6f0] focus:border-[#f2b866] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="rounded border border-[#e07a5f] bg-[#361b17] px-3 py-2 text-xs text-[#ffd7cf]">
                  {errorMsg}
                </div>
              )}
            </div>
          )}

          {stage === 'processing' && (
            <div className="flex flex-col items-center justify-center py-14 text-center space-y-3">
              <div className="h-9 w-9 rounded-full border-2 border-[#f2b866] border-t-transparent animate-spin" />
              <div className="text-sm font-bold tracking-wider text-[#f2b866] uppercase">
                Verifying {paymentTab === 'UPI' ? 'UPI Transaction' : 'Card OTP'}...
              </div>
              <p className="text-xs text-[#faf6f0]/70">
                Connecting securely to Jaipurverse Merchant Settlement
              </p>
            </div>
          )}

          {stage === 'receipt' && receipt && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-md border border-emerald-500/45 bg-emerald-950/40 p-4">
                <CheckCircle2 className="h-7 w-7 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-emerald-300">
                    Payment Successful · ₹{receipt.totalInr.toLocaleString('en-IN')}
                  </div>
                  <div className="text-xs text-[#faf6f0]/80">
                    {receipt.paymentMethod} ({receipt.paymentDetail}) · {receipt.timestamp}
                  </div>
                </div>
              </div>

              <div className="rounded border border-[#f2b866]/30 bg-[#1a1512] p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="flex items-center gap-1.5 font-bold text-[#f2b866] uppercase tracking-wider">
                    <ReceiptText className="h-4 w-4" /> Digital Tax Receipt
                  </span>
                  <span className="font-mono text-[11px] text-[#faf6f0]/70">{receipt.receiptId}</span>
                </div>

                {(() => {
                  const isDineInShop = isDineInVenue;
                  const hasConsumable = receipt.items.some((l) =>
                    Boolean(CATALOG_ITEMS[l.itemId]?.consumable),
                  );
                  return (
                    <>
                      {receipt.items.map((line) => {
                        const catItem = CATALOG_ITEMS[line.itemId];
                        return (
                          <div
                            key={line.itemId}
                            className="flex items-center justify-between gap-2 py-1 border-b border-white/5"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={getCatalogItemPhoto(line.itemId)}
                                alt={line.name}
                                referrerPolicy="no-referrer"
                                className="h-9 w-9 rounded border border-[#f2b866]/30 object-cover shrink-0 bg-[#231915]"
                              />
                              <div className="min-w-0">
                                <span className="font-semibold text-[#faf6f0] block truncate">
                                  {line.quantity}× {line.name}
                                </span>
                                {catItem?.ornamentId && (
                                  <div className="text-[10px] text-[#f2b866]">
                                    Unlocked vehicle dashboard ornament!
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2.5 shrink-0">
                              {catItem?.consumable && !isDineInShop && (
                                <button
                                  type="button"
                                  onClick={() => onConsumeItem(line.itemId)}
                                  className="rounded border border-[#38bdf8]/50 bg-[#0c4a6e] px-2 py-0.5 text-[10px] font-semibold text-[#e0f2fe] hover:bg-[#075985] cursor-pointer"
                                >
                                  Consume Now (+Boost)
                                </button>
                              )}
                              <span className="font-mono font-bold tabular-nums text-[#faf6f0]">
                                ₹{line.totalInr.toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>
                        );
                      })}

                      {isDineInShop && hasConsumable && (
                        <div className="rounded border border-[#f2b866]/55 bg-[#2a1d12] px-3 py-2.5 text-[11px] leading-relaxed text-[#fde68a]">
                          <strong className="text-[#f2b866]">Order sent to counter!</strong> Close
                          this screen, pick up your tray at the Counter (E / Tap), then head to the
                          green-lit indoor Table to sit &amp; enjoy.
                        </div>
                      )}
                    </>
                  );
                })()}

                <div className="flex items-center justify-between pt-1.5 font-bold text-sm">
                  <span className="text-[#f2b866]">Total Paid</span>
                  <span className="font-mono tabular-nums text-[#faf6f0]">
                    ₹{receipt.totalInr.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 border-t border-[#f2b866]/25 bg-[#181311] px-3.5 py-3 sm:px-5 sm:py-3.5">
          {stage === 'browse' && (
            <>
              <div className="flex items-center gap-2 text-xs">
                <ShoppingBag className="h-4 w-4 text-[#f2b866]" />
                <span>
                  {totalCount} {totalCount === 1 ? 'item' : 'items'} ·{' '}
                  <strong className="font-mono tabular-nums text-[#f2b866]">
                    ₹{totalInr.toLocaleString('en-IN')}
                  </strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setStage('payment')}
                disabled={!canAfford}
                className="rounded border border-[#f7cf8e] bg-[#d96b43] hover:bg-[#e57a52] px-5 py-2 text-xs font-bold tracking-[0.14em] text-[#fffaf2] uppercase cursor-pointer disabled:opacity-40"
              >
                Proceed to Pay
              </button>
            </>
          )}

          {stage === 'payment' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setStage('browse');
                  setErrorMsg(null);
                }}
                className="rounded border border-white/20 bg-[#231b18] px-4 py-2 text-xs font-medium text-[#faf6f0] hover:text-[#f2b866] cursor-pointer"
              >
                Back to Menu
              </button>
              <button
                type="button"
                onClick={() => executePayment(paymentTab)}
                disabled={!canAfford}
                className="rounded border border-[#f7cf8e] bg-[#d96b43] hover:bg-[#e57a52] px-5 py-2 text-xs font-bold tracking-[0.12em] text-[#fffaf2] uppercase cursor-pointer disabled:opacity-40"
              >
                {paymentTab === 'UPI'
                  ? `Verify & Pay ₹${totalInr.toLocaleString('en-IN')}`
                  : `OTP Verify & Pay ₹${totalInr.toLocaleString('en-IN')}`}
              </button>
            </>
          )}

          {stage === 'receipt' && (
            <>
              <div className="text-[11px] text-[#faf6f0]/65">
                Saved to Explorer Bag &amp; Receipts (P)
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded border border-[#f7cf8e] bg-[#d96b43] hover:bg-[#e57a52] px-5 py-2 text-xs font-bold tracking-[0.14em] text-[#fffaf2] uppercase cursor-pointer"
              >
                Return to Jaipur
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
