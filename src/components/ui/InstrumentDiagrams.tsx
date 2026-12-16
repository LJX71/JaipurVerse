import type { MonumentExploreId } from '../../types/game';

interface InstrumentDiagramsProps {
  id: MonumentExploreId;
  solarElevationDeg: number;
  solarAzimuthDeg: number;
}

export function InstrumentDiagrams({
  id,
  solarElevationDeg,
  solarAzimuthDeg,
}: InstrumentDiagramsProps) {
  // Normalized sun ray direction for dynamic solar shadow SVG line
  const sunRad = ((90 - Math.min(78, Math.max(12, solarElevationDeg))) * Math.PI) / 180;
  const rayX = 240 - Math.sin(sunRad) * 90;
  const rayY = 18 + Math.cos(sunRad) * 18;
  const shadowSweep = ((solarAzimuthDeg - 90) / 180) * 60;

  if (id === 'jm_samrat' || id === 'jm_laghu_samrat') {
    const isLarge = id === 'jm_samrat';
    return (
      <svg viewBox="0 0 300 140" className="w-full h-36 rounded border border-[#f2b866]/25 bg-[#1b1512]">
        {/* Ground baseline */}
        <line x1="20" y1="118" x2="280" y2="118" stroke="#8b7355" strokeWidth="1.5" />
        {/* Curved Equatorial Quadrant Arc */}
        <path
          d="M 55 82 Q 150 132 245 82"
          fill="none"
          stroke="#f5efe6"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 55 82 Q 150 132 245 82"
          fill="none"
          stroke="#b95950"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
        {/* Triangular Gnomon (26.9 deg pitch) */}
        <polygon
          points={isLarge ? '95,118 205,118 205,34' : '110,118 190,118 190,54'}
          fill="#dfc07c"
          stroke="#f7e3a8"
          strokeWidth="1.5"
        />
        {/* Apex Chhatri */}
        {isLarge && <circle cx="203" cy="29" r="4" fill="#f5efe6" />}
        {/* Dynamic Sun & Shadow Ray */}
        <circle cx={rayX} cy={rayY} r="7" fill="#fbbf24" />
        <line
          x1={rayX}
          y1={rayY}
          x2={150 + shadowSweep * 0.45}
          y2="108"
          stroke="#fbbf24"
          strokeWidth="1.3"
          strokeDasharray="4 3"
        />
        {/* Latitude callout */}
        <text x="108" y="112" fill="#231a15" fontSize="8.5" fontWeight="700">
          26.9° N
        </text>
        <text x="14" y="16" fill="#f2b866" fontSize="8.5" fontWeight="700">
          EQUINOCTIAL GNOMON → POLARIS
        </text>
        <text x="208" y="133" fill="#e5d5be" fontSize="8">
          Curved Marble Time Quadrants
        </text>
      </svg>
    );
  }

  if (id === 'jm_jai_prakash') {
    return (
      <svg viewBox="0 0 300 140" className="w-full h-36 rounded border border-[#f2b866]/25 bg-[#1b1512]">
        <rect x="28" y="42" width="244" height="72" rx="4" fill="#8f392f" stroke="#d48c78" strokeWidth="1.2" />
        {/* Twin Concave Marble Hemispheres */}
        {[95, 205].map((cx, idx) => (
          <g key={idx}>
            <path d={`M ${cx - 38} 44 A 38 38 0 0 0 ${cx + 38} 44 Z`} fill="#efe8da" stroke="#7c2d12" strokeWidth="1.2" />
            <line x1={cx - 38} y1="44" x2={cx + 38} y2="44" stroke="#4e3b28" strokeWidth="1.2" />
            <line x1={cx} y1="44" x2={cx} y2="82" stroke="#b95950" strokeWidth="1" strokeDasharray="2 2" />
            <circle cx={cx} cy="44" r="4" fill="none" stroke="#eab308" strokeWidth="1.6" />
          </g>
        ))}
        {/* Sun ray projecting shadow ring onto marble bowl */}
        <circle cx={rayX} cy={18} r="6.5" fill="#fbbf24" />
        <line x1={rayX} y1="18" x2="95" y2="44" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="3 3" />
        <line x1="95" y1="44" x2={82 + shadowSweep * 0.2} y2="73" stroke="#ef4444" strokeWidth="1.4" />
        <circle cx={82 + shadowSweep * 0.2} cy="73" r="3" fill="#ef4444" />
        <text x="16" y="18" fill="#f2b866" fontSize="8.5" fontWeight="700">
          INVERTED CELESTIAL HEMISPHERE BOWLS
        </text>
        <text x="150" y="130" textAnchor="middle" fill="#e5d5be" fontSize="8">
          Crosshair Ring Shadow Maps Sun’s Exact Zodiac &amp; Declination
        </text>
      </svg>
    );
  }

  if (id === 'jm_ram') {
    return (
      <svg viewBox="0 0 300 140" className="w-full h-36 rounded border border-[#f2b866]/25 bg-[#1b1512]">
        {/* Twin 12-Sector Cylinders Plan + Elevation */}
        <circle cx="88" cy="76" r="42" fill="#2c211b" stroke="#dfc07c" strokeWidth="4" strokeDasharray="14 6" />
        <circle cx="88" cy="76" r="6" fill="#dfc07c" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={88 + Math.cos(a) * 6}
              y1={76 + Math.sin(a) * 6}
              x2={88 + Math.cos(a) * 40}
              y2={76 + Math.sin(a) * 40}
              stroke="#f5efe6"
              strokeWidth="1.4"
            />
          );
        })}
        {/* Shadow ray inside cylinder */}
        <line
          x1="88"
          y1="76"
          x2={88 + Math.cos((solarAzimuthDeg * Math.PI) / 180) * 32}
          y2={76 + Math.sin((solarAzimuthDeg * Math.PI) / 180) * 32}
          stroke="#fbbf24"
          strokeWidth="2.4"
        />
        {/* Side Cross-Section */}
        <rect x="168" y="48" width="96" height="60" fill="none" stroke="#dfc07c" strokeWidth="3" />
        <line x1="216" y1="48" x2="216" y2="108" stroke="#dfc07c" strokeWidth="4" />
        <circle cx="268" cy="24" r="6" fill="#fbbf24" />
        <line x1="268" y1="24" x2="216" y2="48" stroke="#fbbf24" strokeWidth="1.2" strokeDasharray="3 2" />
        <line x1="216" y1="48" x2="178" y2="82" stroke="#ef4444" strokeWidth="1.4" />
        <text x="16" y="18" fill="#f2b866" fontSize="8.5" fontWeight="700">
          COMPLEMENTARY 12-SECTOR CYLINDERS (ALTITUDE &amp; AZIMUTH)
        </text>
      </svg>
    );
  }

  if (id === 'jm_digamsa' || id === 'jm_chakra' || id === 'jm_yantra_raj') {
    return (
      <svg viewBox="0 0 300 140" className="w-full h-36 rounded border border-[#f2b866]/25 bg-[#1b1512]">
        <circle cx="150" cy="74" r="48" fill="none" stroke="#dfc07c" strokeWidth="6" strokeDasharray="62 14" />
        <circle cx="150" cy="74" r="30" fill="none" stroke="#b95950" strokeWidth="5" strokeDasharray="38 10" />
        <circle cx="150" cy="74" r="7" fill="#f5efe6" />
        <line x1="150" y1="18" x2="150" y2="130" stroke="#94a3b8" strokeWidth="0.9" strokeDasharray="3 3" />
        <line x1="94" y1="74" x2="206" y2="74" stroke="#94a3b8" strokeWidth="0.9" strokeDasharray="3 3" />
        <text x="150" y="16" textAnchor="middle" fill="#38bdf8" fontSize="8.5" fontWeight="700">N (0°)</text>
        <text x="218" y="77" fill="#f2b866" fontSize="8.5" fontWeight="700">E (90°)</text>
        <text x="150" y="137" textAnchor="middle" fill="#e5d5be" fontSize="8">
          Precision Horizon Azimuth &amp; Declination Ring Geometry
        </text>
      </svg>
    );
  }

  if (id === 'jm_narivalaya' || id === 'jm_dhruva' || id === 'jm_rashivalaya') {
    return (
      <svg viewBox="0 0 300 140" className="w-full h-36 rounded border border-[#f2b866]/25 bg-[#1b1512]">
        {/* Circular Equatorial Dial */}
        <circle cx="95" cy="72" r="42" fill="#a83c30" stroke="#efe2c8" strokeWidth="5" />
        <circle cx="95" cy="72" r="10" fill="#f3ebd8" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={95 + Math.cos(a) * 16}
              y1={72 + Math.sin(a) * 16}
              x2={95 + Math.cos(a) * 38}
              y2={72 + Math.sin(a) * 38}
              stroke="#fff4dc"
              strokeWidth="1.5"
            />
          );
        })}
        {/* Equinox / Ecliptic Tilt Explanation */}
        <line x1="172" y1="95" x2="266" y2="52" stroke="#38bdf8" strokeWidth="2.5" />
        <line x1="172" y1="95" x2="266" y2="95" stroke="#8b7355" strokeWidth="1.5" />
        <circle cx="218" cy="40" r="6" fill="#fbbf24" />
        <text x="16" y="18" fill="#f2b866" fontSize="8.5" fontWeight="700">
          EQUATORIAL &amp; ECLIPTIC COORDINATE ALIGNMENT
        </text>
        <text x="172" y="114" fill="#e5d5be" fontSize="8">
          Tilted 63.1° (90° − 26.9° Latitude)
        </text>
      </svg>
    );
  }

  // City Palace Architectural Elevation SVG
  return (
    <svg viewBox="0 0 300 140" className="w-full h-36 rounded border border-[#f2b866]/25 bg-[#1b1512]">
      <line x1="16" y1="122" x2="284" y2="122" stroke="#c8834b" strokeWidth="2" />
      {/* 7-Storey Chandra Mahal / Mubarak Mahal Stepped Silhouette */}
      <rect x="44" y="92" width="212" height="30" fill="#f5e7c2" stroke="#ad463c" strokeWidth="1.4" />
      <rect x="64" y="68" width="172" height="24" fill="#b95950" stroke="#fbf4e3" strokeWidth="1.2" />
      <rect x="86" y="48" width="128" height="20" fill="#f5e7c2" stroke="#ad463c" strokeWidth="1.2" />
      <rect x="114" y="31" width="72" height="17" fill="#fbf4e3" stroke="#1e3a78" strokeWidth="1.2" />
      {/* Mukut Mandir Crown + Pachranga Flag */}
      <path d="M 134 31 Q 150 15 166 31 Z" fill="#f5e7c2" stroke="#eab308" strokeWidth="1.2" />
      <line x1="150" y1="20" x2="150" y2="7" stroke="#eab308" strokeWidth="1.8" />
      <polygon points="150,7 166,11 150,15" fill="#f59e0b" />
      {/* Central Bangla / Peacock Arch Accent */}
      <path d="M 135 122 L 135 100 Q 150 86 165 100 L 165 122 Z" fill="#0d9488" stroke="#eab308" strokeWidth="1.4" />
      <text x="16" y="18" fill="#f2b866" fontSize="8.5" fontWeight="700">
        RAJPUT-MUGHAL PALACE ELEVATION &amp; ARCHES
      </text>
    </svg>
  );
}
