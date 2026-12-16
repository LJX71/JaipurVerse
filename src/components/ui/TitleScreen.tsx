import { useEffect } from 'react';
import { Compass } from 'lucide-react';

interface TitleScreenProps {
  onStart: () => void;
  isTouchDevice?: boolean;
}

export function TitleScreen({ onStart, isTouchDevice = false }: TitleScreenProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart]);

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between pointer-events-none">
      {/* Subtle top-and-bottom atmospheric vignette keeping Jal Mahal clear in the center */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b1320]/70 via-transparent to-[#0b1320]/85 pointer-events-none" />

      {/* Top Brand Lockup */}
      <header className="relative z-10 flex items-center justify-between px-4 pt-4 sm:px-10 sm:pt-8">
        <div className="flex items-center gap-3">
          <svg
            width="38"
            height="38"
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M20 4L22.5 8.5C27 10 30 13.5 30 18H10C10 13.5 13 10 17.5 8.5L20 4Z"
              fill="#F2B866"
            />
            <rect x="8" y="18" width="24" height="3" rx="1" fill="#E07A5F" />
            <path
              d="M12 21V31M20 21V31M28 21V31M9 31H31"
              stroke="#FAF6F0"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M6 35C11 33.5 15 36.5 20 35C25 33.5 29 36.5 34 35"
              stroke="#5CB8E4"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <div className="text-xs font-semibold tracking-[0.28em] text-[#f2b866]">
              JAIPURVERSE 4.0
            </div>
            <div className="text-[11px] tracking-[0.14em] text-[#faf6f0]/80 uppercase">
              Amer Fort · Jal Mahal · Pink City · JLN Marg
            </div>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 rounded-md border border-[#f2b866]/30 bg-[#141110]/85 px-3 py-1.5 text-xs tracking-wider text-[#faf6f0]/90">
          <Compass className="h-3.5 w-3.5 text-[#f2b866]" />
          <span>26.9530° N, 75.8461° E</span>
        </div>
      </header>

      {/* Bottom-Centered Hero Title & CTA leaving center 3D Jal Mahal & Amer Fort unobstructed */}
      <main className="relative z-10 flex flex-col items-center text-center px-4 pb-6 sm:px-6 sm:pb-12">
        <p className="mb-2 text-[10px] sm:text-xs font-medium tracking-[0.2em] sm:tracking-[0.3em] text-[#f2b866] uppercase">
          Jal Mahal · Maota Lake · Amer Fort · Hawa Mahal · Patrika Gate · GT &amp; WTP
        </p>
        <h1 className="text-3xl sm:text-6xl font-bold tracking-[0.06em] text-[#faf6f0] drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)]">
          EXPLORE JAIPUR
        </h1>
        <p className="mt-2.5 sm:mt-3 max-w-2xl text-xs sm:text-base text-[#faf6f0]/90 font-normal tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]">
          Cruise past Jal Mahal and Maota Lake to climb the Aravallis up to Amer Fort, and step inside Pink City cafes &amp; heritage shops with UPI/Card checkout.
        </p>

        <button
          type="button"
          onClick={onStart}
          className="pointer-events-auto mt-5 sm:mt-6 inline-flex items-center gap-3 rounded-md border border-[#f7cf8e] bg-[#d96b43] hover:bg-[#e57a52] active:scale-[0.99] px-7 py-3 sm:px-8 sm:py-3.5 text-sm font-bold tracking-[0.18em] text-[#fffaf2] shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-colors cursor-pointer touch-manipulation"
        >
          <span>START EXPLORATION</span>
        </button>

        <p className="mt-4 sm:mt-5 text-[10px] sm:text-[11px] tracking-[0.1em] sm:tracking-[0.12em] text-[#faf6f0]/75 uppercase">
          {isTouchDevice
            ? 'Thumbstick Move & Drive · Swipe to Look · Pinch to Zoom · Tap Map to Pin Route'
            : 'WASD Move/Drive · M Interactive Map · E Enter/Shop · H Horn · L Lights · C Camera · P Pause'}
        </p>
      </main>
    </div>
  );
}
