function svgUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

const ITEM_ART: Record<string, string> = {
  statue_cold_coffee: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#231915"/>
      <circle cx="48" cy="52" r="34" fill="#3a261d"/>
      <polygon points="34,28 62,28 57,80 39,80" fill="#5c3621" stroke="#e5c8a6" stroke-width="2.2"/>
      <ellipse cx="48" cy="29" rx="14" ry="5" fill="#f7ebd9"/>
      <ellipse cx="48" cy="26" rx="9" ry="3.5" fill="#fffdf8"/>
      <line x1="56" y1="12" x2="49" y2="48" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round"/>
      <circle cx="43" cy="27" r="1.4" fill="#4a2612"/>
      <circle cx="51" cy="28" r="1.4" fill="#4a2612"/>
      <circle cx="47" cy="24" r="1.2" fill="#4a2612"/>
    </svg>
  `),
  kulhad_masala_chai: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#241812"/>
      <circle cx="48" cy="52" r="34" fill="#3f2416"/>
      <path d="M36 22 Q32 15 37 10" stroke="#fde68a" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.7"/>
      <path d="M48 20 Q44 13 49 8" stroke="#fde68a" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.7"/>
      <path d="M59 22 Q55 15 60 10" stroke="#fde68a" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.7"/>
      <polygon points="30,32 66,32 58,78 38,78" fill="#c06638" stroke="#e8a87c" stroke-width="2"/>
      <ellipse cx="48" cy="32" rx="18" ry="5.5" fill="#d99b52"/>
      <ellipse cx="48" cy="32" rx="13" ry="3.5" fill="#b86d28"/>
      <ellipse cx="48" cy="80" rx="22" ry="4.5" fill="#7c4428"/>
    </svg>
  `),
  butter_croissant: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#231915"/>
      <ellipse cx="48" cy="60" rx="34" ry="18" fill="#f5efe6"/>
      <ellipse cx="48" cy="59" rx="27" ry="13" fill="#e6dccf"/>
      <path d="M22 55 C26 35, 70 35, 74 55 C67 62, 58 60, 48 60 C38 60, 29 62, 22 55 Z" fill="#d97706" stroke="#92400e" stroke-width="2"/>
      <path d="M36 42 Q40 50 38 60 M48 39 Q50 50 48 60 M60 42 Q56 50 58 60" stroke="#f59e0b" stroke-width="2.5" fill="none"/>
    </svg>
  `),
  paneer_tikka_sandwich: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#231915"/>
      <rect x="16" y="56" width="64" height="16" rx="4" fill="#d9a05b" stroke="#854d0e" stroke-width="2"/>
      <path d="M18 55 Q30 49 48 55 Q66 49 78 55" stroke="#22c55e" stroke-width="4" fill="none"/>
      <rect x="22" y="42" width="16" height="11" rx="2" fill="#ea580c"/>
      <rect x="40" y="42" width="16" height="11" rx="2" fill="#dc2626"/>
      <rect x="58" y="42" width="16" height="11" rx="2" fill="#ea580c"/>
      <path d="M16 42 L48 22 L80 42 Z" fill="#f3c683" stroke="#92400e" stroke-width="2.2"/>
      <line x1="30" y1="36" x2="66" y2="36" stroke="#92400e" stroke-width="2" opacity="0.5"/>
    </svg>
  `),
  jaipuri_mojari: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#291714"/>
      <circle cx="48" cy="48" r="35" fill="#451a14"/>
      <path d="M18 58 Q16 42 30 38 Q48 44 64 46 Q78 44 82 32 Q84 52 72 62 Q45 68 18 58 Z" fill="#be123c" stroke="#facc15" stroke-width="2.5"/>
      <path d="M26 52 Q42 54 66 53" stroke="#fde047" stroke-width="2" stroke-dasharray="3 3" fill="none"/>
      <circle cx="52" cy="48" r="3" fill="#facc15"/>
      <circle cx="62" cy="49" r="2.5" fill="#facc15"/>
    </svg>
  `),
  cobalt_blue_pottery: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#13212e"/>
      <circle cx="48" cy="50" r="35" fill="#1b344b"/>
      <path d="M38 18 L58 18 L54 30 C67 36, 70 58, 56 76 L40 76 C26 58, 29 36, 42 30 Z" fill="#0369a1" stroke="#e0f2fe" stroke-width="2"/>
      <circle cx="48" cy="50" r="9" fill="#38bdf8" stroke="#f8fafc" stroke-width="1.8"/>
      <circle cx="48" cy="50" r="3.5" fill="#facc15"/>
      <ellipse cx="48" cy="18" rx="11" ry="3" fill="#0284c7" stroke="#e0f2fe" stroke-width="1.5"/>
    </svg>
  `),
  bandhej_silk_dupatta: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#2a151b"/>
      <path d="M20 20 Q48 12 76 22 L70 76 Q48 84 26 74 Z" fill="#be123c" stroke="#facc15" stroke-width="3"/>
      <path d="M24 22 L72 24 L67 74 L29 72 Z" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5 3"/>
      <circle cx="38" cy="38" r="3.2" fill="#fef08a"/>
      <circle cx="56" cy="36" r="3.2" fill="#fef08a"/>
      <circle cx="48" cy="49" r="3.8" fill="#fef08a"/>
      <circle cx="37" cy="60" r="3.2" fill="#fef08a"/>
      <circle cx="58" cy="59" r="3.2" fill="#fef08a"/>
    </svg>
  `),
  lac_bangles_set: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#28161a"/>
      <circle cx="42" cy="52" r="22" fill="none" stroke="#dc2626" stroke-width="8"/>
      <circle cx="54" cy="46" r="22" fill="none" stroke="#f59e0b" stroke-width="7"/>
      <circle cx="48" cy="50" r="22" fill="none" stroke="#10b981" stroke-width="5"/>
      <circle cx="34" cy="35" r="2.3" fill="#fffbeb"/>
      <circle cx="59" cy="27" r="2.3" fill="#fffbeb"/>
      <circle cx="69" cy="48" r="2.3" fill="#fffbeb"/>
      <circle cx="48" cy="72" r="2.3" fill="#fffbeb"/>
    </svg>
  `),
  kesari_ghewar_box: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#261912"/>
      <rect x="16" y="22" width="64" height="54" rx="7" fill="#7c2d12" stroke="#facc15" stroke-width="2.5"/>
      <circle cx="48" cy="49" r="21" fill="#f59e0b" stroke="#fde047" stroke-width="2"/>
      <circle cx="48" cy="49" r="6" fill="#7c2d12"/>
      <circle cx="40" cy="40" r="2.2" fill="#16a34a"/>
      <circle cx="57" cy="42" r="2.2" fill="#16a34a"/>
      <circle cx="43" cy="59" r="2.2" fill="#16a34a"/>
      <circle cx="55" cy="57" r="2" fill="#fef3c7"/>
    </svg>
  `),
  kulhad_lassi: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#221914"/>
      <circle cx="48" cy="50" r="34" fill="#3a271d"/>
      <polygon points="31,30 65,30 58,80 38,80" fill="#c26a3b" stroke="#e7ad85" stroke-width="2"/>
      <path d="M32 30 Q48 16 64 30 Z" fill="#fffbeb"/>
      <ellipse cx="48" cy="30" rx="17" ry="4.5" fill="#fef9c3"/>
      <circle cx="43" cy="24" r="2" fill="#16a34a"/>
      <circle cx="52" cy="23" r="1.8" fill="#f59e0b"/>
      <circle cx="48" cy="26" r="1.6" fill="#ea580c"/>
    </svg>
  `),
  pyaaz_kachori: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#251811"/>
      <ellipse cx="48" cy="60" rx="34" ry="18" fill="#1e3a2f"/>
      <ellipse cx="48" cy="57" rx="28" ry="13" fill="#2e5939"/>
      <ellipse cx="48" cy="49" rx="21" ry="15" fill="#d97706" stroke="#92400e" stroke-width="2.2"/>
      <ellipse cx="45" cy="44" rx="10" ry="6" fill="#f59e0b" opacity="0.7"/>
      <circle cx="28" cy="56" r="6" fill="#16a34a"/>
      <circle cx="68" cy="56" r="6" fill="#991b1b"/>
    </svg>
  `),
  mawa_kachori: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#281812"/>
      <ellipse cx="48" cy="56" rx="32" ry="18" fill="#fef3c7"/>
      <ellipse cx="48" cy="48" rx="23" ry="16" fill="#b45309" stroke="#fde047" stroke-width="2.2"/>
      <circle cx="42" cy="44" r="2.2" fill="#dc2626"/>
      <circle cx="53" cy="42" r="2.2" fill="#16a34a"/>
      <circle cx="48" cy="51" r="2.2" fill="#fef9c3"/>
      <path d="M36 39 Q48 34 60 39" stroke="#fde047" stroke-width="2.5" fill="none"/>
    </svg>
  `),
  rose_falooda: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#28141c"/>
      <polygon points="34,28 62,28 55,76 41,76" fill="#fbcfe8" stroke="#f9a8d4" stroke-width="2"/>
      <ellipse cx="48" cy="28" rx="14" ry="5" fill="#fff1f2"/>
      <circle cx="48" cy="24" r="9" fill="#fef3c7"/>
      <path d="M40 22 Q48 16 56 22" stroke="#e11d48" stroke-width="3" fill="none"/>
      <ellipse cx="48" cy="79" rx="14" ry="3.5" fill="#f9a8d4"/>
      <line x1="55" y1="12" x2="48" y2="54" stroke="#f43f5e" stroke-width="2.5"/>
    </svg>
  `),
  jaipur_thali: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#241912"/>
      <circle cx="48" cy="48" r="36" fill="#d97706" stroke="#fde68a" stroke-width="3"/>
      <circle cx="48" cy="48" r="30" fill="#f59e0b"/>
      <circle cx="34" cy="36" r="10" fill="#92400e" stroke="#fef3c7" stroke-width="1.5"/>
      <circle cx="62" cy="36" r="10" fill="#dc2626" stroke="#fef3c7" stroke-width="1.5"/>
      <circle cx="36" cy="60" r="10" fill="#d97706" stroke="#78350f" stroke-width="2"/>
      <circle cx="60" cy="60" r="10" fill="#fde047" stroke="#b45309" stroke-width="1.5"/>
      <circle cx="48" cy="49" r="7" fill="#fef3c7"/>
    </svg>
  `),
  brass_diya_set: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#211811"/>
      <path d="M48 18 Q56 28 48 38 Q40 28 48 18 Z" fill="#f59e0b"/>
      <path d="M48 24 Q52 30 48 36 Q44 30 48 24 Z" fill="#fef08a"/>
      <path d="M22 48 Q48 42 74 48 Q68 68 48 70 Q28 68 22 48 Z" fill="#ca8a04" stroke="#fde047" stroke-width="2"/>
      <ellipse cx="48" cy="76" rx="18" ry="4.5" fill="#854d0e"/>
    </svg>
  `),
  blockprint_kurta: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#18222d"/>
      <path d="M30 22 L40 16 L56 16 L66 22 L72 78 L24 78 Z" fill="#0f766e" stroke="#fde68a" stroke-width="2"/>
      <line x1="48" y1="16" x2="48" y2="78" stroke="#fef3c7" stroke-width="2"/>
      <circle cx="36" cy="38" r="3" fill="#facc15"/>
      <circle cx="60" cy="38" r="3" fill="#facc15"/>
      <circle cx="35" cy="56" r="3" fill="#facc15"/>
      <circle cx="61" cy="56" r="3" fill="#facc15"/>
    </svg>
  `),
  lac_earrings: svgUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#261419"/>
      <circle cx="35" cy="34" r="9" fill="#f59e0b" stroke="#fef08a" stroke-width="2"/>
      <path d="M23 56 Q35 38 47 56 Z" fill="#e11d48" stroke="#fde047" stroke-width="2"/>
      <circle cx="61" cy="34" r="9" fill="#f59e0b" stroke="#fef08a" stroke-width="2"/>
      <path d="M49 56 Q61 38 73 56 Z" fill="#0284c7" stroke="#fde047" stroke-width="2"/>
      <circle cx="29" cy="64" r="2.6" fill="#fffbeb"/>
      <circle cx="35" cy="66" r="2.6" fill="#fffbeb"/>
      <circle cx="41" cy="64" r="2.6" fill="#fffbeb"/>
      <circle cx="55" cy="64" r="2.6" fill="#fffbeb"/>
      <circle cx="61" cy="66" r="2.6" fill="#fffbeb"/>
      <circle cx="67" cy="64" r="2.6" fill="#fffbeb"/>
    </svg>
  `),
};

export function getCatalogItemPhoto(itemId: string): string {
  return ITEM_ART[itemId] ?? ITEM_ART.kulhad_masala_chai;
}
