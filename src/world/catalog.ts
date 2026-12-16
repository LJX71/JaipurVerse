import type {
  CatalogItem,
  PhotoSpotId,
  ShopId,
  SprintCourseId,
  StoreInfo,
} from '../types/game';

export const INITIAL_WALLET_INR = 25000;
export const PHOTO_REWARD_INR = 350;

export const CATALOG_ITEMS: Record<string, CatalogItem> = {
  // Cafe Menu
  statue_cold_coffee: {
    id: 'statue_cold_coffee',
    name: 'Statue Circle Cold Coffee',
    hindiSubtitle: 'स्टैच्यू सर्किल कोल्ड कॉफी',
    priceInr: 140,
    category: 'cafe',
    consumable: true,
    description:
      'Thick, frothy Jaipur-style cold coffee blended with roasted Arabica & cocoa dust. Grants a 25s sprint boost.',
  },
  kulhad_masala_chai: {
    id: 'kulhad_masala_chai',
    name: 'Kulhad Masala Chai',
    hindiSubtitle: 'कुल्हड़ मसाला चाय',
    priceInr: 60,
    category: 'cafe',
    consumable: true,
    description:
      'Aromatic ginger-cardamom tea steeped in an earthen clay kulhad cup. Grants a 20s sprint boost.',
  },
  butter_croissant: {
    id: 'butter_croissant',
    name: 'Butter Croissant',
    hindiSubtitle: 'बटर क्रोइसैन',
    priceInr: 180,
    category: 'cafe',
    consumable: true,
    description:
      'Flaky golden laminated pastry baked fresh for Malviya Nagar cafe mornings. Grants a 25s sprint boost.',
  },
  paneer_tikka_sandwich: {
    id: 'paneer_tikka_sandwich',
    name: 'Paneer Tikka Sandwich',
    hindiSubtitle: 'पनीर टिक्का सैंडविच',
    priceInr: 220,
    category: 'cafe',
    consumable: true,
    description:
      'Char-grilled tandoori paneer & mint chutney toasted sourdough sandwich. Grants a 35s sprint boost.',
  },

  // Jaipur Heritage Handicrafts & Jewellery & Mithai
  jaipuri_mojari: {
    id: 'jaipuri_mojari',
    name: 'Handcrafted Jaipuri Mojari',
    hindiSubtitle: 'जयपुरी मोजड़ी जूती',
    priceInr: 1200,
    category: 'handicraft',
    consumable: false,
    ornamentId: 'marigold_charm',
    description:
      'Artisan-stitched leather juttis embroidered with Rajasthani zari thread. Unlocks vehicle dashboard Marigold charm.',
  },
  cobalt_blue_pottery: {
    id: 'cobalt_blue_pottery',
    name: 'Cobalt Blue Pottery Vase',
    hindiSubtitle: 'जयपुर ब्लू पॉटरी फूलदान',
    priceInr: 950,
    category: 'handicraft',
    consumable: false,
    ornamentId: 'blue_pottery',
    description:
      'Authentic quartz-glazed Jaipur Blue Pottery floral vase. Unlocks vehicle dashboard Blue Pottery ornament.',
  },
  bandhej_silk_dupatta: {
    id: 'bandhej_silk_dupatta',
    name: 'Bandhej Silk Dupatta',
    hindiSubtitle: 'बंधेज सिल्क दुपट्टा',
    priceInr: 1850,
    category: 'handicraft',
    consumable: false,
    ornamentId: 'marigold_charm',
    description:
      'Hand-knotted crimson & saffron Rajasthani Bandhani silk stole from Bapu Bazaar artisans.',
  },
  lac_bangles_set: {
    id: 'lac_bangles_set',
    name: 'Rajasthani Lac Bangles Set',
    hindiSubtitle: 'राजस्थानी लाख चूड़ी सेट',
    priceInr: 450,
    category: 'handicraft',
    consumable: false,
    ornamentId: 'brass_kalash',
    description:
      'Mirror-studded lacquered bangles handcrafted in Johari & Maniharon ka Rasta. Unlocks Brass Kalash ornament.',
  },
  kesari_ghewar_box: {
    id: 'kesari_ghewar_box',
    name: 'Kesari Ghewar Box',
    hindiSubtitle: 'केसरी घेवर बॉक्स',
    priceInr: 650,
    category: 'sweet',
    consumable: true,
    description:
      'Crisp honeycomb Rajasthani festive sweet soaked in saffron syrup and topped with pistachios. Grants 35s sprint boost.',
  },
  kulhad_lassi: {
    id: 'kulhad_lassi',
    name: 'Traditional Kulhad Lassi',
    hindiSubtitle: 'शाही कुल्हड़ लस्सी',
    priceInr: 80,
    category: 'sweet',
    consumable: true,
    description:
      'Chilled hand-churned malai lassi served in a classic MI Road terracotta kulhad. Grants 25s sprint boost.',
  },
  pyaaz_kachori: {
    id: 'pyaaz_kachori',
    name: 'Jodhpuri Pyaaz Kachori',
    hindiSubtitle: 'जोधपुरी प्याज़ कचौड़ी',
    priceInr: 55,
    category: 'sweet',
    consumable: true,
    description:
      'Crisp flaky spiced onion kachori served piping hot with tamarind & mint chutneys. Grants 30s sprint boost.',
  },
  mawa_kachori: {
    id: 'mawa_kachori',
    name: 'Royal Kesar Mawa Kachori',
    hindiSubtitle: 'शाही केसर मावा कचौड़ी',
    priceInr: 95,
    category: 'sweet',
    consumable: true,
    description:
      'Dry-fruit stuffed flaky khoya kachori glazed in warm saffron-rose sugar syrup. Grants 30s sprint boost.',
  },
  rose_falooda: {
    id: 'rose_falooda',
    name: 'Gulab Kulfi Falooda',
    hindiSubtitle: 'गुलाब कुल्फी फालूदा',
    priceInr: 130,
    category: 'cafe',
    consumable: true,
    description:
      'Creamy matka malai kulfi layered with rose syrup, sabja basil seeds & vermicelli. Grants 25s sprint boost.',
  },
  jaipur_thali: {
    id: 'jaipur_thali',
    name: 'Dal Baati Churma Platter',
    hindiSubtitle: 'दाल बाटी चूरमा थाली',
    priceInr: 340,
    category: 'cafe',
    consumable: true,
    description:
      'Signature Rajasthani ghee-dipped roasted baatis, panchmal dal & kesar besan churma. Grants 45s sprint boost.',
  },
  brass_diya_set: {
    id: 'brass_diya_set',
    name: 'Tripolia Engraved Brass Diya',
    hindiSubtitle: 'त्रिपोलिया पीतल दीप सेट',
    priceInr: 780,
    category: 'handicraft',
    consumable: false,
    ornamentId: 'brass_kalash',
    description:
      'Hand-hammered Jaipur brass oil lamps from Thatheron ka Rasta. Unlocks vehicle Brass Kalash ornament.',
  },
  blockprint_kurta: {
    id: 'blockprint_kurta',
    name: 'Sanganeri Block-Print Jacket',
    hindiSubtitle: 'सांगानेरी ब्लॉक-प्रिंट जैकेट',
    priceInr: 1450,
    category: 'handicraft',
    consumable: false,
    ornamentId: 'marigold_charm',
    description:
      'Natural-dye Sanganeri handblock-printed cotton Nehru jacket crafted near Patrika Gate.',
  },
  lac_earrings: {
    id: 'lac_earrings',
    name: 'Meenakari Jhumka Earrings',
    hindiSubtitle: 'जयपुरी मीनाकारी झुमका',
    priceInr: 680,
    category: 'handicraft',
    consumable: false,
    ornamentId: 'blue_pottery',
    description:
      'Cloisonne enamel & pearl-drop Rajasthani earrings crafted by walled-city jewellers.',
  },
};

