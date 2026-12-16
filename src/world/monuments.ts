import type { MonumentExploreId, TimeOfDay } from '../types/game';

export type MonumentComplex = 'jantar_mantar' | 'city_palace';

export interface MonumentExploreEntry {
  id: MonumentExploreId;
  complex: MonumentComplex;
  name: string;
  hindiTitle: string;
  era: string;
  patron: string;
  categoryLabel: string;
  coordinateSystem?: string;
  dimensions?: string;
  hasLiveSolar: boolean;
  summary: string;
  historicalBackground: string;
  scientificPurpose: string;
  howItWorks: string;
  facts: string[];
}

export interface LiveSolarTelemetry {
  solarTimeLabel: string;
  solarElevationDeg: number;
  solarAzimuthDeg: number;
  shadowBearingLabel: string;
  observationNote: string;
}

/**
 * Computes Jaipur (26°55' N, 75°49' E) solar geometry & local solar time
 * synchronized to the current JaipurVerse daylight/sunset/twilight mood.
 */
export function computeJaipurSolarTelemetry(
  timeOfDay: TimeOfDay,
  elapsedSec: number,
): LiveSolarTelemetry {
  const driftMinutes = Math.floor(elapsedSec / 6) % 12;

  if (timeOfDay === 'daylight') {
    const totalMins = 10 * 60 + 38 + driftMinutes;
    const hh = Math.floor(totalMins / 60);
    const mm = totalMins % 60;
    const ss = Math.floor((elapsedSec * 12) % 60);
    const secStr = String(ss).padStart(2, '0');
    const minStr = String(mm).padStart(2, '0');
    const elev = 54.6 + (driftMinutes / 12) * 3.2;
    const azim = 136.4 + (driftMinutes / 12) * 5.8;
    return {
      solarTimeLabel: `${hh}:${minStr}:${secStr} IST (Solar)`,
      solarElevationDeg: Number(elev.toFixed(1)),
      solarAzimuthDeg: Number(azim.toFixed(1)),
      shadowBearingLabel: 'West-Northwest Quadrant Face',
      observationNote: 'Crisp gnomon shadow moves along the West Quadrant arc.',
    };
  }

  if (timeOfDay === 'sunset') {
    const totalMins = 17 * 60 + 18 + driftMinutes;
    const hh = Math.floor(totalMins / 60);
    const mm = totalMins % 60;
    const ss = Math.floor((elapsedSec * 12) % 60);
    const secStr = String(ss).padStart(2, '0');
    const minStr = String(mm).padStart(2, '0');
    const elev = Math.max(8.2, 16.4 - (driftMinutes / 12) * 4.1);
    const azim = 254.2 + (driftMinutes / 12) * 3.4;
    return {
      solarTimeLabel: `${hh}:${minStr}:${secStr} IST (Solar)`,
      solarElevationDeg: Number(elev.toFixed(1)),
      solarAzimuthDeg: Number(azim.toFixed(1)),
      shadowBearingLabel: 'East Quadrant Upper Rim',
      observationNote: 'Low golden sun casts elongated shadows onto the East Quadrant.',
    };
  }

  // Twilight: nocturnal stellar & Polaris sighting window
  const totalMins = 19 * 60 + 12 + driftMinutes;
  const hh = Math.floor(totalMins / 60);
  const mm = totalMins % 60;
  const ss = Math.floor((elapsedSec * 12) % 60);
  const secStr = String(ss).padStart(2, '0');
  const minStr = String(mm).padStart(2, '0');
  return {
    solarTimeLabel: `${hh}:${minStr}:${secStr} IST (Sidereal)`,
    solarElevationDeg: 26.9,
    solarAzimuthDeg: 0.0,
    shadowBearingLabel: 'Polaris Sighting Aligned (26°55′ N)',
    observationNote: 'Post-sunset twilight enables Polaris & ecliptic star tracking.',
  };
}