export function getItemBoostSeconds(itemId: string): number {
  switch (itemId) {
    case 'jaipur_thali':
      return 45;
    case 'paneer_tikka_sandwich':
    case 'kesari_ghewar_box':
      return 35;
    case 'pyaaz_kachori':
    case 'mawa_kachori':
      return 30;
    case 'kulhad_masala_chai':
      return 20;
    default:
      return 25;
  }
}

export function isDrinkCatalogItem(itemId: string): boolean {
  return (
    itemId === 'statue_cold_coffee' ||
    itemId === 'kulhad_masala_chai' ||
    itemId === 'kulhad_lassi' ||
    itemId === 'rose_falooda'
  );
}

export const STORES: Record<ShopId, StoreInfo> = {
  cafe_wtp: {
    id: 'cafe_wtp',
    name: 'Roastery Coffee Co. · WTP Plaza',
    hindiName: 'रोस्टरी कॉफी कंपनी',
    kind: 'cafe',
    district: 'World Trade Park North Plaza',
    tagline: 'Specialty cold brew, espresso & artisan bakery',
    itemIds: [
      'statue_cold_coffee',
      'kulhad_masala_chai',
      'butter_croissant',
      'paneer_tikka_sandwich',
    ],
  },
  cafe_gt: {
    id: 'cafe_gt',
    name: 'GT Central Brew & Bistro',
    hindiName: 'जीटी सेंट्रल कैफ़े',
    kind: 'cafe',
    district: 'Gaurav Tower Plaza · Malviya Nagar',
    tagline: 'String-lit courtyard coffeehouse opposite WTP',
    itemIds: [
      'statue_cold_coffee',
      'butter_croissant',
      'paneer_tikka_sandwich',
      'kulhad_masala_chai',
    ],
  },
  cafe_jln: {
    id: 'cafe_jln',
    name: 'Jaipur Brew & Bites · JLN Marg',
    hindiName: 'जयपुर ब्रू एंड बाइट्स',
    kind: 'cafe',
    district: 'JLN Marg Commercial Strip',
    tagline: 'Boulevard espresso bar & warm toasted sandwiches',
    itemIds: [
      'statue_cold_coffee',
      'kulhad_masala_chai',
      'paneer_tikka_sandwich',
      'butter_croissant',
    ],
  },
  shop_johari: {
    id: 'shop_johari',
    name: 'Johari Bazaar Jewels & Blue Pottery',
    hindiName: 'जौहरी बाजार एवं ब्लू पॉटरी एम्पोरियम',
    kind: 'heritage_shop',
    district: 'Johari Bazaar · Walled City',
    tagline: 'Cobalt Blue Pottery, Kundan-Meenakari & lac craft',
    itemIds: ['cobalt_blue_pottery', 'lac_earrings', 'lac_bangles_set', 'bandhej_silk_dupatta'],
  },
  shop_bapu: {
    id: 'shop_bapu',
    name: 'Bapu Bazaar Mojari & Bandhej House',
    hindiName: 'बापू बाजार मोजड़ी एवं बंधेज हाउस',
    kind: 'heritage_shop',
    district: 'Bapu Bazaar · Pink City',
    tagline: 'Hand-embroidered Mojaris, Bandhej silk & Jaipur quilts',
    itemIds: ['jaipuri_mojari', 'bandhej_silk_dupatta', 'blockprint_kurta', 'lac_bangles_set'],
  },
  shop_lassiwala: {
    id: 'shop_lassiwala',
    name: 'MI Road Lassiwala & Mithai Corner',
    hindiName: 'एमआई रोड लस्सीवाला एवं मिठाई',
    kind: 'heritage_shop',
    district: 'MI Road / Pink City West',
    tagline: 'Iconic terracotta kulhad lassi, kesari ghewar & masala chai',
    itemIds: ['kulhad_lassi', 'kesari_ghewar_box', 'pyaaz_kachori', 'kulhad_masala_chai'],
  },
  cafe_jal_mahal: {
    id: 'cafe_jal_mahal',
    name: 'Jal Mahal Lakeside Chai & Kulfi',
    hindiName: 'जल महल लेकसाइड चाय व कुल्फी',
    kind: 'cafe',
    district: 'Amer Road · Opposite Royal Garage',
    tagline: 'Saffron kulhad chai, gulab kulfi falooda & kachori overlooking Man Sagar',
    itemIds: ['kulhad_masala_chai', 'rose_falooda', 'pyaaz_kachori', 'kesari_ghewar_box'],
  },
  shop_amer_fort: {
    id: 'shop_amer_fort',
    name: 'Amer Jaleb Chowk Royal Emporium',
    hindiName: 'आमेर जलेब चौक शाही एम्पोरियम',
    kind: 'heritage_shop',
    district: 'Jaleb Chowk Courtyard · Amer Fort',
    tagline: 'Royal courtyard Blue Pottery, brass craft & refreshing palace lassi',
    itemIds: ['cobalt_blue_pottery', 'brass_diya_set', 'lac_earrings', 'kulhad_lassi'],
  },
  cafe_hawa: {
    id: 'cafe_hawa',
    name: 'Hawa Windview Heritage Cafe',
    hindiName: 'हवा महल विंडव्यू कैफ़े',
    kind: 'cafe',
    district: 'Sireh Deori Bazaar · Facing Hawa Mahal',
    tagline: 'Heritage terrace view chai, cold coffee & Rajasthani dal baati platters',
    itemIds: ['kulhad_masala_chai', 'statue_cold_coffee', 'jaipur_thali', 'mawa_kachori'],
  },
  shop_tripolia: {
    id: 'shop_tripolia',
    name: 'Tripolia Brassware & Spice House',
    hindiName: 'त्रिपोलिया पीतल एवं मसाला बाजार',
    kind: 'heritage_shop',
    district: 'Tripolia Bazaar · Walled City',
    tagline: 'Engraved Thathera brassware, Meenakari jhumkas & lac bangles',
    itemIds: ['brass_diya_set', 'lac_bangles_set', 'lac_earrings', 'cobalt_blue_pottery'],
  },
  shop_raj_mandir: {
    id: 'shop_raj_mandir',
    name: 'Panch Batti Kachori & Cinema Snacks',
    hindiName: 'पांच बत्ती कचौड़ी एवं स्नैक्स',
    kind: 'heritage_shop',
    district: 'MI Road · Near Raj Mandir Cinema',
    tagline: 'Crispy Jodhpuri pyaaz kachori, kesar mawa kachori & matka falooda',
    itemIds: ['pyaaz_kachori', 'mawa_kachori', 'rose_falooda', 'kulhad_masala_chai'],
  },
  cafe_statue: {
    id: 'cafe_statue',
    name: 'Statue Circle Sunset Coffee & Chaat',
    hindiName: 'स्टैच्यू सर्किल कॉफी & चाट',
    kind: 'cafe',
    district: 'Statue Circle Broad Boulevard',
    tagline: 'Iconic frothy Statue Circle cold coffee, grilled sandwiches & dal baati',
    itemIds: ['statue_cold_coffee', 'paneer_tikka_sandwich', 'jaipur_thali', 'rose_falooda'],
  },
  shop_patrika: {
    id: 'shop_patrika',
    name: 'Patrika Gate Rajasthani Artisans Studio',
    hindiName: 'पत्रिका गेट राजस्थानी कला केंद्र',
    kind: 'heritage_shop',
    district: 'Jawahar Circle · Patrika Gate',
    tagline: 'Sanganeri handblock jackets, Mojari footwear & Jaipur Blue Pottery',
    itemIds: ['blockprint_kurta', 'jaipuri_mojari', 'cobalt_blue_pottery', 'bandhej_silk_dupatta'],
  },
};