export const MONUMENT_ENTRIES: Record<MonumentExploreId, MonumentExploreEntry> = {
  jm_samrat: {
    id: 'jm_samrat',
    complex: 'jantar_mantar',
    name: 'Brihat Samrat Yantra',
    hindiTitle: 'बृहत् सम्राट यंत्र · The Supreme Instrument',
    era: '1728 – 1734 CE · UNESCO World Heritage',
    patron: 'Maharaja Sawai Jai Singh II',
    categoryLabel: 'Equatorial Sundial',
    coordinateSystem: 'Equatorial (Time & Solar Declination)',
    dimensions: 'Height 27 m (88.5 ft) · Base 44 m · 26°55′ N Axis',
    hasLiveSolar: true,
    summary:
      'The world’s largest masonry stone sundial, capable of measuring Jaipur local solar time to an extraordinary precision of two seconds.',
    historicalBackground:
      'Maharaja Sawai Jai Singh II recognized that brass astrolabes suffered from thermal distortion and tiny reading scales. By building this colossal gnomon in local stone and marble plaster, a tiny angular shift of the sun produces a visibly moving shadow edge across wide marble quadrants.',
    scientificPurpose:
      'Measures local apparent solar time, the sun’s celestial declination, zenith distance, and exact meridian transit (local noon).',
    howItWorks:
      'The central triangular wall (gnomon) rises at 26°55′—matching Jaipur’s exact latitude—so its stepped hypotenuse points directly at the North Celestial Pole (Polaris). Flanking East and West marble quadrant arcs sit perpendicular to this polar axis: morning sun casts the gnomon’s edge onto the West Quadrant, while afternoon sun sweeps down the East Quadrant.',
    facts: [
      'The gnomon shadow sweeps roughly 6 centimetres per minute (1 mm every second) along the 15-metre quadrant radius.',
      'Stairs climb the gnomon spine to a crowning Chhatri cupola used to announce noon and solstice alignments.',
      'Part of the 19 fixed astronomical instruments inscribed by UNESCO in 2010.',
    ],
  },

  jm_jai_prakash: {
    id: 'jm_jai_prakash',
    complex: 'jantar_mantar',
    name: 'Jai Prakash Yantra',
    hindiTitle: 'जय प्रकाश यंत्र · Hemisphere of the Heavens',
    era: '1728 – 1734 CE',
    patron: 'Maharaja Sawai Jai Singh II',
    categoryLabel: 'Hemispherical Sky Map',
    coordinateSystem: 'Horizon-Zenith & Equatorial / Ecliptic Dual Projection',
    dimensions: 'Twin Concave Marble Bowls · Diameter 5.4 m each',
    hasLiveSolar: true,
    summary:
      'Two complementary sunken hemispherical bowls engraved as an inverted mirror of the celestial vault above Jaipur.',
    historicalBackground:
      'Named directly after Maharaja Jai Singh II, this invention refined classical Arabic and Sanskrit hemispherical sundials by splitting the full bowl into alternating marble ribs and recessed walkway trenches so astronomers could step directly inside without blocking the crosswire shadow.',
    scientificPurpose:
      'Converts between horizon coordinates (altitude/azimuth), equatorial coordinates (hour angle/declination), and zodiac ecliptic longitudes in real time.',
    howItWorks:
      'A metal ring suspended on crosswires at the rim’s exact center casts a pinpoint shadow onto the curved marble interior. Because the sky is divided into complementary wedges across two paired bowls, an observer standing in a recessed trench on one bowl can always reach the sunlit marble strip of the other.',
    facts: [
      'Together the two bowls combine to represent one complete, uninterrupted celestial hemisphere.',
      'Engraved arcs mark Jaipur’s zenith, tropic lines, and the 12 zodiac sign boundaries.',
      'Used to verify readings gathered from Samrat Yantra and Ram Yantra simultaneously.',
    ],
  },

  jm_ram: {
    id: 'jm_ram',
    complex: 'jantar_mantar',
    name: 'Ram Yantra',
    hindiTitle: 'राम यंत्र · Cylindrical Altitude-Azimuth Observatory',
    era: '1728 – 1734 CE',
    patron: 'Maharaja Sawai Jai Singh II',
    categoryLabel: 'Cylindrical Horizon Instrument',
    coordinateSystem: 'Horizon-Zenith (Altitude & Azimuth)',
    dimensions: 'Twin Open Cylinders · 12 Radial Stone Sectors each',
    hasLiveSolar: true,
    summary:
      'A pair of monumental open-top cylindrical colonnades designed to read the altitude and compass azimuth of the sun and stars directly.',
    historicalBackground:
      'Built in pairs at both Delhi and Jaipur observatories, Ram Yantra translates abstract spherical trigonometry into walk-in architecture. Its twin cylinders complement each other’s 12-degree masonry gaps so no celestial angle is ever lost behind a stone pier.',
    scientificPurpose:
      'Measures horizontal azimuth (compass bearing) and vertical altitude angle of celestial bodies above the horizon.',
    howItWorks:
      'A vertical central pillar stands equal in height to the surrounding cylindrical wall. When sunlight strikes the top of the central column, its shadow falls across the radial stone floor sectors (reading altitudes 45°–90°) or climbs the inner upright wall piers (reading lower altitudes 0°–45°).',
    facts: [
      'Each sector measures 12° wide in Jaipur (with 18° gaps), staggered cleanly with its twin pavilion next door.',
      'At night, astronomers crouched beside the floor notches and sighted stars directly over the central column tip.',
      'Exterior stairways allow direct inspection along the upper ring lintel.',
    ],
  },

  jm_digamsa: {
    id: 'jm_digamsa',
    complex: 'jantar_mantar',
    name: 'Digamsa Yantra',
    hindiTitle: 'दिगंश यंत्र · True Azimuth Compass',
    era: '1728 – 1734 CE',
    patron: 'Maharaja Sawai Jai Singh II',
    categoryLabel: 'Concentric Azimuth Drum',
    coordinateSystem: 'Horizon Azimuth',
    dimensions: 'Outer Wall Dia. 7.3 m · Inner Wall Dia. 4.9 m',
    hasLiveSolar: true,
    summary:
      'A concentric twin-walled cylindrical masonry drum dedicated solely to measuring horizontal azimuth bearings with high clarity.',
    historicalBackground:
      'Derived from the Sanskrit word "Digamsa" (azimuth / directional angle), this calm lawn-framed pavilion was placed prominently in the western observatory quadrant to calibrate compass directions and sunrise/sunset bearings across seasons.',
    scientificPurpose:
      'Determines the exact horizontal azimuth angle of the sun, moon, and planets—crucial for timing equinoxes and solstices.',
    howItWorks:
      'Two crosswires stretched between the four cardinal doorways meet directly over the central cylindrical stone pillar. Observing where the stretched wire’s shadow crosses the graduated outer ring—or sighting a star through the intersection—yields the true azimuth in degrees from North.',
    facts: [
      'Its inner wall stands roughly half the height of the outer ring so observers can walk comfortably around the inner ring.',
      'Four cardinal portals mark true North, East, South, and West.',
      'Frequently used to predict sunrise azimuth shifts for agricultural and monsoon calendars.',
    ],
  },

  jm_rashivalaya: {
    id: 'jm_rashivalaya',
    complex: 'jantar_mantar',
    name: 'Rashivalaya Yantra',
    hindiTitle: 'राशिवलय यंत्र · The Twelve Zodiac Sundials',
    era: 'c. 1734 CE (Unique to Jaipur)',
    patron: 'Maharaja Sawai Jai Singh II',
    categoryLabel: 'Ecliptic Coordinate Array',
    coordinateSystem: 'Ecliptic (Celestial Latitude & Longitude)',
    dimensions: '12 Individual Masonry Sundials on Elevated Terrace',
    hasLiveSolar: true,
    summary:
      'An iconic ensemble of twelve miniature Samrat-style sundials—unique in the world to Jaipur—each aligned to one sign of the zodiac.',
    historicalBackground:
      'While Samrat Yantra tracks equatorial coordinates, Indian astronomical tables (Panchangas) required direct ecliptic longitude and latitude. Jai Singh II’s engineers solved this purely geometrically by building 12 angled dials matching Earth’s 23.5° axial tilt relative to the ecliptic.',
    scientificPurpose:
      'Directly measures celestial latitude and ecliptic longitude of planets and stars at the moment each zodiac sign crosses Jaipur’s meridian.',
    howItWorks:
      'Each of the twelve gnomons points toward the pole of the ecliptic corresponding to one zodiacal sign (Mesha/Aries through Meena/Pisces) when that sign rises or transits. Reading its shadow on the twin curved quadrants gives instant ecliptic coordinates without lengthy trigonometric tables.',
    facts: [
      'Jaipur’s Jantar Mantar is the only observatory among the five built by Jai Singh II to preserve the complete 12-dial Rashivalaya.',
      'Notice how each gnomon leans at a visibly different tilt and compass orientation on the white marble terrace.',
      'Essential for compiling the landmark Zij-i-Muhammad Shahi star catalog.',
    ],
  },

  jm_chakra: {
    id: 'jm_chakra',
    complex: 'jantar_mantar',
    name: 'Chakra Yantra',
    hindiTitle: 'चक्र यंत्र · Twin Equatorial Brass Rings',
    era: '1728 – 1734 CE',
    patron: 'Maharaja Sawai Jai Singh II',
    categoryLabel: 'Metallic Ring Observatory',
    coordinateSystem: 'Equatorial & Meridian Hour Angle',
    dimensions: 'Two 2-Metre Patinated Bronze Rings on Stone Piers',
    hasLiveSolar: true,
    summary:
      'Two calibrated bronze ring circles pivoting along Earth’s polar axis to measure solar declination and celestial hour angles.',
    historicalBackground:
      'Though stone instruments dominated Jaipur’s courtyard, Jai Singh II retained refined metallic instruments like the Chakra Yantra on raised marble terraces for cross-checking planetary positions and zenith passages at high magnification.',
    scientificPurpose:
      'Tracks declination (angular distance north or south of the celestial equator) and local hour angle of celestial bodies.',
    howItWorks:
      'The outer bronze circle rotates around an axis aligned toward Polaris. When the ring’s edge aligns toward the sun so its shadow falls cleanly across the opposite inner rim, the vernier scale reveals both declination and solar time.',
    facts: [
      'A horizontal compass dial inlaid into the marble terrace beneath the rings provides instant meridian alignment.',
      'Each ring represents one-half of an astronomical armillary sphere.',
    ],
  },

  jm_narivalaya: {
    id: 'jm_narivalaya',
    complex: 'jantar_mantar',
    name: 'Narivalaya Yantra',
    hindiTitle: 'नाड़ीवलय यंत्र · Equatorial Disc Sundial',
    era: '1728 – 1734 CE',
    patron: 'Maharaja Sawai Jai Singh II',
    categoryLabel: 'Equatorial Planar Sundial',
    coordinateSystem: 'Equatorial (North & South Solar Hemispheres)',
    dimensions: 'Circular Masonry Disc · 3.8 m Diameter',
    hasLiveSolar: true,
    summary:
      'A vivid terracotta-and-cream circular wall dial tilted parallel to Earth’s equatorial plane to distinguish northern and southern solar seasons.',
    historicalBackground:
      'Standing prominently along the northern observatory terrace, Narivalaya Yantra demonstrates the astronomical equinoxes visually: for six months from March to September, the sun illuminates only its north-facing disc, and from September to March, only its south-facing disc.',
    scientificPurpose:
      'Measures local solar time and identifies the exact vernal and autumnal equinox days.',
    howItWorks:
      'Two opposing circular faces sit strictly parallel to the celestial equator, each fitted with an iron rod gnomon aligned toward the celestial pole. On equinox days, sunlight grazes both planes equally, casting no shadow on either face.',
    facts: [
      'Marked with classical Ghatis (24-minute Indian time units) as well as hours.',
      'Its circular red-terracotta medallion is one of the most recognizable landmarks looking north toward Chandra Mahal.',
    ],
  },

  jm_laghu_samrat: {
    id: 'jm_laghu_samrat',
    complex: 'jantar_mantar',
    name: 'Laghu Samrat Yantra',
    hindiTitle: 'लघु सम्राट यंत्र · Small Supreme Sundial',
    era: '1727 – 1728 CE',
    patron: 'Maharaja Sawai Jai Singh II',
    categoryLabel: 'Prototype Equatorial Sundial',
    coordinateSystem: 'Equatorial Timekeeping',
    dimensions: 'Height 5.5 m · Precision ~20 Seconds',
    hasLiveSolar: true,
    summary:
      'The graceful, human-scale masonry sundial that served as the structural proving ground before constructing the towering Brihat Samrat Yantra.',
    historicalBackground:
      'Built early in the observatory’s construction, Laghu Samrat Yantra verified Jaipur’s exact polar orientation and lime-plaster quadrant engraving techniques prior to erecting the 27-metre Great Samrat.',
    scientificPurpose:
      'Measures Jaipur local solar time to 20-second increments and demonstrates the working geometry of an equatorial sundial at eye level.',
    howItWorks:
      'Like its giant sibling, its cream sandstone ramp inclines at 26°55′ toward Polaris. Visitors standing right beside its waist-high curved quadrant wings can easily inspect how the shadow crosses individual minute subdivisions.',
    facts: [
      'Oriented identically to Brihat Samrat Yantra along the true North–South meridian.',
      'Ideal for studying the shadow sweep up close before walking over to the massive 27 m dial.',
    ],
  },

  jm_dhruva: {
    id: 'jm_dhruva',
    complex: 'jantar_mantar',
    name: 'Dhruva Darshak Pattika',
    hindiTitle: 'ध्रुव दर्शक पट्टिका · Pole Star Sighting Plane',
    era: '1728 – 1734 CE',
    patron: 'Maharaja Sawai Jai Singh II',
    categoryLabel: 'Polar Sighting Slab',
    coordinateSystem: 'True North Celestial Pole Reference',
    dimensions: 'Trapezoidal Inclined Slab · 26°55′ Pitch',
    hasLiveSolar: true,
    summary:
      'A pure, minimalist trapezoidal stone pointer inclined accurately toward Dhruva (Polaris), anchoring the entire observatory’s North axis.',
    historicalBackground:
      'Every instrument in Jantar Mantar relies on exact alignment with Earth’s rotational axis. Dhruva Darshak Pattika served as the visual reference benchmark for students and visiting astronomers.',
    scientificPurpose:
      'Identifies the North Celestial Pole directly by line-of-sight along its top sloped plane.',
    howItWorks:
      'An observer standing at the lower south end looks straight up the inclined upper stone bevel at night; the line of sight lands directly on Polaris (Dhruva Tara), perched at 26°55′ above Jaipur’s northern horizon.',
    facts: [
      'A straight line drawn along its crest aligns cleanly with Samrat Yantra’s gnomon spine.',
      'Demonstrates why Polaris appears stationary as surrounding constellations wheel overhead.',
    ],
  },

  jm_yantra_raj: {
    id: 'jm_yantra_raj',
    complex: 'jantar_mantar',
    name: 'Yantra Raj & Dakshinottara Bhitti',
    hindiTitle: 'यंत्र राज व दक्षिणोत्तर भित्ति · Royal Astrolabe & Meridian Wall',
    era: '1728 – 1734 CE',
    patron: 'Maharaja Sawai Jai Singh II',
    categoryLabel: 'Astrolabe & Meridian Instrument',
    coordinateSystem: 'Universal Celestial Projection & Solar Altitude',
    dimensions: '2.1 m Bronze Disc + 6.5 m Twin-Arc Meridian Wall',
    hasLiveSolar: true,
    summary:
      'Combines the giant suspended Yantra Raj bronze astrolabe with the Dakshinottara Bhitti meridian wall for solar noon altitude and calendar calculation.',
    historicalBackground:
      'The Yantra Raj ("King of Instruments") represents Sawai Jai Singh II’s own Sanskrit treatise on the astrolabe, cast at colossal size. Immediately beside it, the Dakshinottara Bhitti wall traces the Sun’s highest point at noon every day of the year.',
    scientificPurpose:
      'Calculates sunrise/sunset times, zenith distance, seasonal solstices, and celestial star coordinates on a rotating bronze stereographic map.',
    howItWorks:
      'The Yantra Raj’s central pin aligns celestial stars across an engraved bronze projection plate, while the twin semicircular arcs on Dakshinottara Bhitti catch the shadow of central brass pins at exact local noon to chart winter-to-summer solstice arcs.',
    facts: [
      'Sawai Jai Singh II authored the "Yantraraja-rachana" Sanskrit manual explaining this giant astrolabe.',
      'Twin white-plastered semicircular dials on the meridian wall mirror Jaipur’s southern sky.',
    ],
  },

  cp_mubarak_mahal: {
    id: 'cp_mubarak_mahal',
    complex: 'city_palace',
    name: 'Mubarak Mahal',
    hindiTitle: 'मुबारक महल · The Auspicious Welcome Palace',
    era: 'Late 19th Century (c. 1899 CE)',
    patron: 'Maharaja Sawai Madho Singh II · Arch. Sir Samuel Swinton Jacob',
    categoryLabel: 'Royal Reception Pavilion',
    dimensions: 'Two-Storey Square Courtyard Pavilion · Sarvato Bhadra Chowk',
    hasLiveSolar: false,
    summary:
      'An exquisite fusion of Rajput, Mughal, and European architectural styles set symmetrically at the heart of the outer City Palace courtyard.',
    historicalBackground:
      'Commissioned by Maharaja Sawai Madho Singh II in the late 19th century as a grand reception hall (Mehman Khana) for foreign dignitaries and visiting monarchs, Mubarak Mahal exemplifies Indo-Saracenic craftsmanship.',
    scientificPurpose:
      'Houses the Maharaja Sawai Man Singh II Museum’s celebrated Royal Textile & Costume Gallery.',
    howItWorks:
      'Its ground-floor scalloped cusped arcade and broad cantilevered terracotta-red sandstone chhajja eave keep the veranda naturally cool year-round, while carved upper jaali screens circulate desert breezes beneath the central marble rooftop Chhatri.',
    facts: [
      'Exhibits royal Pashmina shawls, Benarasi brocades, Sanganeri block prints, and oversized robes of Maharaja Sawai Madho Singh I.',
      'Surrounded by classic Jaipur pink-terracotta courtyard arcades lined in crisp white masonry stencil.',
      'Visible directly from the Sireh Deori entrance gateway.',
    ],
  },

  cp_chandra_mahal: {
    id: 'cp_chandra_mahal',
    complex: 'city_palace',
    name: 'Chandra Mahal',
    hindiTitle: 'चंद्र महल · Seven-Storey Moon Palace',
    era: '1727 – 1734 CE (Earliest Palace Core)',
    patron: 'Maharaja Sawai Jai Singh II',
    categoryLabel: 'Seven-Storey Royal Residence',
    dimensions: '7 Rising Stepped Storeys · Crowned by Mukut Mandir',
    hasLiveSolar: false,
    summary:
      'The majestic seven-storey ivory-and-cream royal residence rising above Pritam Niwas Chowk, still serving as the Jaipur royal family’s home.',
    historicalBackground:
      'Built concurrently with the founding of Jaipur in 1727, Chandra Mahal follows auspicious Rajput seven-tier palace proportions. Its tall silhouette rises directly behind Jantar Mantar’s northern wall, linking royal governance with celestial study.',
    scientificPurpose:
      'Each ascending storey houses specialized seasonal chambers, mirror halls, and elevated wind-catching pavilions.',
    howItWorks:
      'Its seven storied levels—Sukh Niwas, Rang Mandir, Shobha Niwas, Chhavi Niwas, Shri Niwas, and the summit Mukut Mandir—taper gracefully upward to capture cooling Aravalli winds while emerald-shuttered jharokhas shade lower galleries.',
    facts: [
      'Atop Mukut Mandir flies the royal Pachranga flag; a smaller "one-and-a-quarter" flag is hoisted alongside it whenever the Maharaja is in residence, honoring the title "Sawai".',
      'Chhavi Niwas is famed for soothing blue-and-white frescoes, while Shobha Niwas sparkles with inlaid mirror work (shisha).',
      'Designed around the same cardinal urban grid established by Vidyadhar Bhattacharya.',
    ],
  },

  cp_peacock_gate: {
    id: 'cp_peacock_gate',
    complex: 'city_palace',
    name: 'Peacock Gate (Mor Gate)',
    hindiTitle: 'मोर द्वार · Autumn Portal of Pritam Niwas Chowk',
    era: '18th Century · Ridhi Sidhi Pol Ensemble',
    patron: 'Kachhwaha Royal Atelier',
    categoryLabel: 'Polychrome Thikana Stucco Doorway',
    dimensions: 'One of Four Seasonal Portals (Autumn · Lord Vishnu)',
    hasLiveSolar: false,
    summary:
      'The world-famous Peacock Gate of Pritam Niwas Chowk, celebrated for luminous 3D sculpted peacocks in turquoise, emerald, cobalt, and gold.',
    historicalBackground:
      'Inside the private inner courtyard of Pritam Niwas Chowk stand four intricately painted small doorways collectively known as the Ridhi Sidhi Pol—each dedicated to a Hindu deity and one of the four seasons of Rajasthan.',
    scientificPurpose:
      'Serves as the ceremonial Northeast threshold symbolizing Autumn (Sharad Ritu) and dedicated to Lord Vishnu.',
    howItWorks:
      'Master artisans built multi-layered lime-stucco feather fans directly above the cusped marble arch, finishing them with natural mineral pigments and jewel-toned indigo and malachite glazes that shimmer in reflected courtyard sunlight.',
    facts: [
      'The four seasonal doors are: Peacock Gate (Autumn / Vishnu), Lotus Gate (Summer / Shiva-Parvati), Leheriya Green Gate (Spring / Ganesha), and Rose Gate (Winter / Devi).',
      'Its carved wooden leaves feature hammered brass bosses and floral cartouches.',
    ],
  },

  cp_pritam_niwas: {
    id: 'cp_pritam_niwas',
    complex: 'city_palace',
    name: 'Pritam Niwas Chowk',
    hindiTitle: 'प्रीतम निवास चौक · Courtyard of the Beloved',
    era: '18th Century CE',
    patron: 'Jaipur Royal Court',
    categoryLabel: 'Inner Royal Courtyard',
    dimensions: 'Enclosed Marble & Terracotta Pavilion Square',
    hasLiveSolar: false,
    summary:
      'The intimate jewel-box courtyard connecting Mubarak Mahal Chowk to Chandra Mahal, ringed by terracotta niches and emerald shutters.',
    historicalBackground:
      'Originally the ceremonial transition between public state rooms and private royal apartments, Pritam Niwas Chowk hosted classical court music, dance recitals, and royal festival gatherings beneath its open sky.',
    scientificPurpose:
      'Architectural transition courtyard linking Rajendra Pol, the Four Seasonal Gates, and Chandra Mahal’s ground colonnade.',
    howItWorks:
      'Flanking two-storey galleries alternate deep terracotta-red recessed arches with luminous ivory stone piers, green wooden louvered shutters, white floral dado panels, and corner domed chhatris that frame Chandra Mahal symmetrically.',
    facts: [
      'Look along the lower ground colonnade walls to spot delicate red-ochre floral motifs painted on cream lime-plaster.',
      'The central projecting Bangla curved-roof jharokha above the main portico overlooks the entire square.',
    ],
  },

  cp_clock_tower: {
    id: 'cp_clock_tower',
    complex: 'city_palace',
    name: 'Rajendra Pol & Palace Clock Tower',
    hindiTitle: 'राजेंद्र पोल व घंटाघर · Ceremonial Gateway & Tower',
    era: '19th – Early 20th Century CE',
    patron: 'Jaipur State Royal Works',
    categoryLabel: 'Royal Portal & Clock Tower',
    dimensions: 'Clock Tower Height ~21 m · 4 Cardinal Dial Faces',
    hasLiveSolar: false,
    summary:
      'The tall ivory-cream Palace Clock Tower and marble-accented Rajendra Pol connecting Mubarak Mahal’s reception square to the inner palace.',
    historicalBackground:
      'As Jaipur modernized in the late 19th century, the Clock Tower (Ghanta Ghar) was added inside the City Palace precinct—bridging classical solar timekeeping at adjacent Jantar Mantar with mechanical chimes heard across the walled city.',
    scientificPurpose:
      'Anchors the eastern City Palace skyline alongside Mubarak Mahal and provides ceremonial passage via Rajendra Pol.',
    howItWorks:
      'Standing prominently along the northern skyline, the square masonry shaft tapers above an overhanging sandstone cornice to four arched clock faces crowned by an octagonal cupola and brass finial.',
    facts: [
      'When viewed from inside Jantar Mantar looking north, the Clock Tower rises just to the right of Chandra Mahal against the Aravalli hills.',
      'Rajendra Pol links Mubarak Mahal Chowk directly into Pritam Niwas Chowk.',
    ],
  },
};