export const PHOTO_SPOT_TITLES: Record<PhotoSpotId, { title: string; subtitle: string }> = {
  hawa: {
    title: 'Hawa Mahal · Palace of Winds',
    subtitle: '953 Jharokha Lattice Facade · Sireh Deori Bazaar',
  },
  patrika: {
    title: 'Patrika Gate · Jawahar Circle',
    subtitle: 'Nine-Arch Hand-Painted Heritage Monument',
  },
  amer_fort: {
    title: 'Amer Fort · Jaleb Chowk',
    subtitle: 'Suraj Pol, Diwan-i-Aam & Aravalli Fortress Crest',
  },
  maota_lake: {
    title: 'Maota Lake & Kesar Kyari',
    subtitle: 'Dilaram Bagh Terrace & Ramparts Beneath Amer Fort',
  },
  statue_circle: {
    title: 'Statue Circle · Maharaja Sawai Jai Singh II',
    subtitle: 'White Marble Canopy, Fountains & Palms',
  },
  raj_mandir: {
    title: 'Raj Mandir Cinema · Panch Batti',
    subtitle: 'Art Moderne Pastel-Pink Heritage Theatre',
  },
  gt_wtp: {
    title: 'GT Central & World Trade Park Plaza',
    subtitle: 'Malviya Nagar Glass Boulevard & String-Lit Courtyard',
  },
};

export const SPRINT_COURSES: Record<
  SprintCourseId,
  {
    id: SprintCourseId;
    name: string;
    startLabel: string;
    finishLabel: string;
    startX: number;
    startZ: number;
    finishX: number;
    finishZ: number;
    finishRadius: number;
    rewardInr: number;
  }
> = {
  amer_ascent: {
    id: 'amer_ascent',
    name: 'Aravalli Ascent to Amer Fort',
    startLabel: 'Jal Mahal West Road',
    finishLabel: 'Jaleb Chowk · Amer Fort',
    startX: -128,
    startZ: 33,
    finishX: 4,
    finishZ: -298,
    finishRadius: 18,
    rewardInr: 1200,
  },
  jln_dash: {
    id: 'jln_dash',
    name: 'Statue Circle to WTP Boulevard Dash',
    startLabel: 'Statue Circle Junction',
    finishLabel: 'GT–WTP Malviya Nagar Plaza',
    startX: 155,
    startZ: 420,
    finishX: 165,
    finishZ: 845,
    finishRadius: 18,
    rewardInr: 950,
  },
};
