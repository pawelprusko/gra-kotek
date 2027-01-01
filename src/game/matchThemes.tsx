import type { MatchThemeId } from './types';
import {
  loadPersistentMatchThemesDeck,
  savePersistentMatchThemesDeck,
  type PersistentDeck,
} from './storage';

/** Exact seamless repeating tile size (px) shared by SVG data URI and translate3d keyframes. */
export const MATCH_THEME_PATTERN_TILE_SIZE = 144;

export interface MatchThemeMeta {
  id: MatchThemeId;
  label: string;
  title: string;
  voiceClipId: string;
  voiceText: string;
  /** Primary high-contrast accent (borders, icons, titles) */
  accent: string;
  /** Darker edge accent for 3D bottom borders */
  accentEdge: string;
  /** Soft tint for pills / overlay accents */
  accentSoft: string;
  /** High-contrast badge colors (min 4.5:1) */
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  /** Unique medallion button fill (supports layered CSS gradients) for "2 PARY / Szansa" */
  medallionGradient: string;
  /** Optional inner disc fill for striped motifs (e.g. circus) ensuring >= 4.5:1 text contrast */
  medallionDiscBg?: string;
  /** High-contrast text & icon color inside "2 PARY / Szansa" (>= 4.5:1) */
  medallionText: string;
  /** Secondary subtle ink color for the "Szansa" subtitle (>= 4.5:1) */
  medallionSubtext: string;
  /** Outer ring accent around the medallion */
  medallionRing: string;
  /** Inner frame border color inside the medallion */
  medallionInnerBorder: string;
  /** Soft ambient glow behind the medallion */
  medallionGlow: string;
  /** Slow continuous animation class applied ONLY to the outer decorative ring */
  medallionAnimClass: string;
  /** Card backdrop gradient inside MatchThemeOverlay */
  overlayGradient: string;
  /** Seamless 144x144 repeating inline SVG pattern URI for the scrolling background layer */
  patternDataUri: string;
  /** Balanced effective opacity (0.12-0.16) tuned so light & dark themes read equally well */
  patternOpacity: number;
  /** GPU translate3d background drift class (unique direction & 28-45s period per theme) */
  patternAnimClass: string;
  /** Solid bottom ground color filling env(safe-area-inset-bottom) below ThemeFloor */
  floorGroundColor: string;
  /** Secondary decorative accent color for SVGs */
  secondary: string;
  /** Warm highlight color for SVGs */
  highlight: string;
}

const INK = '#2B333C';
const RECENT_LIMIT = 4;

/**
 * Generates a seamless 144x144 inline SVG tile. All shapes stay inside comfortable
 * coordinates so repeating edges align cleanly and strokes remain crisp at 60fps.
 */
function svgPattern(inner: string, color: string): string {
  const s = MATCH_THEME_PATTERN_TILE_SIZE;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export const MATCH_THEMES: readonly MatchThemeMeta[] = [
  {
    id: 'forest',
    label: 'Las',
    title: 'Zaczarowany Las',
    voiceClipId: 'match_theme_forest',
    voiceText: 'Wkraczamy do Zaczarowanego Lasu! Powodzenia!',
    accent: '#2D6A4F',
    accentEdge: '#1E4A36',
    accentSoft: '#EBF5EE',
    badgeBg: '#E6F4EA',
    badgeBorder: '#7BB593',
    badgeText: '#1F513A',
    medallionGradient: 'linear-gradient(155deg, #2D7554 0%, #1F573D 58%, #153E2B 100%)',
    medallionText: '#FAF7EC',
    medallionSubtext: '#DCF2DE',
    medallionRing: '#1E4A36',
    medallionInnerBorder: 'rgba(220, 242, 222, 0.58)',
    medallionGlow: 'rgba(45, 117, 84, 0.48)',
    medallionAnimClass: 'animate-mt-sway',
    overlayGradient: 'linear-gradient(165deg, #FFFFFF 0%, #F1F9F2 56%, #E2F2E6 100%)',
    patternDataUri: svgPattern(
      `<path d="M26 52 C14 38 22 16 44 16 C44 36 36 50 26 52 Z" fill="#68BA7B" fill-opacity="0.38"/><path d="M26 52 L36 28"/><path d="M88 106 C88 84 126 84 126 106 Z" fill="#D95A4F" fill-opacity="0.34"/><rect x="99" y="106" width="16" height="18" rx="5" fill="#F2E4CC" fill-opacity="0.45"/><circle cx="106" cy="36" r="5" fill="#5EA872" fill-opacity="0.4"/><circle cx="38" cy="112" r="4" fill="#C99B2E" fill-opacity="0.45"/>`,
      '#1F543D'
    ),
    patternOpacity: 0.135,
    patternAnimClass: 'animate-mt-bg-forest',
    floorGroundColor: '#2E6B47',
    secondary: '#C99B2E',
    highlight: '#DDF2DC',
  },
  {
    id: 'magic',
    label: 'Magia',
    title: 'Magiczna Pracownia',
    voiceClipId: 'match_theme_magic',
    voiceText: 'Czas na Magiczną Pracownię! Niech sprzyja wam szczęście!',
    accent: '#5B3B96',
    accentEdge: '#3E266B',
    accentSoft: '#F3EEFC',
    badgeBg: '#F0E9FC',
    badgeBorder: '#A68ED6',
    badgeText: '#422873',
    medallionGradient: 'linear-gradient(150deg, #6A44B2 0%, #4C2C8A 55%, #2E185C 100%)',
    medallionText: '#FFF8E1',
    medallionSubtext: '#E9DFFF',
    medallionRing: '#3B2170',
    medallionInnerBorder: 'rgba(255, 226, 130, 0.65)',
    medallionGlow: 'rgba(91, 59, 150, 0.5)',
    medallionAnimClass: 'animate-mt-sparkle',
    overlayGradient: 'linear-gradient(165deg, #FFFFFF 0%, #F6F1FE 58%, #EAE0FC 100%)',
    patternDataUri: svgPattern(
      `<path d="M36 16 L40.5 29.5 L54 34 L40.5 38.5 L36 52 L31.5 38.5 L18 34 L31.5 29.5 Z" fill="#9E76E0" fill-opacity="0.38"/><path d="M108 82 A19 19 0 1 0 121 114 A14 14 0 1 1 108 82 Z" fill="#E6B83A" fill-opacity="0.45"/><circle cx="104" cy="34" r="5" fill="#7D5AC4" fill-opacity="0.38"/><circle cx="40" cy="110" r="6" fill="#E6B83A" fill-opacity="0.34"/>`,
      '#4E2E87'
    ),
    patternOpacity: 0.135,
    patternAnimClass: 'animate-mt-bg-magic',
    floorGroundColor: '#432A73',
    secondary: '#E2B43B',
    highlight: '#F6E6A8',
  },
  {
    id: 'space',
    label: 'Kosmos',
    title: 'Kosmiczna Podróż',
    voiceClipId: 'match_theme_space',
    voiceText: 'Zapnijcie pasy! Lecimy w Kosmiczną Podróż!',
    accent: '#1E4670',
    accentEdge: '#122E4D',
    accentSoft: '#EBF4FA',
    badgeBg: '#E6F2FA',
    badgeBorder: '#6EA8CC',
    badgeText: '#16385B',
    medallionGradient: 'radial-gradient(circle at 30% 24%, #2B629B 0%, #16375E 58%, #0C2038 100%)',
    medallionText: '#F4FAFF',
    medallionSubtext: '#BEE6FA',
    medallionRing: '#102A47',
    medallionInnerBorder: 'rgba(143, 224, 247, 0.52)',
    medallionGlow: 'rgba(30, 70, 112, 0.5)',
    medallionAnimClass: 'animate-mt-orbit',
    overlayGradient: 'linear-gradient(165deg, #FFFFFF 0%, #EFF6FC 56%, #DCECF8 100%)',
    patternDataUri: svgPattern(
      `<circle cx="44" cy="44" r="15" fill="#4FA6CE" fill-opacity="0.34"/><ellipse cx="44" cy="44" rx="28" ry="8.5" transform="rotate(-20 44 44)"/><path d="M108 92 L111.5 101.5 L121 105 L111.5 108.5 L108 118 L104.5 108.5 L95 105 L104.5 101.5 Z" fill="#E6B83A" fill-opacity="0.45"/><circle cx="110" cy="34" r="4.5" fill="#1E4670" fill-opacity="0.35"/><circle cx="34" cy="112" r="5" fill="#4FA6CE" fill-opacity="0.35"/>`,
      '#173D66'
    ),
    patternOpacity: 0.135,
    patternAnimClass: 'animate-mt-bg-space',
    floorGroundColor: '#5B6D82',
    secondary: '#EAB93D',
    highlight: '#D3F1FC',
  },
  {
    id: 'robots',
    label: 'Roboty',
    title: 'Fabryka Robotów',
    voiceClipId: 'match_theme_robots',
    voiceText: 'Bip, bop! Zaczyna się Fabryka Robotów!',
    accent: '#2B5B64',
    accentEdge: '#1C3F46',
    accentSoft: '#EBF4F5',
    badgeBg: '#E6F2F4',
    badgeBorder: '#7BAEB6',
    badgeText: '#1E454C',
    medallionGradient:
      'linear-gradient(135deg, #E8F2F4 0%, #C2DADF 44%, #95BCC4 72%, #B9D4DA 100%)',
    medallionText: '#102C32',
    medallionSubtext: '#1C444C',
    medallionRing: '#2B5B64',
    medallionInnerBorder: 'rgba(28, 63, 70, 0.55)',
    medallionGlow: 'rgba(43, 91, 100, 0.42)',
    medallionAnimClass: 'animate-mt-gear-step',
    overlayGradient: 'linear-gradient(165deg, #FFFFFF 0%, #EFF5F6 56%, #DFECEE 100%)',
    patternDataUri: svgPattern(
      `<circle cx="40" cy="40" r="15" fill="#84B8C2" fill-opacity="0.32"/><circle cx="40" cy="40" r="5.5" fill="#FFFFFF" fill-opacity="0.5"/><path d="M40 16 V23 M40 57 V64 M16 40 H23 M57 40 H64 M23 23 L28 28 M52 52 L57 57 M57 23 L52 28 M28 52 L23 57"/><rect x="90" y="92" width="32" height="26" rx="7" fill="#5D9AA6" fill-opacity="0.32"/><circle cx="100" cy="104" r="3" fill="#D08346" fill-opacity="0.65"/><circle cx="112" cy="104" r="3" fill="#D08346" fill-opacity="0.65"/><path d="M106 92 V82"/><circle cx="106" cy="79" r="3" fill="#D08346" fill-opacity="0.55"/><circle cx="38" cy="112" r="5" fill="#D08346" fill-opacity="0.4"/>`,
      '#214B54'
    ),
    patternOpacity: 0.14,
    patternAnimClass: 'animate-mt-bg-robots',
    floorGroundColor: '#456B73',
    secondary: '#D08346',
    highlight: '#CDEBE9',
  },
  {
    id: 'pirates',
    label: 'Piraci',
    title: 'Wyspa Skarbów',
    voiceClipId: 'match_theme_pirates',
    voiceText: 'Ahoj! Płyniemy na Wyspę Skarbów!',
    accent: '#7A4B1D',
    accentEdge: '#543110',
    accentSoft: '#FAF2E8',
    badgeBg: '#F9EFE1',
    badgeBorder: '#C79B68',
    badgeText: '#5B3510',
    medallionGradient: 'linear-gradient(155deg, #F7E1B2 0%, #E0B572 56%, #C48A3B 100%)',
    medallionText: '#2E1703',
    medallionSubtext: '#3B1E06',
    medallionRing: '#693B10',
    medallionInnerBorder: 'rgba(84, 49, 16, 0.56)',
    medallionGlow: 'rgba(181, 118, 39, 0.46)',
    medallionAnimClass: 'animate-mt-wave',
    overlayGradient: 'linear-gradient(165deg, #FFFFFF 0%, #FCF6EC 56%, #F4E7D1 100%)',
    patternDataUri: svgPattern(
      `<circle cx="42" cy="42" r="17" fill="#E3B364" fill-opacity="0.34"/><path d="M42 20 L48 42 L42 64 L36 42 Z" fill="#C97336" fill-opacity="0.48"/><path d="M22 42 L42 37 L62 42 L42 47 Z" fill="#3182A8" fill-opacity="0.38"/><path d="M84 110 Q96 96 108 110 T132 110"/><circle cx="108" cy="36" r="6" fill="#C98A32" fill-opacity="0.38"/><path d="M36 104 L44 112 M44 104 L36 112"/>`,
      '#6E3E12'
    ),
    patternOpacity: 0.145,
    patternAnimClass: 'animate-mt-bg-pirates',
    floorGroundColor: '#D4A564',
    secondary: '#3182A8',
    highlight: '#FCE7B2',
  },
  {
    id: 'ocean',
    label: 'Rafa',
    title: 'Podwodna Rafa',
    voiceClipId: 'match_theme_ocean',
    voiceText: 'Zanurzamy się! Przed wami Podwodna Rafa!',
    accent: '#0E6B78',
    accentEdge: '#094B54',
    accentSoft: '#E8F7F9',
    badgeBg: '#E4F6F8',
    badgeBorder: '#69B8C2',
    badgeText: '#0A515B',
    medallionGradient: 'linear-gradient(155deg, #0E7785 0%, #0A5F6D 54%, #07444F 100%)',
    medallionText: '#F4FEFF',
    medallionSubtext: '#E3FBFE',
    medallionRing: '#094B54',
    medallionInnerBorder: 'rgba(211, 246, 250, 0.58)',
    medallionGlow: 'rgba(14, 128, 143, 0.48)',
    medallionAnimClass: 'animate-mt-float',
    overlayGradient: 'linear-gradient(165deg, #FFFFFF 0%, #EEF9FA 56%, #DCF1F4 100%)',
    patternDataUri: svgPattern(
      `<circle cx="38" cy="40" r="13" fill="#6FD1DA" fill-opacity="0.38"/><circle cx="58" cy="24" r="6" fill="#8AE0E8" fill-opacity="0.42"/><path d="M84 106 C88 82 124 82 128 106 C118 118 94 118 84 106 Z" fill="#E88D7F" fill-opacity="0.42"/><path d="M106 88 V114"/><circle cx="110" cy="38" r="8" fill="#6FD1DA" fill-opacity="0.3"/><circle cx="36" cy="110" r="5" fill="#E88D7F" fill-opacity="0.35"/>`,
      '#095661'
    ),
    patternOpacity: 0.135,
    patternAnimClass: 'animate-mt-bg-ocean',
    floorGroundColor: '#D9C096',
    secondary: '#E67A6E',
    highlight: '#FDF4EB',
  },
  {
    id: 'winter',
    label: 'Zima',
    title: 'Kraina Śniegu',
    voiceClipId: 'match_theme_winter',
    voiceText: 'Brr, jak magicznie! Gramy w Krainie Śniegu!',
    accent: '#2D5F8A',
    accentEdge: '#1D4161',
    accentSoft: '#EEF5FB',
    badgeBg: '#E9F2FB',
    badgeBorder: '#8DB5D8',
    badgeText: '#1F486B',
    medallionGradient: 'radial-gradient(circle at 32% 24%, #FFFFFF 0%, #DCEEFB 52%, #A9CBE8 100%)',
    medallionText: '#112E4A',
    medallionSubtext: '#1E466C',
    medallionRing: '#2D5F8A',
    medallionInnerBorder: 'rgba(45, 95, 138, 0.5)',
    medallionGlow: 'rgba(116, 168, 214, 0.52)',
    medallionAnimClass: 'animate-mt-spin-slow',
    overlayGradient: 'linear-gradient(165deg, #FFFFFF 0%, #F1F7FC 56%, #E1EEF8 100%)',
    patternDataUri: svgPattern(
      `<path d="M40 16 V64 M16 40 H64 M23 23 L57 57 M57 23 L23 57"/><circle cx="40" cy="40" r="7" fill="#7AB3DE" fill-opacity="0.45"/><path d="M108 86 L118 104 L108 122 L98 104 Z" fill="#6DA7D6" fill-opacity="0.42"/><circle cx="110" cy="34" r="6" fill="#6DA7D6" fill-opacity="0.38"/><circle cx="36" cy="112" r="5" fill="#467FAF" fill-opacity="0.34"/>`,
      '#204E78'
    ),
    patternOpacity: 0.15,
    patternAnimClass: 'animate-mt-bg-winter',
    floorGroundColor: '#CFE5F7',
    secondary: '#9FB6C8',
    highlight: '#EDF6FF',
  },
  {
    id: 'sweets',
    label: 'Cukiernia',
    title: 'Słodka Cukiernia',
    voiceClipId: 'match_theme_sweets',
    voiceText: 'Mmm, jak słodko! Witamy w Cukierni!',
    accent: '#9E3A64',
    accentEdge: '#732445',
    accentSoft: '#FDF0F5',
    badgeBg: '#FCEBF2',
    badgeBorder: '#DE92B2',
    badgeText: '#7D284B',
    medallionGradient: 'linear-gradient(155deg, #FFF2F7 0%, #F9C3DA 52%, #EB98BC 100%)',
    medallionText: '#54122F',
    medallionSubtext: '#6A1C3E',
    medallionRing: '#9E3A64',
    medallionInnerBorder: 'rgba(158, 58, 100, 0.5)',
    medallionGlow: 'rgba(223, 123, 163, 0.48)',
    medallionAnimClass: 'animate-mt-pulse-soft',
    overlayGradient: 'linear-gradient(165deg, #FFFFFF 0%, #FEF2F7 56%, #FBE2EC 100%)',
    patternDataUri: svgPattern(
      `<path d="M22 44 C20 26 58 26 56 44 Z" fill="#E36E9E" fill-opacity="0.48"/><rect x="27" y="44" width="24" height="17" rx="5" fill="#CF9251" fill-opacity="0.4"/><circle cx="39" cy="24" r="5" fill="#C9335E" fill-opacity="0.58"/><circle cx="106" cy="102" r="14" fill="#E36E9E" fill-opacity="0.42"/><circle cx="106" cy="102" r="5" fill="#FFFFFF" fill-opacity="0.7"/><line x1="94" y1="30" x2="112" y2="24" stroke="#C98A18" stroke-width="4.2"/><line x1="28" y1="108" x2="46" y2="116" stroke="#2D96AE" stroke-width="4.2"/><circle cx="114" cy="48" r="4.5" fill="#C9335E" fill-opacity="0.45"/>`,
      '#8C2450'
    ),
    patternOpacity: 0.155,
    patternAnimClass: 'animate-mt-bg-sweets',
    floorGroundColor: '#ED9EC0',
    secondary: '#C98A42',
    highlight: '#FFF4DE',
  },
  {
    id: 'dragons',
    label: 'Smoki',
    title: 'Kraina Smoków',
    voiceClipId: 'match_theme_dragons',
    voiceText: 'Uwaga, gorąco! Wchodzimy do Krainy Smoków!',
    accent: '#9B3F14',
    accentEdge: '#6E2A0B',
    accentSoft: '#FDF1E8',
    badgeBg: '#FCECE0',
    badgeBorder: '#E09B6A',
    badgeText: '#7A300C',
    medallionGradient: 'linear-gradient(155deg, #B23811 0%, #94290E 56%, #6B1A08 100%)',
    medallionText: '#FFF9EB',
    medallionSubtext: '#FFF1CC',
    medallionRing: '#5C1808',
    medallionInnerBorder: 'rgba(255, 206, 112, 0.65)',
    medallionGlow: 'rgba(209, 77, 25, 0.5)',
    medallionAnimClass: 'animate-mt-ember',
    overlayGradient: 'linear-gradient(165deg, #FFFFFF 0%, #FEF4EB 56%, #FBE4CF 100%)',
    patternDataUri: svgPattern(
      `<path d="M40 60 C24 54 24 34 40 18 C56 34 56 54 40 60 Z" fill="#E66927" fill-opacity="0.45"/><path d="M40 54 C32 50 32 40 40 30 C48 40 48 50 40 54 Z" fill="#F2B83B" fill-opacity="0.55" stroke="none"/><path d="M84 108 A16 16 0 0 0 116 108" fill="#D97336" fill-opacity="0.28"/><circle cx="108" cy="36" r="5.5" fill="#E66927" fill-opacity="0.44"/><circle cx="34" cy="112" r="4.5" fill="#F2B83B" fill-opacity="0.46"/>`,
      '#8A2D09'
    ),
    patternOpacity: 0.135,
    patternAnimClass: 'animate-mt-bg-dragons',
    floorGroundColor: '#4A3936',
    secondary: '#F2B83B',
    highlight: '#FFE6B0',
  },
  {
    id: 'meadow',
    label: 'Łąka',
    title: 'Słoneczna Łąka',
    voiceClipId: 'match_theme_meadow',
    voiceText: 'Słoneczny dzień! Czas na grę na Łące!',
    accent: '#486E1E',
    accentEdge: '#314C12',
    accentSoft: '#F6FBE9',
    badgeBg: '#F1F9DF',
    badgeBorder: '#A3C56B',
    badgeText: '#375614',
    medallionGradient: 'radial-gradient(circle at 35% 28%, #FFFBE0 0%, #FCE068 56%, #F0C02F 100%)',
    medallionText: '#3B2A00',
    medallionSubtext: '#364A0A',
    medallionRing: '#486E1E',
    medallionInnerBorder: 'rgba(72, 110, 30, 0.52)',
    medallionGlow: 'rgba(240, 192, 47, 0.5)',
    medallionAnimClass: 'animate-mt-sun-turn',
    overlayGradient: 'linear-gradient(165deg, #FFFFFF 0%, #FCFAEA 56%, #F4F2D1 100%)',
    patternDataUri: svgPattern(
      `<circle cx="40" cy="24" r="8" fill="#82BA48" fill-opacity="0.3"/><circle cx="40" cy="56" r="8" fill="#82BA48" fill-opacity="0.3"/><circle cx="24" cy="40" r="8" fill="#82BA48" fill-opacity="0.3"/><circle cx="56" cy="40" r="8" fill="#82BA48" fill-opacity="0.3"/><circle cx="40" cy="40" r="8.5" fill="#D99B16" fill-opacity="0.58"/><path d="M92 114 C86 96 98 84 116 90 C112 106 102 114 92 114 Z" fill="#6EA83A" fill-opacity="0.42"/><circle cx="112" cy="34" r="6" fill="#D99B16" fill-opacity="0.45"/><circle cx="32" cy="112" r="4.5" fill="#6EA83A" fill-opacity="0.42"/>`,
      '#3A5C15'
    ),
    patternOpacity: 0.15,
    patternAnimClass: 'animate-mt-bg-meadow',
    floorGroundColor: '#5DA63A',
    secondary: '#F2C138',
    highlight: '#FFF6D4',
  },
  {
    id: 'music',
    label: 'Koncert',
    title: 'Wielki Koncert',
    voiceClipId: 'match_theme_music',
    voiceText: 'Kurtyna w górę! Zaczynamy Wielki Koncert!',
    accent: '#7D243C',
    accentEdge: '#571628',
    accentSoft: '#FAF0F3',
    badgeBg: '#F9E8ED',
    badgeBorder: '#CC899B',
    badgeText: '#62192D',
    medallionGradient:
      'radial-gradient(circle at 50% 50%, #4E1626 0%, #3A111D 46%, #2A2227 52%, #3D3138 66%, #261F24 78%, #342A30 100%)',
    medallionText: '#FFEBB0',
    medallionSubtext: '#F7DCE2',
    medallionRing: '#7D243C',
    medallionInnerBorder: 'rgba(242, 193, 56, 0.72)',
    medallionGlow: 'rgba(125, 36, 60, 0.48)',
    medallionAnimClass: 'animate-mt-beat',
    overlayGradient: 'linear-gradient(165deg, #FFFFFF 0%, #FCF3F5 56%, #F6E2E7 100%)',
    patternDataUri: svgPattern(
      `<circle cx="28" cy="54" r="8" fill="#E0B034" fill-opacity="0.5"/><path d="M36 54 V24 L60 18 V46"/><circle cx="52" cy="46" r="8" fill="#E0B034" fill-opacity="0.5"/><circle cx="106" cy="104" r="19" fill="#5E2939" fill-opacity="0.3"/><circle cx="106" cy="104" r="7" fill="#E0B034" fill-opacity="0.48"/><circle cx="112" cy="34" r="5" fill="#7D243C" fill-opacity="0.38"/>`,
      '#6E1D33'
    ),
    patternOpacity: 0.13,
    patternAnimClass: 'animate-mt-bg-music',
    floorGroundColor: '#5E2434',
    secondary: '#E2B43B',
    highlight: '#FCEBC4',
  },
  {
    id: 'circus',
    label: 'Cyrk',
    title: 'Wesoły Cyrk',
    voiceClipId: 'match_theme_circus',
    voiceText: 'Fanfary dla kotków! Zapraszamy do Wesołego Cyrku!',
    accent: '#A82626',
    accentEdge: '#781818',
    accentSoft: '#FDF0EE',
    badgeBg: '#FCEBE8',
    badgeBorder: '#E0908A',
    badgeText: '#851C1C',
    medallionGradient:
      'repeating-conic-gradient(from 0deg, #D93832 0deg 22.5deg, #FFF7EC 22.5deg 45deg)',
    medallionDiscBg: 'radial-gradient(circle, #FFFBF3 0%, #FFF2E6 100%)',
    medallionText: '#7D1212',
    medallionSubtext: '#8C1B1B',
    medallionRing: '#8F1919',
    medallionInnerBorder: 'rgba(168, 38, 38, 0.65)',
    medallionGlow: 'rgba(217, 56, 50, 0.44)',
    medallionAnimClass: 'animate-mt-marquee',
    overlayGradient: 'linear-gradient(165deg, #FFFFFF 0%, #FEF5F0 56%, #FBE5DC 100%)',
    patternDataUri: svgPattern(
      `<path d="M18 30 H62 L40 54 Z" fill="#E0463E" fill-opacity="0.42"/><circle cx="18" cy="30" r="3.5" fill="#F2BE32" fill-opacity="0.58"/><circle cx="62" cy="30" r="3.5" fill="#F2BE32" fill-opacity="0.58"/><path d="M86 116 L106 86 L126 116 Z" fill="#E0463E" fill-opacity="0.34"/><path d="M106 86 V116"/><path d="M110 26 L113 33 L120 35 L113 37 L110 44 L107 37 L100 35 L107 33 Z" fill="#F2BE32" fill-opacity="0.52"/><circle cx="36" cy="108" r="5" fill="#F2BE32" fill-opacity="0.46"/>`,
      '#941E1E'
    ),
    patternOpacity: 0.14,
    patternAnimClass: 'animate-mt-bg-circus',
    floorGroundColor: '#C4342F',
    secondary: '#E8B238',
    highlight: '#FFF6E0',
  },
];

export const MATCH_THEME_BY_ID: Record<MatchThemeId, MatchThemeMeta> = MATCH_THEMES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<MatchThemeId, MatchThemeMeta>
);

export const ALL_MATCH_THEME_IDS: MatchThemeId[] = MATCH_THEMES.map((t) => t.id);
const VALID_THEME_SET = new Set<string>(ALL_MATCH_THEME_IDS);

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Pure Fisher-Yates refill keeping `recentIds` away from the front of the fresh deck
 * so no theme repeats right across a 12-match reshuffle boundary.
 */
export function buildFreshMatchThemeDeckAvoidingRecent(
  allIds: readonly MatchThemeId[],
  recentIds: readonly string[],
  existingBag: readonly string[] = []
): MatchThemeId[] {
  const existingSet = new Set(existingBag);
  const recentSet = new Set(recentIds);
  const remainingPool = allIds.filter((id) => !existingSet.has(id));
  const nonRecent = shuffle(remainingPool.filter((id) => !recentSet.has(id)));
  const recent = shuffle(remainingPool.filter((id) => recentSet.has(id)));
  return [...nonRecent, ...recent];
}

function sanitizeMatchThemesDeck(deck: PersistentDeck | null | undefined): PersistentDeck {
  const seen = new Set<string>();
  const bag: string[] = [];
  if (Array.isArray(deck?.bag)) {
    for (const id of deck.bag) {
      if (typeof id === 'string' && VALID_THEME_SET.has(id) && !seen.has(id)) {
        seen.add(id);
        bag.push(id);
      }
    }
  }
  const seenRecent = new Set<string>();
  const recentIds: string[] = [];
  if (Array.isArray(deck?.recentIds)) {
    for (const id of deck.recentIds) {
      if (typeof id === 'string' && VALID_THEME_SET.has(id) && !seenRecent.has(id)) {
        seenRecent.add(id);
        recentIds.push(id);
      }
    }
  }
  return { bag, recentIds: recentIds.slice(-RECENT_LIMIT) };
}

/** Pure helper drawing 1 unique matchThemeId from a deck state. */
export function drawMatchThemeIdFromDeck(
  rawDeck: PersistentDeck | null | undefined
): { themeId: MatchThemeId; nextDeck: PersistentDeck } {
  const sanitized = sanitizeMatchThemesDeck(rawDeck);
  let bag = [...sanitized.bag];
  let recentIds = [...sanitized.recentIds];

  if (bag.length === 0) {
    bag = buildFreshMatchThemeDeckAvoidingRecent(ALL_MATCH_THEME_IDS, recentIds);
  }

  const themeId = bag.shift() as MatchThemeId;
  recentIds = [...recentIds.filter((id) => id !== themeId), themeId].slice(-RECENT_LIMIT);

  return {
    themeId,
    nextDeck: { bag, recentIds },
  };
}

/** Persistent global draw stored in localStorage alongside other persistent decks. */
export function drawMatchThemeId(): MatchThemeId {
  const current = loadPersistentMatchThemesDeck();
  const { themeId, nextDeck } = drawMatchThemeIdFromDeck(current);
  savePersistentMatchThemesDeck(nextDeck);
  return themeId;
}

/** Compact 24x24 inline SVG icon for the header pill beside "Runda N". */
export function MatchThemeIcon({
  themeId,
  className = 'w-3.5 h-3.5',
}: {
  themeId: MatchThemeId;
  className?: string;
}) {
  const meta = MATCH_THEME_BY_ID[themeId];
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke={meta.accent}
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {themeId === 'forest' && (
        <>
          <path d="M5 18 C4 10 10 5 19 5 C19 14 14 19 5 18 Z" fill="#88CF96" />
          <path d="M5 18 L14 10" />
        </>
      )}
      {themeId === 'magic' && (
        <path
          d="M12 3 L14.4 9.6 L21 12 L14.4 14.4 L12 21 L9.6 14.4 L3 12 L9.6 9.6 Z"
          fill="#F4D35E"
        />
      )}
      {themeId === 'space' && (
        <>
          <circle cx="12" cy="12" r="5" fill="#7AC8E8" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.2" transform="rotate(-22 12 12)" />
        </>
      )}
      {themeId === 'robots' && (
        <>
          <circle cx="12" cy="12" r="6" fill="#B6D3D8" />
          <circle cx="12" cy="12" r="2.2" fill="#FFFFFF" />
          <path d="M12 3 V6 M12 18 V21 M3 12 H6 M18 12 H21" />
        </>
      )}
      {themeId === 'pirates' && (
        <>
          <circle cx="12" cy="12" r="8" fill="#F6DC9E" />
          <path d="M12 6 L14.2 12 L12 18 L9.8 12 Z" fill="#C97C28" />
        </>
      )}
      {themeId === 'ocean' && (
        <>
          <path d="M4 16 C5 8 19 8 20 16 C17 19 7 19 4 16 Z" fill="#8ADCE2" />
          <path d="M12 10 V18 M8 11 L10 18 M16 11 L14 18" />
        </>
      )}
      {themeId === 'winter' && (
        <>
          <path d="M12 3 V21 M3 12 H21 M6 6 L18 18 M18 6 L6 18" />
          <circle cx="12" cy="12" r="2.2" fill="#DCEEFB" />
        </>
      )}
      {themeId === 'sweets' && (
        <>
          <path d="M5 13 C5 8 19 8 19 13 Z" fill="#F4A6C5" />
          <rect x="7" y="13" width="10" height="7" rx="2" fill="#E8BE88" />
          <circle cx="12" cy="6.5" r="2" fill="#D94D72" />
        </>
      )}
      {themeId === 'dragons' && (
        <>
          <path d="M12 20 C6 18 6 11 12 4 C18 11 18 18 12 20 Z" fill="#F59B42" />
          <path d="M12 18 C9.5 16.5 9.5 13 12 10 C14.5 13 14.5 16.5 12 18 Z" fill="#FFE07D" stroke="none" />
        </>
      )}
      {themeId === 'meadow' && (
        <>
          <circle cx="12" cy="7" r="3" fill="#FFFFFF" />
          <circle cx="12" cy="17" r="3" fill="#FFFFFF" />
          <circle cx="7" cy="12" r="3" fill="#FFFFFF" />
          <circle cx="17" cy="12" r="3" fill="#FFFFFF" />
          <circle cx="12" cy="12" r="3.4" fill="#F4C430" />
        </>
      )}
      {themeId === 'music' && (
        <>
          <circle cx="8" cy="17" r="3" fill="#E2B43B" />
          <circle cx="17" cy="15" r="3" fill="#E2B43B" />
          <path d="M11 17 V6 L20 4 V15" />
        </>
      )}
      {themeId === 'circus' && (
        <>
          <path d="M4 19 L12 5 L20 19 Z" fill="#F4B2A6" />
          <path d="M12 5 L12 19 M8 19 L12 5 L16 19" />
          <circle cx="12" cy="4.5" r="1.5" fill="#F2C138" />
        </>
      )}
    </svg>
  );
}

/**
 * Distinct, bold inline SVG icon (26-28px) displayed INSIDE the "2 PARY / Szansa" button.
 * Thick rounded silhouette clearly balanced above "2 PARY" and "Szansa" for every theme.
 */
export function MatchThemeMedallionIcon({
  themeId,
  className = 'w-[26px] h-[26px] sm:w-[28px] sm:h-[28px]',
}: {
  themeId: MatchThemeId;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={className}
      fill="none"
      stroke={INK}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
    >
      {themeId === 'forest' && (
        <>
          <path d="M5 23 C4 12 12 4 23 4 C23 15 16 23 5 23 Z" fill="#8BE09A" stroke="#0F2E1E" />
          <path d="M5 23 L17 11" stroke="#0F2E1E" strokeWidth="2.2" />
        </>
      )}
      {themeId === 'magic' && (
        <>
          <path
            d="M16.5 3 A10.5 10.5 0 1 0 23 21.5 A8.2 8.2 0 1 1 16.5 3 Z"
            fill="#FFE066"
            stroke="#2D1559"
          />
          <path
            d="M21.5 3.5 L22.6 6.4 L25.5 7.5 L22.6 8.6 L21.5 11.5 L20.4 8.6 L17.5 7.5 L20.4 6.4 Z"
            fill="#FFF7C2"
            stroke="#2D1559"
            strokeWidth="1.6"
          />
        </>
      )}
      {themeId === 'space' && (
        <>
          <path
            d="M14 2 C19 6.5 20.5 13 19.2 18.5 H8.8 C7.5 13 9 6.5 14 2 Z"
            fill="#EAF6FF"
            stroke="#0A1E36"
          />
          <path d="M8.8 14 L4.8 19.5 H9 M19.2 14 L23.2 19.5 H19" fill="#F26E5B" stroke="#0A1E36" />
          <circle cx="14" cy="11.5" r="2.8" fill="#70CDF0" stroke="#0A1E36" strokeWidth="2" />
          <path d="M11 21 L14 26 L17 21 Z" fill="#FFD14D" stroke="#0A1E36" strokeWidth="1.9" />
        </>
      )}
      {themeId === 'robots' && (
        <>
          <line x1="14" y1="8" x2="14" y2="4" stroke="#102C32" />
          <circle cx="14" cy="3.5" r="2.2" fill="#F2A43A" stroke="#102C32" strokeWidth="1.9" />
          <rect x="4.5" y="8" width="19" height="15.5" rx="4.5" fill="#5DA6B3" stroke="#102C32" />
          <circle cx="10.5" cy="14.5" r="2.3" fill="#FFF9D6" stroke="#102C32" strokeWidth="1.8" />
          <circle cx="17.5" cy="14.5" r="2.3" fill="#FFF9D6" stroke="#102C32" strokeWidth="1.8" />
          <line x1="10" y1="19.5" x2="18" y2="19.5" stroke="#FFF9D6" strokeWidth="2.1" />
        </>
      )}
      {themeId === 'pirates' && (
        <>
          <circle cx="14" cy="5.8" r="3" fill="#F7D560" stroke="#3A1F05" />
          <path d="M14 9 V24 M7.5 12 H20.5" stroke="#3A1F05" strokeWidth="2.8" />
          <path d="M5.5 16.5 C5.5 22.5 10 24.5 14 24.5 C18 24.5 22.5 22.5 22.5 16.5" stroke="#3A1F05" strokeWidth="2.8" />
        </>
      )}
      {themeId === 'ocean' && (
        <>
          <path d="M3 18.5 C3 6 25 6 25 18.5 C20.5 24 7.5 24 3 18.5 Z" fill="#FFB9AA" stroke="#063942" />
          <path d="M14 8.5 V22 M8.5 10.5 L10.8 21.5 M19.5 10.5 L17.2 21.5" stroke="#A6463B" strokeWidth="1.9" />
          <circle cx="14" cy="16.8" r="3" fill="#FFFFFF" stroke="#063942" strokeWidth="2" />
        </>
      )}
      {themeId === 'winter' && (
        <>
          <path d="M14 2 V26 M3.6 8 L24.4 20 M24.4 8 L3.6 20" stroke="#112E4A" strokeWidth="2.8" />
          <circle cx="14" cy="14" r="3.4" fill="#FFFFFF" stroke="#112E4A" strokeWidth="2.2" />
          <path d="M10.5 6 L14 9 L17.5 6 M10.5 22 L14 19 L17.5 22" stroke="#112E4A" strokeWidth="2.1" />
        </>
      )}
      {themeId === 'sweets' && (
        <>
          <path d="M4.5 14.5 C3.5 8.5 9.5 7 11.2 8.5 C11.2 5 16.8 5 16.8 8.5 C18.5 7 24.5 8.5 23.5 14.5 Z" fill="#FFFFFF" stroke="#54122F" />
          <path d="M6.8 14.5 L9.2 24.5 H18.8 L21.2 14.5 Z" fill="#E8B27A" stroke="#54122F" />
          <circle cx="14" cy="5.2" r="3" fill="#DC3B65" stroke="#54122F" strokeWidth="1.9" />
          <circle cx="10.2" cy="11.5" r="1.2" fill="#F2BE32" stroke="none" />
          <circle cx="17.8" cy="11.5" r="1.2" fill="#5CB5D9" stroke="none" />
        </>
      )}
      {themeId === 'dragons' && (
        <>
          <path
            d="M14 26 C5.5 23.5 4.5 14 10 8.5 C11.2 5.5 12.8 3 14 2 C16.8 5.5 18 8.2 18.6 9.8 C23.5 14.5 22.5 23.5 14 26 Z"
            fill="#FFAD3B"
            stroke="#3B0E03"
          />
          <path
            d="M14 22.5 C10 21 10 16 14 11.5 C18 16 18 21 14 22.5 Z"
            fill="#FFF4AD"
            stroke="none"
          />
        </>
      )}
      {themeId === 'meadow' && (
        <>
          <circle cx="14" cy="6.8" r="4.3" fill="#FFFFFF" stroke="#3B2A00" strokeWidth="2.1" />
          <circle cx="14" cy="21.2" r="4.3" fill="#FFFFFF" stroke="#3B2A00" strokeWidth="2.1" />
          <circle cx="6.8" cy="14" r="4.3" fill="#FFFFFF" stroke="#3B2A00" strokeWidth="2.1" />
          <circle cx="21.2" cy="14" r="4.3" fill="#FFFFFF" stroke="#3B2A00" strokeWidth="2.1" />
          <circle cx="14" cy="14" r="4.8" fill="#F99F1B" stroke="#3B2A00" strokeWidth="2.1" />
        </>
      )}
      {themeId === 'music' && (
        <>
          <path d="M10.2 20 V6.2 L21.8 3.5 V16.8" stroke="#FFE680" strokeWidth="3" />
          <circle cx="7.2" cy="20" r="4" fill="#F5C74F" stroke="#261018" strokeWidth="2.1" />
          <circle cx="18.8" cy="16.8" r="4" fill="#F5C74F" stroke="#261018" strokeWidth="2.1" />
        </>
      )}
      {themeId === 'circus' && (
        <path
          d="M14 2 L17.7 9.4 L25.8 10.6 L19.9 16.3 L21.3 24.4 L14 20.6 L6.7 24.4 L8.1 16.3 L2.2 10.6 L10.3 9.4 Z"
          fill="#F6C83A"
          stroke="#5E0E0E"
          strokeWidth="2.3"
        />
      )}
    </svg>
  );
}

/** Rich 120x120 inline SVG emblem displayed inside MatchThemeOverlay (96-112px). */
export function MatchThemeEmblem({
  themeId,
  className = 'w-[104px] h-[104px]',
}: {
  themeId: MatchThemeId;
  className?: string;
}) {
  const meta = MATCH_THEME_BY_ID[themeId];
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      fill="none"
      stroke={INK}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="50" fill={meta.highlight} stroke={meta.accent} strokeWidth="3.5" />
      <circle cx="60" cy="60" r="42" fill="none" stroke={meta.accent} strokeWidth="1.5" strokeDasharray="4 6" opacity="0.45" />

      {themeId === 'forest' && (
        <>
          <path d="M32 68 C22 48 34 32 52 38 C50 54 42 66 32 68 Z" fill="#77C389" />
          <path d="M88 68 C98 48 86 32 68 38 C70 54 78 66 88 68 Z" fill="#5EA872" />
          <path d="M36 62 L46 44 M84 62 L74 44" strokeWidth="2.2" />
          <rect x="50" y="64" width="20" height="26" rx="8" fill="#FFF7E8" />
          <path d="M34 68 C34 44 86 44 86 68 Z" fill="#DE6358" />
          <circle cx="50" cy="57" r="4.5" fill="#FFF9EC" stroke="none" />
          <circle cx="66" cy="52" r="3.5" fill="#FFF9EC" stroke="none" />
          <circle cx="72" cy="61" r="3" fill="#FFF9EC" stroke="none" />
          <path d="M60 20 L62.5 27 L69.5 29 L62.5 31 L60 38 L57.5 31 L50.5 29 L57.5 27 Z" fill="#F4C74F" strokeWidth="2.2" />
        </>
      )}

      {themeId === 'magic' && (
        <>
          <path d="M66 28 A26 26 0 1 0 84 74 A20 20 0 1 1 66 28 Z" fill="#F6D565" />
          <path d="M38 86 L74 48" stroke="#5B3B96" strokeWidth="6" />
          <path d="M38 86 L74 48" stroke="#9B7AD6" strokeWidth="2.5" />
          <path d="M76 34 L79 42 L87 45 L79 48 L76 56 L73 48 L65 45 L73 42 Z" fill="#FFE680" strokeWidth="2.4" />
          <path d="M36 42 L38 47 L43 49 L38 51 L36 56 L34 51 L29 49 L34 47 Z" fill="#C9B2F4" strokeWidth="2" />
          <circle cx="88" cy="68" r="3.5" fill="#F6D565" strokeWidth="2" />
          <circle cx="48" cy="30" r="2.8" fill="#FFFFFF" strokeWidth="2" />
        </>
      )}

      {themeId === 'space' && (
        <>
          <path d="M22 68 A40 13 -20 0 1 98 48" stroke="#1E4670" strokeWidth="4" />
          <circle cx="60" cy="60" r="25" fill="#5CB5D9" />
          <path d="M40 52 Q54 46 68 50 M42 68 Q60 76 80 64" stroke="#8FE0F7" strokeWidth="3.5" fill="none" />
          <path d="M98 48 A40 13 -20 0 1 22 68" stroke="#F4C74F" strokeWidth="4.5" />
          <path d="M88 26 L90.2 31.8 L96 34 L90.2 36.2 L88 42 L85.8 36.2 L80 34 L85.8 31.8 Z" fill="#FFE07D" strokeWidth="2" />
          <circle cx="32" cy="34" r="3" fill="#FFFFFF" strokeWidth="2" />
          <circle cx="84" cy="86" r="2.5" fill="#F4C74F" strokeWidth="2" />
        </>
      )}

      {themeId === 'robots' && (
        <>
          <circle cx="60" cy="60" r="30" fill="#A9C8CE" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <rect
              key={deg}
              x="54"
              y="22"
              width="12"
              height="10"
              rx="2.5"
              fill="#D08346"
              strokeWidth="2.4"
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="24" fill="#EEF6F7" />
          <rect x="42" y="47" width="36" height="28" rx="8" fill="#5D9AA6" />
          <line x1="60" y1="47" x2="60" y2="39" />
          <circle cx="60" cy="36" r="4" fill="#F2B83B" strokeWidth="2.2" />
          <circle cx="52" cy="59" r="4.2" fill="#FFF7D6" strokeWidth="2.2" />
          <circle cx="68" cy="59" r="4.2" fill="#FFF7D6" strokeWidth="2.2" />
          <rect x="52" y="67" width="16" height="4" rx="2" fill="#FFF7D6" strokeWidth="1.8" />
        </>
      )}

      {themeId === 'pirates' && (
        <>
          <circle cx="60" cy="54" r="28" fill="#FFF7E2" stroke="#7A4B1D" strokeWidth="4" />
          <circle cx="60" cy="54" r="22" fill="none" stroke="#C99B68" strokeWidth="1.8" strokeDasharray="3 4" />
          <path d="M60 28 L66 54 L60 80 L54 54 Z" fill="#DE6E3F" strokeWidth="2.4" />
          <path d="M34 54 L60 48 L86 54 L60 60 Z" fill="#3182A8" strokeWidth="2.4" />
          <circle cx="60" cy="54" r="5" fill="#F4C74F" strokeWidth="2.4" />
          <path d="M26 86 Q37 78 48 86 T70 86 T92 86" stroke="#3182A8" strokeWidth="4.5" fill="none" />
          <path d="M32 94 Q46 88 60 94 T88 94" stroke="#75BCD6" strokeWidth="3.5" fill="none" />
        </>
      )}

      {themeId === 'ocean' && (
        <>
          <path d="M28 74 C28 38 92 38 92 74 C82 88 38 88 28 74 Z" fill="#F7C4B8" />
          <path d="M60 42 V80 M44 47 L52 80 M76 47 L68 80 M34 60 L44 78 M86 60 L76 78" stroke="#C96457" strokeWidth="2.2" />
          <circle cx="60" cy="64" r="8" fill="#FFFFFF" stroke="#0E6B78" strokeWidth="2.6" />
          <circle cx="57.5" cy="61.5" r="2.2" fill="#D5F4F7" stroke="none" />
          <circle cx="34" cy="38" r="6" fill="#B6EDF2" stroke="#0E6B78" strokeWidth="2.2" />
          <circle cx="84" cy="34" r="7.5" fill="#B6EDF2" stroke="#0E6B78" strokeWidth="2.2" />
          <circle cx="48" cy="28" r="3.8" fill="#FFFFFF" stroke="#0E6B78" strokeWidth="2" />
        </>
      )}

      {themeId === 'winter' && (
        <>
          <g stroke="#2D5F8A" strokeWidth="4.2">
            <line x1="60" y1="22" x2="60" y2="98" />
            <line x1="22" y1="60" x2="98" y2="60" />
            <line x1="33" y1="33" x2="87" y2="87" />
            <line x1="87" y1="33" x2="33" y2="87" />
          </g>
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <path
              key={deg}
              d="M52 34 L60 41 L68 34"
              stroke="#2D5F8A"
              strokeWidth="3"
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="10" fill="#B8DCF8" stroke="#2D5F8A" strokeWidth="3" />
          <circle cx="60" cy="60" r="4" fill="#FFFFFF" stroke="none" />
        </>
      )}

      {themeId === 'sweets' && (
        <>
          <path d="M36 62 L43 90 H77 L84 62 Z" fill="#E8B982" />
          <path d="M48 64 L51 88 M60 64 V88 M72 64 L69 88" stroke="#B67E44" strokeWidth="2.2" />
          <path
            d="M32 62 C28 50 40 44 46 46 C46 32 74 32 74 46 C80 44 92 50 88 62 Z"
            fill="#F7B3CD"
          />
          <path d="M44 44 C48 34 72 34 76 44" stroke="#FFF6FA" strokeWidth="3" />
          <circle cx="60" cy="30" r="7.5" fill="#DC446B" />
          <circle cx="57.5" cy="27.5" r="2" fill="#FFD1DE" stroke="none" />
          <line x1="46" y1="53" x2="51" y2="50" stroke="#F4C74F" strokeWidth="3" />
          <line x1="68" y1="54" x2="74" y2="52" stroke="#5CB5D9" strokeWidth="3" />
          <line x1="56" y1="57" x2="62" y2="56" stroke="#78C287" strokeWidth="3" />
        </>
      )}

      {themeId === 'dragons' && (
        <>
          <path
            d="M60 92 C34 86 30 58 46 42 C48 32 54 24 60 20 C68 28 70 38 72 44 C88 58 84 86 60 92 Z"
            fill="#E86A2C"
          />
          <path
            d="M60 88 C44 82 42 62 54 50 C57 42 60 36 62 34 C68 42 74 54 74 68 C74 80 68 86 60 88 Z"
            fill="#F7B438"
            stroke="#9B3F14"
            strokeWidth="2.4"
          />
          <path
            d="M60 82 C52 78 52 66 60 56 C68 66 68 78 60 82 Z"
            fill="#FFF2A8"
            stroke="none"
          />
          <circle cx="34" cy="34" r="3.5" fill="#F7B438" stroke="#9B3F14" strokeWidth="2" />
          <circle cx="88" cy="38" r="4" fill="#F57A34" stroke="#9B3F14" strokeWidth="2" />
        </>
      )}

      {themeId === 'meadow' && (
        <>
          <path d="M36 82 C24 72 28 58 44 64 C44 74 42 80 36 82 Z" fill="#82BA48" />
          <path d="M84 82 C96 72 92 58 76 64 C76 74 78 80 84 82 Z" fill="#6FA43A" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="60"
              cy="34"
              rx="8.5"
              ry="15"
              fill="#FFFFFF"
              stroke="#486E1E"
              strokeWidth="2.4"
              transform={`rotate(${deg} 60 56)`}
            />
          ))}
          <circle cx="60" cy="56" r="14" fill="#F7C938" stroke="#9C6F00" strokeWidth="3" />
          <circle cx="55.5" cy="52" r="2.8" fill="#FFF4B5" stroke="none" />
        </>
      )}

      {themeId === 'music' && (
        <>
          <circle cx="54" cy="64" r="26" fill="#3B2E36" stroke="#7D243C" strokeWidth="3.5" />
          <circle cx="54" cy="64" r="18" fill="none" stroke="#6E5A66" strokeWidth="1.6" />
          <circle cx="54" cy="64" r="10" fill="#E8B93D" stroke="#571628" strokeWidth="2.2" />
          <circle cx="54" cy="64" r="3" fill="#FFF7E2" stroke="none" />
          <path d="M74 72 V34 L94 28 V64" stroke="#7D243C" strokeWidth="4.5" fill="none" />
          <path d="M74 42 L94 36" stroke="#7D243C" strokeWidth="4" />
          <circle cx="67" cy="72" r="7.5" fill="#F2C138" stroke="#571628" strokeWidth="2.5" />
          <circle cx="87" cy="64" r="7.5" fill="#F2C138" stroke="#571628" strokeWidth="2.5" />
        </>
      )}

      {themeId === 'circus' && (
        <>
          <path d="M26 70 L60 28 L94 70 Z" fill="#FFF7E8" stroke="#A82626" strokeWidth="3" />
          <path d="M40 70 L60 28 L80 70 Z" fill="#E05044" stroke="none" />
          <path d="M52 70 L60 28 L68 70 Z" fill="#FFF7E8" stroke="none" />
          <path d="M26 70 L60 28 L94 70 Z" fill="none" stroke="#A82626" strokeWidth="3.2" />
          <rect x="30" y="70" width="60" height="20" rx="3" fill="#FFF7E8" stroke="#A82626" strokeWidth="3" />
          <path d="M48 90 C48 76 72 76 72 90 Z" fill="#A82626" stroke="none" />
          <path d="M24 70 Q33 78 42 70 Q51 78 60 70 Q69 78 78 70 Q87 78 96 70" fill="#F4C438" stroke="#A82626" strokeWidth="2.5" />
          <line x1="60" y1="28" x2="60" y2="17" stroke="#A82626" strokeWidth="3" />
          <path d="M60 17 L76 22 L60 27 Z" fill="#F4C438" stroke="#A82626" strokeWidth="2.2" />
        </>
      )}
    </svg>
  );
}

/**
 * Crisp 1:1 84x84 fairy-tale "L"-shaped corner ornaments anchored to the 4 outer corners
 * of the main game board (<main>). Zero CSS drop-shadow, zero fractional scaling,
 * shape-rendering="geometricPrecision", thick dark outlines (#2B333C / theme edge).
 * Arms extend ~76px along each border edge and protrude 8px outside the card edge so
 * nothing clips on 360px phones or touches dice/labels/badges.
 * All directional hero motifs remain upright in bottom corners.
 */
export function MatchThemeCornerOrnament({
  themeId,
  corner,
}: {
  themeId: MatchThemeId;
  corner: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const isRight = corner === 'tr' || corner === 'br';
  const isBottom = corner === 'bl' || corner === 'br';

  const posClass =
    corner === 'tl'
      ? '-top-[8px] -left-[8px]'
      : corner === 'tr'
      ? '-top-[8px] -right-[8px]'
      : corner === 'bl'
      ? '-bottom-[8px] -left-[8px]'
      : '-bottom-[8px] -right-[8px]';

  // Only radially symmetric corner structures may flip vertically.
  const allowVerticalFlip = themeId === 'robots' || themeId === 'meadow';
  const transform =
    allowVerticalFlip && isBottom
      ? isRight
        ? 'scale(-1, -1)'
        : 'scaleY(-1)'
      : isRight
      ? 'scaleX(-1)'
      : undefined;

  return (
    <svg
      width="84"
      height="84"
      viewBox="0 0 84 84"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
      style={transform ? { transform } : undefined}
      className={`pointer-events-none select-none absolute z-10 w-[84px] h-[84px] ${posClass}`}
      fill="none"
      stroke={INK}
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* 1. FOREST — red mushroom + leafy vine branches with berries */}
      {!isBottom && themeId === 'forest' && (
        <>
          <path d="M8 80 V30 Q8 8 30 8 H80" stroke="#2D5E38" strokeWidth="6" />
          <path d="M8 80 V30 Q8 8 30 8 H80" stroke="#68C478" strokeWidth="2.5" />
          {/* Top arm leaves & berry */}
          <path d="M40 9 C42 1 54 1 56 9 C50 14 44 13 40 9 Z" fill="#77CE7C" stroke="#1E4A2A" strokeWidth="2.4" />
          <path d="M62 8 C66 2 76 3 78 10 C71 14 66 13 62 8 Z" fill="#59B266" stroke="#1E4A2A" strokeWidth="2.4" />
          <circle cx="59" cy="11" r="3.4" fill="#E0554A" stroke="#2B333C" strokeWidth="2" />
          {/* Left arm leaves & berry */}
          <path d="M9 40 C1 42 1 54 9 56 C14 50 13 44 9 40 Z" fill="#77CE7C" stroke="#1E4A2A" strokeWidth="2.4" />
          <path d="M8 62 C2 66 3 76 10 78 C14 71 13 66 8 62 Z" fill="#59B266" stroke="#1E4A2A" strokeWidth="2.4" />
          <circle cx="11" cy="59" r="3.4" fill="#E0554A" stroke="#2B333C" strokeWidth="2" />
          {/* Hero mushroom */}
          <rect x="15" y="21" width="10" height="12" rx="4" fill="#FFF7E6" stroke="#2B333C" strokeWidth="2.6" />
          <path d="M5 23 C5 7 35 7 35 23 Z" fill="#E0554A" stroke="#2B333C" strokeWidth="2.8" />
          <circle cx="14" cy="16" r="2.6" fill="#FFF8EC" stroke="none" />
          <circle cx="25" cy="15" r="2.2" fill="#FFF8EC" stroke="none" />
          <circle cx="20" cy="11" r="1.8" fill="#FFF8EC" stroke="none" />
        </>
      )}
      {isBottom && themeId === 'forest' && (
        <>
          <path d="M8 4 V54 Q8 76 30 76 H80" stroke="#2D5E38" strokeWidth="6" />
          <path d="M8 4 V54 Q8 76 30 76 H80" stroke="#68C478" strokeWidth="2.5" />
          {/* Left arm leaves & berry */}
          <path d="M9 44 C1 42 1 30 9 28 C14 34 13 40 9 44 Z" fill="#77CE7C" stroke="#1E4A2A" strokeWidth="2.4" />
          <path d="M8 22 C2 18 3 8 10 6 C14 13 13 18 8 22 Z" fill="#59B266" stroke="#1E4A2A" strokeWidth="2.4" />
          <circle cx="11" cy="25" r="3.4" fill="#E0554A" stroke="#2B333C" strokeWidth="2" />
          {/* Bottom arm leaves & berry */}
          <path d="M40 75 C42 83 54 83 56 75 C50 70 44 71 40 75 Z" fill="#77CE7C" stroke="#1E4A2A" strokeWidth="2.4" />
          <path d="M62 76 C66 82 76 81 78 74 C71 70 66 71 62 76 Z" fill="#59B266" stroke="#1E4A2A" strokeWidth="2.4" />
          <circle cx="59" cy="73" r="3.4" fill="#E0554A" stroke="#2B333C" strokeWidth="2" />
          {/* Upright hero mushroom */}
          <rect x="16" y="61" width="10" height="12" rx="4" fill="#FFF7E6" stroke="#2B333C" strokeWidth="2.6" />
          <path d="M6 63 C6 47 36 47 36 63 Z" fill="#E0554A" stroke="#2B333C" strokeWidth="2.8" />
          <circle cx="15" cy="56" r="2.6" fill="#FFF8EC" stroke="none" />
          <circle cx="26" cy="55" r="2.2" fill="#FFF8EC" stroke="none" />
          <circle cx="21" cy="51" r="1.8" fill="#FFF8EC" stroke="none" />
        </>
      )}

      {/* 2. MAGIC — crescent/crystal in corner + glowing swirls & stars */}
      {!isBottom && themeId === 'magic' && (
        <>
          <path d="M8 80 V30 Q8 8 30 8 H80" stroke="#3E266B" strokeWidth="6" />
          <path d="M8 80 V30 Q8 8 30 8 H80" stroke="#A682E8" strokeWidth="2.6" />
          {/* Top swirl & stars */}
          <path d="M40 8 Q50 2 60 9 Q68 14 78 8" stroke="#6E44B8" strokeWidth="3" />
          <path d="M51 3 L53 8 L58 10 L53 12 L51 17 L49 12 L44 10 L49 8 Z" fill="#FFE066" stroke="#3E266B" strokeWidth="2.2" />
          <circle cx="72" cy="9" r="3.5" fill="#DCC8FA" stroke="#3E266B" strokeWidth="2" />
          {/* Left swirl & stars */}
          <path d="M8 40 Q2 50 9 60 Q14 68 8 78" stroke="#6E44B8" strokeWidth="3" />
          <path d="M10 46 L12 51 L17 53 L12 55 L10 60 L8 55 L3 53 L8 51 Z" fill="#FFE066" stroke="#3E266B" strokeWidth="2.2" />
          <circle cx="9" cy="72" r="3.5" fill="#DCC8FA" stroke="#3E266B" strokeWidth="2" />
          {/* Hero crescent + crystal */}
          <path d="M21 5 A15 15 0 1 0 32 29 A11.5 11.5 0 1 1 21 5 Z" fill="#FFE066" stroke="#3E266B" strokeWidth="2.7" />
          <path d="M24 10 L30 18 L24 27 L18 18 Z" fill="#B68DF2" stroke="#2D1559" strokeWidth="2.3" />
          <circle cx="23" cy="16" r="1.7" fill="#FFFFFF" stroke="none" />
        </>
      )}
      {isBottom && themeId === 'magic' && (
        <>
          <path d="M8 4 V54 Q8 76 30 76 H80" stroke="#3E266B" strokeWidth="6" />
          <path d="M8 4 V54 Q8 76 30 76 H80" stroke="#A682E8" strokeWidth="2.6" />
          <path d="M8 44 Q2 34 9 24 Q14 16 8 6" stroke="#6E44B8" strokeWidth="3" />
          <path d="M10 24 L12 29 L17 31 L12 33 L10 38 L8 33 L3 31 L8 29 Z" fill="#FFE066" stroke="#3E266B" strokeWidth="2.2" />
          <circle cx="9" cy="12" r="3.5" fill="#DCC8FA" stroke="#3E266B" strokeWidth="2" />
          <path d="M40 76 Q50 82 60 75 Q68 70 78 76" stroke="#6E44B8" strokeWidth="3" />
          <path d="M51 67 L53 72 L58 74 L53 76 L51 81 L49 76 L44 74 L49 72 Z" fill="#FFE066" stroke="#3E266B" strokeWidth="2.2" />
          <circle cx="72" cy="75" r="3.5" fill="#DCC8FA" stroke="#3E266B" strokeWidth="2" />
          {/* Upright crystal + golden crescent */}
          <path d="M21 47 A15 15 0 1 0 32 71 A11.5 11.5 0 1 1 21 47 Z" fill="#FFE066" stroke="#3E266B" strokeWidth="2.7" />
          <path d="M24 52 L30 60 L24 69 L18 60 Z" fill="#B68DF2" stroke="#2D1559" strokeWidth="2.3" />
          <circle cx="23" cy="58" r="1.7" fill="#FFFFFF" stroke="none" />
        </>
      )}

      {/* 3. SPACE — ringed planet + dashed orbit arms & twinkling stars */}
      {!isBottom && themeId === 'space' && (
        <>
          <path d="M8 80 V30 Q8 8 30 8 H80" stroke="#102A47" strokeWidth="5.5" strokeDasharray="8 6" />
          <path d="M8 80 V30 Q8 8 30 8 H80" stroke="#7AD6F5" strokeWidth="2.4" strokeDasharray="8 6" />
          <path d="M52 2 L54 7 L59 9 L54 11 L52 16 L50 11 L45 9 L50 7 Z" fill="#FFE066" stroke="#102A47" strokeWidth="2.2" />
          <circle cx="73" cy="9" r="4" fill="#FFFFFF" stroke="#102A47" strokeWidth="2.2" />
          <path d="M9 45 L11 50 L16 52 L11 54 L9 59 L7 54 L2 52 L7 50 Z" fill="#FFE066" stroke="#102A47" strokeWidth="2.2" />
          <circle cx="9" cy="72" r="4" fill="#7AD6F5" stroke="#102A47" strokeWidth="2.2" />
          {/* Ringed planet */}
          <path d="M4 27 A19 6 -24 0 1 38 12" stroke="#F4C74F" strokeWidth="4" />
          <circle cx="21" cy="20" r="11" fill="#5CB5D9" stroke="#102A47" strokeWidth="2.8" />
          <path d="M12 17 Q21 13 30 16" stroke="#B6F0FF" strokeWidth="2.6" />
          <path d="M38 12 A19 6 -24 0 1 4 27" stroke="#F4C74F" strokeWidth="4" />
          <circle cx="17" cy="23" r="2" fill="#2A7EA6" stroke="none" />
        </>
      )}
      {isBottom && themeId === 'space' && (
        <>
          <path d="M8 4 V54 Q8 76 30 76 H80" stroke="#102A47" strokeWidth="5.5" strokeDasharray="8 6" />
          <path d="M8 4 V54 Q8 76 30 76 H80" stroke="#7AD6F5" strokeWidth="2.4" strokeDasharray="8 6" />
          <path d="M9 25 L11 30 L16 32 L11 34 L9 39 L7 34 L2 32 L7 30 Z" fill="#FFE066" stroke="#102A47" strokeWidth="2.2" />
          <circle cx="9" cy="12" r="4" fill="#7AD6F5" stroke="#102A47" strokeWidth="2.2" />
          <path d="M52 68 L54 73 L59 75 L54 77 L52 82 L50 77 L45 75 L50 73 Z" fill="#FFE066" stroke="#102A47" strokeWidth="2.2" />
          <circle cx="73" cy="75" r="4" fill="#FFFFFF" stroke="#102A47" strokeWidth="2.2" />
          {/* Upright ringed planet */}
          <path d="M4 70 A19 6 -24 0 1 38 55" stroke="#F4C74F" strokeWidth="4" />
          <circle cx="21" cy="63" r="11" fill="#5CB5D9" stroke="#102A47" strokeWidth="2.8" />
          <path d="M12 60 Q21 56 30 59" stroke="#B6F0FF" strokeWidth="2.6" />
          <path d="M38 55 A19 6 -24 0 1 4 70" stroke="#F4C74F" strokeWidth="4" />
          <circle cx="17" cy="66" r="2" fill="#2A7EA6" stroke="none" />
        </>
      )}

      {/* 4. ROBOTS — steel-teal riveted L-bracket + mini gear + glowing PCB diodes (symmetric) */}
      {themeId === 'robots' && (
        <>
          <path d="M2 79 V18 Q2 2 18 2 H79 V14 H22 Q14 14 14 22 V79 Z" fill="#B2CED3" stroke="#1C3F46" strokeWidth="2.8" />
          {/* Top PCB trace + LEDs */}
          <path d="M36 8 H68" stroke="#1C3F46" strokeWidth="2.4" />
          <circle cx="48" cy="8" r="3.4" fill="#63E2C6" stroke="#1C3F46" strokeWidth="2" />
          <circle cx="69" cy="8" r="3.8" fill="#F2B83B" stroke="#1C3F46" strokeWidth="2.2" />
          {/* Left PCB trace + LEDs */}
          <path d="M8 36 V68" stroke="#1C3F46" strokeWidth="2.4" />
          <circle cx="8" cy="48" r="3.4" fill="#63E2C6" stroke="#1C3F46" strokeWidth="2" />
          <circle cx="8" cy="69" r="3.8" fill="#F2B83B" stroke="#1C3F46" strokeWidth="2.2" />
          {/* Corner mini-gear & copper rivet */}
          <circle cx="16" cy="16" r="10.5" fill="#DCECEF" stroke="#1C3F46" strokeWidth="2.6" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <rect
              key={deg}
              x="13.5"
              y="3.5"
              width="5"
              height="4.5"
              rx="1"
              fill="#D08346"
              stroke="#1C3F46"
              strokeWidth="1.7"
              transform={`rotate(${deg} 16 16)`}
            />
          ))}
          <circle cx="16" cy="16" r="4.5" fill="#D08346" stroke="#1C3F46" strokeWidth="2.2" />
          <circle cx="29" cy="8" r="2.2" fill="#FFFFFF" stroke="#1C3F46" strokeWidth="1.8" />
          <circle cx="8" cy="29" r="2.2" fill="#FFFFFF" stroke="#1C3F46" strokeWidth="1.8" />
        </>
      )}

      {/* 5. PIRATES — thick braided rope L-frame + brass studs + golden compass rose */}
      {!isBottom && themeId === 'pirates' && (
        <>
          <path d="M8 78 V28 Q8 8 28 8 H78" stroke="#5E3510" strokeWidth="12" />
          <path d="M8 78 V28 Q8 8 28 8 H78" stroke="#D19543" strokeWidth="7" />
          <path d="M8 78 V28 Q8 8 28 8 H78" stroke="#FCE3A8" strokeWidth="2.6" strokeDasharray="6 6" />
          {/* Brass studs */}
          <circle cx="48" cy="8" r="4" fill="#F4C74F" stroke="#543110" strokeWidth="2.2" />
          <circle cx="70" cy="8" r="4" fill="#F4C74F" stroke="#543110" strokeWidth="2.2" />
          <circle cx="8" cy="48" r="4" fill="#F4C74F" stroke="#543110" strokeWidth="2.2" />
          <circle cx="8" cy="70" r="4" fill="#F4C74F" stroke="#543110" strokeWidth="2.2" />
          {/* Compass rose hero */}
          <circle cx="18" cy="18" r="14" fill="#FFF4D8" stroke="#543110" strokeWidth="2.8" />
          <path d="M18 5 L22 18 L18 31 L14 18 Z" fill="#D95B38" stroke="#543110" strokeWidth="2.1" />
          <path d="M5 18 L18 14 L31 18 L18 22 Z" fill="#3182A8" stroke="#543110" strokeWidth="2.1" />
          <circle cx="18" cy="18" r="3.4" fill="#F4C74F" stroke="#543110" strokeWidth="2.1" />
        </>
      )}
      {isBottom && themeId === 'pirates' && (
        <>
          <path d="M8 6 V56 Q8 76 28 76 H78" stroke="#5E3510" strokeWidth="12" />
          <path d="M8 6 V56 Q8 76 28 76 H78" stroke="#D19543" strokeWidth="7" />
          <path d="M8 6 V56 Q8 76 28 76 H78" stroke="#FCE3A8" strokeWidth="2.6" strokeDasharray="6 6" />
          <circle cx="8" cy="36" r="4" fill="#F4C74F" stroke="#543110" strokeWidth="2.2" />
          <circle cx="8" cy="14" r="4" fill="#F4C74F" stroke="#543110" strokeWidth="2.2" />
          <circle cx="48" cy="76" r="4" fill="#F4C74F" stroke="#543110" strokeWidth="2.2" />
          <circle cx="70" cy="76" r="4" fill="#F4C74F" stroke="#543110" strokeWidth="2.2" />
          {/* Upright brass anchor knot */}
          <circle cx="18" cy="66" r="14" fill="#FFF4D8" stroke="#543110" strokeWidth="2.8" />
          <circle cx="18" cy="57" r="3" fill="#F4C74F" stroke="#543110" strokeWidth="2.1" />
          <path d="M18 60 V73 M12 63 H24" stroke="#543110" strokeWidth="2.8" />
          <path d="M10 68 C10 74 14 75 18 75 C22 75 26 74 26 68" stroke="#543110" strokeWidth="2.7" />
        </>
      )}

      {/* 6. OCEAN — rounded wave ribbons + bubbles + pastel shell/coral */}
      {!isBottom && themeId === 'ocean' && (
        <>
          <path d="M8 80 Q2 66 8 54 Q14 42 8 30 Q8 8 30 8 Q42 14 54 8 Q66 2 80 8" stroke="#094B54" strokeWidth="9" />
          <path d="M8 80 Q2 66 8 54 Q14 42 8 30 Q8 8 30 8 Q42 14 54 8 Q66 2 80 8" stroke="#7ADAE2" strokeWidth="4.2" />
          <circle cx="48" cy="8" r="4.5" fill="#E3FBFE" stroke="#094B54" strokeWidth="2.3" />
          <circle cx="71" cy="7" r="3.6" fill="#FFFFFF" stroke="#094B54" strokeWidth="2.2" />
          <circle cx="8" cy="48" r="4.5" fill="#E3FBFE" stroke="#094B54" strokeWidth="2.3" />
          <circle cx="7" cy="71" r="3.6" fill="#FFFFFF" stroke="#094B54" strokeWidth="2.2" />
          {/* Pastel coral & shell */}
          <path d="M5 24 C5 9 33 9 33 24 C25 32 13 32 5 24 Z" fill="#FFB2A3" stroke="#094B54" strokeWidth="2.7" />
          <path d="M19 12 V27 M12 15 L14 27 M26 15 L24 27" stroke="#A6463B" strokeWidth="2" />
          <circle cx="19" cy="21" r="2.8" fill="#FFFFFF" stroke="#094B54" strokeWidth="1.9" />
        </>
      )}
      {isBottom && themeId === 'ocean' && (
        <>
          <path d="M8 4 Q2 18 8 30 Q14 42 8 54 Q8 76 30 76 Q42 70 54 76 Q66 82 80 76" stroke="#094B54" strokeWidth="9" />
          <path d="M8 4 Q2 18 8 30 Q14 42 8 54 Q8 76 30 76 Q42 70 54 76 Q66 82 80 76" stroke="#7ADAE2" strokeWidth="4.2" />
          <circle cx="8" cy="36" r="4.5" fill="#E3FBFE" stroke="#094B54" strokeWidth="2.3" />
          <circle cx="7" cy="13" r="3.6" fill="#FFFFFF" stroke="#094B54" strokeWidth="2.2" />
          <circle cx="48" cy="76" r="4.5" fill="#E3FBFE" stroke="#094B54" strokeWidth="2.3" />
          <circle cx="71" cy="77" r="3.6" fill="#FFFFFF" stroke="#094B54" strokeWidth="2.2" />
          {/* Upright scallop shell */}
          <path d="M5 67 C5 51 33 51 33 67 C25 75 13 75 5 67 Z" fill="#FFB2A3" stroke="#094B54" strokeWidth="2.7" />
          <path d="M19 54 V70 M12 57 L14 70 M26 57 L24 70" stroke="#A6463B" strokeWidth="2" />
          <circle cx="19" cy="64" r="2.8" fill="#FFFFFF" stroke="#094B54" strokeWidth="1.9" />
        </>
      )}

      {/* 7. WINTER — snowflake + ice crystal garlands (icicles point down on top, crystals upright on bottom) */}
      {!isBottom && themeId === 'winter' && (
        <>
          <path d="M8 80 V28 Q8 8 28 8 H80" stroke="#2D5F8A" strokeWidth="6" />
          <path d="M8 80 V28 Q8 8 28 8 H80" stroke="#DCEEFB" strokeWidth="2.8" />
          {/* Rounded drooping icicles on top arm */}
          <path d="M40 8 Q45 20 50 8 Q56 17 62 8 Q68 18 74 8" fill="#B8DCF8" stroke="#2D5F8A" strokeWidth="2.4" />
          {/* Side crystals */}
          <path d="M8 42 L15 47 L8 52 L2 47 Z" fill="#C9E5FA" stroke="#2D5F8A" strokeWidth="2.2" />
          <path d="M8 61 L14 66 L8 71 L2 66 Z" fill="#FFFFFF" stroke="#2D5F8A" strokeWidth="2.2" />
          {/* Hero snowflake */}
          <circle cx="19" cy="19" r="13" fill="#EDF6FF" stroke="#2D5F8A" strokeWidth="2.6" />
          <path d="M19 9 V29 M9 19 H29 M12 12 L26 26 M26 12 L12 26" stroke="#2D5F8A" strokeWidth="2.8" />
          <circle cx="19" cy="19" r="3.4" fill="#FFFFFF" stroke="#2D5F8A" strokeWidth="2.1" />
        </>
      )}
      {isBottom && themeId === 'winter' && (
        <>
          <path d="M8 4 V56 Q8 76 28 76 H80" stroke="#2D5F8A" strokeWidth="6" />
          <path d="M8 4 V56 Q8 76 28 76 H80" stroke="#DCEEFB" strokeWidth="2.8" />
          {/* Upright snow mounds & ice crystals on bottom arm */}
          <path d="M40 76 Q46 66 52 76 Q58 68 64 76 Q70 67 76 76" fill="#FFFFFF" stroke="#2D5F8A" strokeWidth="2.4" />
          <path d="M8 14 L14 19 L8 24 L2 19 Z" fill="#FFFFFF" stroke="#2D5F8A" strokeWidth="2.2" />
          <path d="M8 33 L15 38 L8 43 L2 38 Z" fill="#C9E5FA" stroke="#2D5F8A" strokeWidth="2.2" />
          {/* Hero snowflake */}
          <circle cx="19" cy="65" r="13" fill="#EDF6FF" stroke="#2D5F8A" strokeWidth="2.6" />
          <path d="M19 55 V75 M9 65 H29 M12 58 L26 72 M26 58 L12 72" stroke="#2D5F8A" strokeWidth="2.8" />
          <circle cx="19" cy="65" r="3.4" fill="#FFFFFF" stroke="#2D5F8A" strokeWidth="2.1" />
        </>
      )}

      {/* 8. SWEETS — wavy frosting with colorful sprinkles + cherry/macaron */}
      {!isBottom && themeId === 'sweets' && (
        <>
          {/* Dripping pink frosting along top & left */}
          <path
            d="M3 78 V24 Q3 3 24 3 H78 C78 13 70 15 66 10 C62 16 54 16 50 10 C45 18 35 16 32 11 C24 14 17 20 15 28 C16 36 14 44 10 49 C16 55 15 63 10 67 C14 73 10 78 3 78 Z"
            fill="#FFB6D2"
            stroke="#732445"
            strokeWidth="2.7"
          />
          {/* Colorful sprinkles */}
          <line x1="42" y1="8" x2="48" y2="7" stroke="#F6C83A" strokeWidth="3.6" />
          <line x1="60" y1="8" x2="66" y2="10" stroke="#5CB5D9" strokeWidth="3.6" />
          <line x1="8" y1="42" x2="9" y2="48" stroke="#F6C83A" strokeWidth="3.6" />
          <line x1="8" y1="60" x2="10" y2="66" stroke="#70C782" strokeWidth="3.6" />
          {/* Cherry hero with upright stem */}
          <path d="M19 14 Q23 4 30 3" stroke="#3F7D3E" strokeWidth="2.8" />
          <circle cx="19" cy="20" r="9.5" fill="#DC3B65" stroke="#732445" strokeWidth="2.7" />
          <circle cx="16" cy="17" r="2.6" fill="#FFD6E4" stroke="none" />
        </>
      )}
      {isBottom && themeId === 'sweets' && (
        <>
          {/* Wavy pastel frosting band along bottom & left (no upside-down drips) */}
          <path d="M8 6 V56 Q8 76 28 76 H78" stroke="#732445" strokeWidth="13" />
          <path d="M8 6 V56 Q8 76 28 76 H78" stroke="#FFB6D2" strokeWidth="7.5" />
          <line x1="42" y1="76" x2="48" y2="75" stroke="#F6C83A" strokeWidth="3.6" />
          <line x1="60" y1="76" x2="66" y2="77" stroke="#5CB5D9" strokeWidth="3.6" />
          <line x1="8" y1="36" x2="9" y2="42" stroke="#F6C83A" strokeWidth="3.6" />
          <line x1="8" y1="18" x2="9" y2="24" stroke="#70C782" strokeWidth="3.6" />
          {/* Upright mini cupcake hero */}
          <path d="M9 65 L13 77 H29 L33 65 Z" fill="#E8B27A" stroke="#732445" strokeWidth="2.5" />
          <path d="M6 65 C5 55 13 52 16 55 C16 49 26 49 26 55 C29 52 37 55 36 65 Z" fill="#FFF2F7" stroke="#732445" strokeWidth="2.6" />
          <circle cx="21" cy="50" r="4.8" fill="#DC3B65" stroke="#732445" strokeWidth="2.3" />
        </>
      )}

      {/* 9. DRAGONS — rounded amber/orange dragon scales + cheerful flame */}
      {!isBottom && themeId === 'dragons' && (
        <>
          <path d="M8 80 V28 Q8 8 28 8 H80" stroke="#4A1204" strokeWidth="6" />
          {/* Rounded dragon scales along top edge */}
          {[36, 48, 60, 72].map((cx, i) => (
            <path
              key={cx}
              d={`M${cx - 6} 8 A6 7 0 0 1 ${cx + 6} 8 Z`}
              fill={i % 2 === 0 ? '#F2B83B' : '#E85A26'}
              stroke="#4A1204"
              strokeWidth="2.3"
            />
          ))}
          {/* Rounded dragon scales along left edge */}
          {[36, 48, 60, 72].map((cy, i) => (
            <path
              key={cy}
              d={`M8 ${cy - 6} A7 6 0 0 0 8 ${cy + 6} Z`}
              fill={i % 2 === 0 ? '#F2B83B' : '#E85A26'}
              stroke="#4A1204"
              strokeWidth="2.3"
            />
          ))}
          {/* Cheerful flame hero */}
          <path
            d="M19 32 C6 28 6 12 16 5 C17 3 19 2 20 1 C24 5 25 9 26 11 C33 16 31 28 19 32 Z"
            fill="#E85A26"
            stroke="#4A1204"
            strokeWidth="2.7"
          />
          <path
            d="M19 27 C13 24 13 17 19 11 C25 17 25 24 19 27 Z"
            fill="#FFD44D"
            stroke="#8A2A08"
            strokeWidth="1.9"
          />
        </>
      )}
      {isBottom && themeId === 'dragons' && (
        <>
          <path d="M8 4 V56 Q8 76 28 76 H80" stroke="#4A1204" strokeWidth="6" />
          {[12, 24, 36, 48].map((cy, i) => (
            <path
              key={cy}
              d={`M8 ${cy - 6} A7 6 0 0 0 8 ${cy + 6} Z`}
              fill={i % 2 === 0 ? '#F2B83B' : '#E85A26'}
              stroke="#4A1204"
              strokeWidth="2.3"
            />
          ))}
          {[36, 48, 60, 72].map((cx, i) => (
            <path
              key={cx}
              d={`M${cx - 6} 76 A6 7 0 0 0 ${cx + 6} 76 Z`}
              fill={i % 2 === 0 ? '#F2B83B' : '#E85A26'}
              stroke="#4A1204"
              strokeWidth="2.3"
            />
          ))}
          {/* Upright cheerful flame */}
          <path
            d="M19 76 C6 72 6 56 16 49 C17 47 19 46 20 45 C24 49 25 53 26 55 C33 60 31 72 19 76 Z"
            fill="#E85A26"
            stroke="#4A1204"
            strokeWidth="2.7"
          />
          <path
            d="M19 71 C13 68 13 61 19 55 C25 61 25 68 19 71 Z"
            fill="#FFD44D"
            stroke="#8A2A08"
            strokeWidth="1.9"
          />
        </>
      )}

      {/* 10. MEADOW — green stem + leaves + pollen dots + big daisy (symmetric) */}
      {themeId === 'meadow' && (
        <>
          <path d="M8 80 V28 Q8 8 28 8 H80" stroke="#314C12" strokeWidth="6" />
          <path d="M8 80 V28 Q8 8 28 8 H80" stroke="#82C94E" strokeWidth="2.6" />
          {/* Top leaves & pollen */}
          <path d="M40 9 C42 2 52 2 56 9 C49 14 43 13 40 9 Z" fill="#92D658" stroke="#314C12" strokeWidth="2.3" />
          <path d="M62 8 C66 2 75 3 78 10 C71 14 66 13 62 8 Z" fill="#70B33B" stroke="#314C12" strokeWidth="2.3" />
          <circle cx="59" cy="11" r="2.8" fill="#F8C62E" stroke="#6E4E00" strokeWidth="1.7" />
          {/* Left leaves & pollen */}
          <path d="M9 40 C2 42 2 52 9 56 C14 49 13 43 9 40 Z" fill="#92D658" stroke="#314C12" strokeWidth="2.3" />
          <path d="M8 62 C2 66 3 75 10 78 C14 71 13 66 8 62 Z" fill="#70B33B" stroke="#314C12" strokeWidth="2.3" />
          <circle cx="11" cy="59" r="2.8" fill="#F8C62E" stroke="#6E4E00" strokeWidth="1.7" />
          {/* Big daisy hero */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="19"
              cy="9"
              rx="4.2"
              ry="7"
              fill="#FFFFFF"
              stroke="#314C12"
              strokeWidth="2.1"
              transform={`rotate(${deg} 19 19)`}
            />
          ))}
          <circle cx="19" cy="19" r="6" fill="#F8C62E" stroke="#6E4E00" strokeWidth="2.3" />
        </>
      )}

      {/* 11. MUSIC — curved staff arcs + mini eighth notes + upright beamed note */}
      {!isBottom && themeId === 'music' && (
        <>
          <path d="M5 78 V28 Q5 5 28 5 H78" stroke="#571628" strokeWidth="2.4" />
          <path d="M11 78 V30 Q11 11 30 11 H78" stroke="#571628" strokeWidth="2.4" />
          {/* Top mini note */}
          <circle cx="52" cy="12" r="4.2" fill="#F5C74F" stroke="#571628" strokeWidth="2.1" />
          <path d="M56 12 V2 L63 4" stroke="#571628" strokeWidth="2.6" />
          <circle cx="72" cy="8" r="3" fill="#FFE699" stroke="#571628" strokeWidth="1.9" />
          {/* Left mini note */}
          <circle cx="11" cy="56" r="4.2" fill="#F5C74F" stroke="#571628" strokeWidth="2.1" />
          <path d="M15 56 V44 L21 46" stroke="#571628" strokeWidth="2.6" />
          <circle cx="8" cy="72" r="3" fill="#FFE699" stroke="#571628" strokeWidth="1.9" />
          {/* Upright hero beamed note */}
          <circle cx="19" cy="19" r="13" fill="#FCEBC4" stroke="#571628" strokeWidth="2.6" />
          <circle cx="13" cy="24" r="4.5" fill="#F5C74F" stroke="#571628" strokeWidth="2.3" />
          <circle cx="25" cy="21" r="4.5" fill="#F5C74F" stroke="#571628" strokeWidth="2.3" />
          <path d="M17 24 V10 L29 7 V21" stroke="#571628" strokeWidth="3.2" />
        </>
      )}
      {isBottom && themeId === 'music' && (
        <>
          <path d="M5 6 V56 Q5 79 28 79 H78" stroke="#571628" strokeWidth="2.4" />
          <path d="M11 6 V54 Q11 73 30 73 H78" stroke="#571628" strokeWidth="2.4" />
          <circle cx="11" cy="28" r="4.2" fill="#F5C74F" stroke="#571628" strokeWidth="2.1" />
          <path d="M15 28 V16 L21 18" stroke="#571628" strokeWidth="2.6" />
          <circle cx="8" cy="12" r="3" fill="#FFE699" stroke="#571628" strokeWidth="1.9" />
          <circle cx="52" cy="76" r="4.2" fill="#F5C74F" stroke="#571628" strokeWidth="2.1" />
          <path d="M56 76 V66 L63 68" stroke="#571628" strokeWidth="2.6" />
          <circle cx="72" cy="76" r="3" fill="#FFE699" stroke="#571628" strokeWidth="1.9" />
          {/* Upright hero beamed note */}
          <circle cx="19" cy="65" r="13" fill="#FCEBC4" stroke="#571628" strokeWidth="2.6" />
          <circle cx="13" cy="70" r="4.5" fill="#F5C74F" stroke="#571628" strokeWidth="2.3" />
          <circle cx="25" cy="67" r="4.5" fill="#F5C74F" stroke="#571628" strokeWidth="2.3" />
          <path d="M17 70 V56 L29 53 V67" stroke="#571628" strokeWidth="3.2" />
        </>
      )}

      {/* 12. CIRCUS — red-cream scalloped awning valance + glowing bulbs + golden star */}
      {!isBottom && themeId === 'circus' && (
        <>
          <path d="M3 78 V26 Q3 3 26 3 H78" stroke="#781818" strokeWidth="6" />
          {/* Top red/cream scallops */}
          <path d="M34 5 Q41 16 48 5 Z" fill="#E03E36" stroke="#781818" strokeWidth="2.2" />
          <path d="M48 5 Q55 16 62 5 Z" fill="#FFF7EC" stroke="#781818" strokeWidth="2.2" />
          <path d="M62 5 Q69 16 76 5 Z" fill="#E03E36" stroke="#781818" strokeWidth="2.2" />
          {/* Left red/cream scallops */}
          <path d="M5 34 Q16 41 5 48 Z" fill="#E03E36" stroke="#781818" strokeWidth="2.2" />
          <path d="M5 48 Q16 55 5 62 Z" fill="#FFF7EC" stroke="#781818" strokeWidth="2.2" />
          <path d="M5 62 Q16 69 5 76 Z" fill="#E03E36" stroke="#781818" strokeWidth="2.2" />
          {/* Yellow bulbs */}
          <circle cx="48" cy="5" r="3.2" fill="#FFE875" stroke="#781818" strokeWidth="1.9" />
          <circle cx="76" cy="5" r="3.2" fill="#FFE875" stroke="#781818" strokeWidth="1.9" />
          <circle cx="5" cy="48" r="3.2" fill="#FFE875" stroke="#781818" strokeWidth="1.9" />
          <circle cx="5" cy="76" r="3.2" fill="#FFE875" stroke="#781818" strokeWidth="1.9" />
          {/* Hero golden star */}
          <path
            d="M19 4 L23 12.5 L32 13.8 L25.5 20 L27 29 L19 24.6 L11 29 L12.5 20 L6 13.8 L15 12.5 Z"
            fill="#F6C83A"
            stroke="#781818"
            strokeWidth="2.6"
          />
        </>
      )}
      {isBottom && themeId === 'circus' && (
        <>
          <path d="M3 6 V58 Q3 81 26 81 H78" stroke="#781818" strokeWidth="6" />
          <path d="M5 50 Q16 43 5 36 Z" fill="#E03E36" stroke="#781818" strokeWidth="2.2" />
          <path d="M5 36 Q16 29 5 22 Z" fill="#FFF7EC" stroke="#781818" strokeWidth="2.2" />
          <path d="M5 22 Q16 15 5 8 Z" fill="#E03E36" stroke="#781818" strokeWidth="2.2" />
          <path d="M34 79 Q41 68 48 79 Z" fill="#E03E36" stroke="#781818" strokeWidth="2.2" />
          <path d="M48 79 Q55 68 62 79 Z" fill="#FFF7EC" stroke="#781818" strokeWidth="2.2" />
          <path d="M62 79 Q69 68 76 79 Z" fill="#E03E36" stroke="#781818" strokeWidth="2.2" />
          <circle cx="5" cy="36" r="3.2" fill="#FFE875" stroke="#781818" strokeWidth="1.9" />
          <circle cx="5" cy="8" r="3.2" fill="#FFE875" stroke="#781818" strokeWidth="1.9" />
          <circle cx="48" cy="79" r="3.2" fill="#FFE875" stroke="#781818" strokeWidth="1.9" />
          <circle cx="76" cy="79" r="3.2" fill="#FFE875" stroke="#781818" strokeWidth="1.9" />
          {/* Upright hero golden star */}
          <path
            d="M19 52 L23 60.5 L32 61.8 L25.5 68 L27 77 L19 72.6 L11 77 L12.5 68 L6 61.8 L15 60.5 Z"
            fill="#F6C83A"
            stroke="#781818"
            strokeWidth="2.6"
          />
        </>
      )}
    </svg>
  );
}

/**
 * Purely decorative sculpted outer ring around the centered "2 PARY / Szansa" medallion.
 * ONLY this outer layer animates; the inner button hitbox and text stay 100% still & horizontal.
 */
export function MatchThemeMedallionRing({
  themeId,
  muted,
}: {
  themeId: MatchThemeId;
  muted?: boolean;
}) {
  const meta = MATCH_THEME_BY_ID[themeId];
  const animClass = muted ? '' : meta.medallionAnimClass;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[9] w-[clamp(136px,37vw,156px)] h-[clamp(136px,37vw,156px)] flex items-center justify-center"
    >
      {!muted && (
        <span
          style={{
            background: `radial-gradient(circle, ${meta.medallionGlow} 0%, transparent 72%)`,
          }}
          className="absolute inset-[-4px] rounded-full"
        />
      )}

      <svg
        viewBox="0 0 156 156"
        shapeRendering="geometricPrecision"
        style={{ opacity: muted ? 0.35 : 1 }}
        className={`w-full h-full overflow-visible ${animClass}`}
        fill="none"
        stroke={INK}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {themeId === 'forest' && (
          <>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 78 78)`}>
                <path
                  d="M78 4 C68 12 69 24 78 27 C87 24 88 12 78 4 Z"
                  fill={deg % 90 === 0 ? '#55B36D' : '#8AD68C'}
                  stroke="#1B4631"
                  strokeWidth="2.6"
                />
                <line x1="78" y1="8" x2="78" y2="23" stroke="#1B4631" strokeWidth="1.8" />
                {deg % 90 === 45 && (
                  <circle cx="78" cy="18" r="3.4" fill="#E05A4F" stroke="#1B4631" strokeWidth="1.8" />
                )}
              </g>
            ))}
          </>
        )}

        {themeId === 'magic' && (
          <>
            <circle cx="78" cy="78" r="66" stroke="#5B3B96" strokeWidth="3.2" strokeDasharray="8 6" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <path
                key={deg}
                d={
                  deg % 120 === 0
                    ? 'M78 2 L81 10 L89 13 L81 16 L78 24 L75 16 L67 13 L75 10 Z'
                    : 'M78 6 L83 13 L78 20 L73 13 Z'
                }
                fill={deg % 120 === 0 ? '#FFE066' : '#C7AEF5'}
                stroke="#2D1559"
                strokeWidth="2.2"
                transform={`rotate(${deg} 78 78)`}
              />
            ))}
          </>
        )}

        {themeId === 'space' && (
          <>
            <ellipse
              cx="78"
              cy="78"
              rx="73"
              ry="24"
              stroke="#1E4670"
              strokeWidth="4.2"
              strokeDasharray="11 7"
              transform="rotate(-24 78 78)"
            />
            <ellipse
              cx="78"
              cy="78"
              rx="66"
              ry="66"
              stroke="#6AC8E8"
              strokeWidth="2.4"
              strokeDasharray="3 12"
            />
            <path
              d="M144 43 L146.5 49 L152.5 51.5 L146.5 54 L144 60 L141.5 54 L135.5 51.5 L141.5 49 Z"
              fill="#FFE066"
              stroke="#102A47"
              strokeWidth="2.2"
            />
            <circle cx="14" cy="108" r="7" fill="#70CDF0" stroke="#102A47" strokeWidth="2.4" />
          </>
        )}

        {themeId === 'robots' && (
          <>
            <circle cx="78" cy="78" r="64" fill="none" stroke="#2B5B64" strokeWidth="5.5" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 78 78)`}>
                <rect
                  x="71"
                  y="4"
                  width="14"
                  height="13"
                  rx="2.6"
                  fill={deg % 60 === 0 ? '#D98245' : '#95BFC7'}
                  stroke="#17373E"
                  strokeWidth="2.4"
                />
                {deg % 60 === 0 && (
                  <circle cx="78" cy="21" r="2.6" fill="#FFFFFF" stroke="#17373E" strokeWidth="1.6" />
                )}
              </g>
            ))}
          </>
        )}

        {themeId === 'pirates' && (
          <>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 78 78)`}>
                <rect
                  x="74"
                  y="4"
                  width="8"
                  height="19"
                  rx="3.5"
                  fill={deg % 90 === 0 ? '#A65F26' : '#C98A3A'}
                  stroke="#3E2107"
                  strokeWidth="2.3"
                />
                <circle cx="78" cy="7" r="3.2" fill="#F4C74F" stroke="#3E2107" strokeWidth="1.9" />
              </g>
            ))}
            <circle cx="78" cy="78" r="62" stroke="#6E3B10" strokeWidth="7.5" />
            <circle cx="78" cy="78" r="62" stroke="#D19543" strokeWidth="3.2" strokeDasharray="8 6" />
          </>
        )}

        {themeId === 'ocean' && (
          <>
            <circle cx="78" cy="78" r="64" stroke="#0E6B78" strokeWidth="3.6" strokeDasharray="11 8" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <circle
                key={deg}
                cx="78"
                cy="12"
                r={deg % 120 === 0 ? 7.2 : 5.2}
                fill={deg % 120 === 0 ? '#FFB9AA' : '#A6EDF2'}
                stroke="#073A42"
                strokeWidth="2.2"
                transform={`rotate(${deg} 78 78)`}
              />
            ))}
          </>
        )}

        {themeId === 'winter' && (
          <>
            <circle cx="78" cy="78" r="61" stroke="#6BA7D6" strokeWidth="3" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 78 78)`}>
                <path
                  d="M78 2 L84 12 L78 22 L72 12 Z"
                  fill="#DCEEFB"
                  stroke="#1D4161"
                  strokeWidth="2.4"
                />
                <path d="M78 7 L81 11 L78 15 L75 11 Z" fill="#FFFFFF" stroke="none" />
              </g>
            ))}
            {[30, 90, 150, 210, 270, 330].map((deg) => (
              <circle
                key={deg}
                cx="78"
                cy="14"
                r="3.6"
                fill="#FFFFFF"
                stroke="#2D5F8A"
                strokeWidth="2"
                transform={`rotate(${deg} 78 78)`}
              />
            ))}
          </>
        )}

        {themeId === 'sweets' && (
          <>
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <circle
                key={deg}
                cx="78"
                cy="15"
                r="10.5"
                fill="#FFF4F8"
                stroke="#9E3A64"
                strokeWidth="2.5"
                transform={`rotate(${deg} 78 78)`}
              />
            ))}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <rect
                key={deg}
                x="73"
                y="10"
                width="10"
                height="4.4"
                rx="2.2"
                fill={deg % 135 === 0 ? '#F6C83A' : deg % 90 === 0 ? '#6CCEE0' : '#E85A8B'}
                stroke="#54122F"
                strokeWidth="1.4"
                transform={`rotate(${deg + 15} 78 78)`}
              />
            ))}
          </>
        )}

        {themeId === 'dragons' && (
          <>
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <path
                key={deg}
                d="M78 3 C68 12 69 22 78 24 C87 22 88 12 78 3 Z"
                fill={deg % 60 === 0 ? '#F7B438' : '#E04D1F'}
                stroke="#4A1204"
                strokeWidth="2.3"
                transform={`rotate(${deg} 78 78)`}
              />
            ))}
          </>
        )}

        {themeId === 'meadow' && (
          <>
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <ellipse
                key={deg}
                cx="78"
                cy="12"
                rx="8"
                ry="11"
                fill={deg % 60 === 0 ? '#FFFFFF' : '#FFE36B'}
                stroke="#486E1E"
                strokeWidth="2.3"
                transform={`rotate(${deg} 78 78)`}
              />
            ))}
          </>
        )}

        {themeId === 'music' && (
          <>
            <circle cx="78" cy="78" r="69" stroke="#261F24" strokeWidth="10" />
            <circle cx="78" cy="78" r="71" stroke="#7D243C" strokeWidth="2.5" />
            <circle cx="78" cy="78" r="66" stroke="#F2C138" strokeWidth="2.2" strokeDasharray="16 10" />
            {[0, 120, 240].map((deg) => (
              <circle
                key={deg}
                cx="78"
                cy="11"
                r="6"
                fill="#F5C74F"
                stroke="#571628"
                strokeWidth="2.2"
                transform={`rotate(${deg} 78 78)`}
              />
            ))}
          </>
        )}

        {themeId === 'circus' && (
          <>
            <circle cx="78" cy="78" r="67" stroke="#8F1919" strokeWidth="7" />
            <circle cx="78" cy="78" r="67" stroke="#D93832" strokeWidth="3.5" strokeDasharray="10 10" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <circle
                key={deg}
                cx="78"
                cy="11"
                r="5.6"
                fill={deg % 60 === 0 ? '#FFE875' : '#FFF7E8'}
                stroke="#781818"
                strokeWidth="2"
                className={!muted && deg % 60 === 0 ? 'animate-mt-bulb-blink' : undefined}
                transform={`rotate(${deg} 78 78)`}
              />
            ))}
          </>
        )}
      </svg>
    </div>
  );
}

/**
 * Full-bleed illustrated SVG floor anchored at the bottom edge of GameScreen.
 * Zero CSS drop-shadow, crisp thick #2B333C/theme outlines, safe-area bottom fill
 * matches the theme's solid ground color so no white gap appears under gesture bars.
 */
export function MatchThemeFloor({ themeId }: { themeId: MatchThemeId }) {
  const meta = MATCH_THEME_BY_ID[themeId];
  return (
    <div
      aria-hidden="true"
      style={{
        backgroundColor: meta.floorGroundColor,
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
      className="pointer-events-none select-none relative z-[1] w-full shrink-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 400 56"
        preserveAspectRatio="xMidYMax slice"
        shapeRendering="geometricPrecision"
        className="block w-full h-[46px] sm:h-[54px] -mt-[1px]"
        fill="none"
        stroke={INK}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {themeId === 'forest' && (
          <>
            <path d="M-4 34 Q80 14 190 32 T404 28 V58 H-4 Z" fill="#529E64" stroke="#1E4A2A" />
            <path d="M-4 40 Q120 22 250 38 T404 34 V58 H-4 Z" fill="#2E6B47" stroke="#1B4229" />
            {/* Grass tufts & pebbles */}
            <path d="M36 42 L32 34 M36 42 L40 33" stroke="#8BD687" strokeWidth="2.4" />
            <path d="M226 42 L222 33 M226 42 L231 35" stroke="#8BD687" strokeWidth="2.4" />
            <path d="M342 40 L339 32 M342 40 L347 34" stroke="#8BD687" strokeWidth="2.4" />
            <ellipse cx="148" cy="48" rx="8" ry="4" fill="#A9B5B8" stroke="#1B4229" strokeWidth="2" />
            <ellipse cx="294" cy="49" rx="6" ry="3" fill="#BFC9CC" stroke="#1B4229" strokeWidth="2" />
            {/* 3 cheerful red mushrooms */}
            <g>
              <rect x="78" y="34" width="7" height="10" rx="2.5" fill="#FFF7E6" stroke="#1B4229" strokeWidth="2" />
              <path d="M71 36 C71 25 92 25 92 36 Z" fill="#E0554A" stroke="#1B4229" strokeWidth="2.2" />
              <circle cx="78" cy="31" r="1.5" fill="#FFF8EC" stroke="none" />
              <circle cx="85" cy="32" r="1.3" fill="#FFF8EC" stroke="none" />
            </g>
            <g>
              <rect x="180" y="38" width="6" height="9" rx="2.2" fill="#FFF7E6" stroke="#1B4229" strokeWidth="2" />
              <path d="M174 40 C174 30 192 30 192 40 Z" fill="#E0554A" stroke="#1B4229" strokeWidth="2.2" />
              <circle cx="180" cy="35" r="1.3" fill="#FFF8EC" stroke="none" />
            </g>
            <g>
              <rect x="316" y="32" width="7" height="10" rx="2.5" fill="#FFF7E6" stroke="#1B4229" strokeWidth="2" />
              <path d="M309 34 C309 23 330 23 330 34 Z" fill="#E0554A" stroke="#1B4229" strokeWidth="2.2" />
              <circle cx="316" cy="29" r="1.5" fill="#FFF8EC" stroke="none" />
              <circle cx="323" cy="30" r="1.3" fill="#FFF8EC" stroke="none" />
            </g>
          </>
        )}

        {themeId === 'magic' && (
          <>
            <path d="M-4 32 Q60 16 125 32 Q195 14 275 30 Q340 16 404 30 V58 H-4 Z" fill="#6F4BB5" stroke="#2D1559" />
            <path d="M-4 40 Q90 26 190 40 Q300 24 404 38 V58 H-4 Z" fill="#432A73" stroke="#2D1559" />
            {/* Glowing crystals */}
            <path d="M62 46 L69 20 L77 46 Z" fill="#B996F5" stroke="#2D1559" strokeWidth="2.3" />
            <path d="M74 48 L80 30 L86 48 Z" fill="#E2CCF9" stroke="#2D1559" strokeWidth="2.1" />
            <path d="M214 48 L220 26 L227 48 Z" fill="#9E76E0" stroke="#2D1559" strokeWidth="2.2" />
            <path d="M332 45 L339 18 L347 45 Z" fill="#C9A8FA" stroke="#2D1559" strokeWidth="2.3" />
            <path d="M320 47 L326 31 L332 47 Z" fill="#FFE066" stroke="#2D1559" strokeWidth="2.1" />
            {/* Golden stars */}
            <path d="M138 22 L140 27 L145 29 L140 31 L138 36 L136 31 L131 29 L136 27 Z" fill="#FFE066" stroke="#2D1559" strokeWidth="1.9" />
            <path d="M280 20 L282 25 L287 27 L282 29 L280 34 L278 29 L273 27 L278 25 Z" fill="#FFF3A8" stroke="#2D1559" strokeWidth="1.9" />
            <circle cx="176" cy="40" r="2.8" fill="#FFE066" stroke="none" />
            <circle cx="30" cy="42" r="2.6" fill="#E2CCF9" stroke="none" />
          </>
        )}

        {themeId === 'space' && (
          <>
            <path d="M-4 34 Q200 14 404 34 V58 H-4 Z" fill="#94A6BA" stroke="#102A47" strokeWidth="2.8" />
            <path d="M-4 34 Q200 14 404 34" stroke="#E4F4FF" strokeWidth="2" />
            <path d="M-4 44 Q200 28 404 44 V58 H-4 Z" fill="#5B6D82" stroke="#102A47" strokeWidth="2.4" />
            {/* Moon craters */}
            <ellipse cx="64" cy="36" rx="16" ry="5.5" fill="#708398" stroke="#102A47" strokeWidth="2.2" />
            <ellipse cx="198" cy="33" rx="22" ry="6.5" fill="#708398" stroke="#102A47" strokeWidth="2.2" />
            <ellipse cx="330" cy="38" rx="15" ry="5" fill="#708398" stroke="#102A47" strokeWidth="2.2" />
            <ellipse cx="132" cy="48" rx="10" ry="3.5" fill="#445569" stroke="#102A47" strokeWidth="1.9" />
            {/* Friendly space rocks */}
            <path d="M266 36 L271 26 L280 28 L283 37 Z" fill="#C2D0DE" stroke="#102A47" strokeWidth="2.1" />
            <path d="M28 40 L33 32 L40 34 L42 41 Z" fill="#C2D0DE" stroke="#102A47" strokeWidth="2.1" />
            <circle cx="106" cy="24" r="2.6" fill="#FFE066" stroke="none" />
            <circle cx="304" cy="22" r="2.4" fill="#A6EAFC" stroke="none" />
          </>
        )}

        {themeId === 'robots' && (
          <>
            <rect x="-4" y="22" width="408" height="36" fill="#6F9BA3" stroke="#1C3F46" strokeWidth="2.8" />
            {/* Conveyor diagonal stripes band */}
            <rect x="-4" y="34" width="408" height="14" fill="#D9A33A" stroke="#1C3F46" strokeWidth="2.4" />
            {[0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384].map((x) => (
              <path
                key={x}
                d={`M${x} 48 L${x + 12} 34 H${x + 24} L${x + 12} 48 Z`}
                fill="#354C52"
                stroke="none"
              />
            ))}
            <rect x="-4" y="48" width="408" height="12" fill="#456B73" stroke="#1C3F46" strokeWidth="2.2" />
            {/* Rivets & glowing LEDs */}
            {[28, 92, 156, 220, 284, 348].map((x, i) => (
              <circle
                key={x}
                cx={x}
                cy="28"
                r="4"
                fill={i % 2 === 0 ? '#63E2C6' : '#F2B83B'}
                stroke="#1C3F46"
                strokeWidth="2"
              />
            ))}
            {[60, 124, 188, 252, 316, 380].map((x) => (
              <circle key={x} cx={x} cy="28" r="2.4" fill="#DCECEF" stroke="#1C3F46" strokeWidth="1.7" />
            ))}
          </>
        )}

        {themeId === 'pirates' && (
          <>
            <path d="M-4 32 Q100 18 210 34 T404 28 V58 H-4 Z" fill="#F2D194" stroke="#543110" />
            <path d="M-4 40 Q130 28 270 42 T404 38 V58 H-4 Z" fill="#D4A564" stroke="#543110" />
            {/* Wooden chest peeking out of sand */}
            <g>
              <rect x="64" y="24" width="34" height="22" rx="3" fill="#9E5E2A" stroke="#543110" strokeWidth="2.5" />
              <line x1="64" y1="33" x2="98" y2="33" stroke="#543110" strokeWidth="2.4" />
              <rect x="78" y="30" width="6" height="7" rx="1.5" fill="#F4C74F" stroke="#543110" strokeWidth="1.8" />
            </g>
            {/* Driftwood planks */}
            <rect x="242" y="34" width="34" height="9" rx="2.5" fill="#B5753C" stroke="#543110" strokeWidth="2.2" transform="rotate(-6 259 38)" />
            {/* Starfish & shell */}
            <path
              d="M174 34 L176.8 39.8 L183 40.6 L178.4 45 L179.5 51 L174 48 L168.5 51 L169.6 45 L165 40.6 L171.2 39.8 Z"
              fill="#E86F4A"
              stroke="#543110"
              strokeWidth="2"
            />
            <path d="M326 44 C326 33 344 33 344 44 Z" fill="#FFF4E0" stroke="#543110" strokeWidth="2" />
            <circle cx="132" cy="46" r="2.2" fill="#A67437" stroke="none" />
            <circle cx="304" cy="48" r="2.4" fill="#A67437" stroke="none" />
          </>
        )}

        {themeId === 'ocean' && (
          <>
            <path d="M-4 36 Q110 22 220 38 T404 32 V58 H-4 Z" fill="#F2DEC0" stroke="#094B54" />
            <path d="M-4 44 Q140 34 270 46 T404 42 V58 H-4 Z" fill="#D9C096" stroke="#094B54" />
            {/* Swaying seaweed */}
            <path d="M40 46 Q34 32 42 22 Q48 16 42 10" stroke="#2D9668" strokeWidth="5.5" />
            <path d="M52 48 Q58 36 52 26" stroke="#48B884" strokeWidth="4.5" />
            <path d="M352 48 Q346 34 354 22 Q360 16 354 10" stroke="#2D9668" strokeWidth="5.5" />
            {/* Pastel rounded corals */}
            <path d="M126 46 V28 M126 34 L118 28 M126 34 L135 28" stroke="#F0887A" strokeWidth="7" />
            <path d="M126 46 V28 M126 34 L118 28 M126 34 L135 28" stroke="#FFB8AD" strokeWidth="3.2" />
            <circle cx="268" cy="36" r="8" fill="#E89EC4" stroke="#094B54" strokeWidth="2.3" />
            <circle cx="280" cy="40" r="6" fill="#F5B88E" stroke="#094B54" strokeWidth="2.2" />
            {/* Smooth pebbles & bubbles */}
            <ellipse cx="198" cy="48" rx="9" ry="4" fill="#9BBEC2" stroke="#094B54" strokeWidth="2" />
            <circle cx="94" cy="20" r="4" fill="#DDF8FA" stroke="#094B54" strokeWidth="2" />
            <circle cx="232" cy="18" r="3.5" fill="#FFFFFF" stroke="#094B54" strokeWidth="1.9" />
          </>
        )}

        {themeId === 'winter' && (
          <>
            <path d="M-4 32 Q95 14 210 34 T404 28 V58 H-4 Z" fill="#FFFFFF" stroke="#2D5F8A" strokeWidth="2.6" />
            <path d="M-4 40 Q120 26 260 42 T404 38 V58 H-4 Z" fill="#CFE5F7" stroke="#2D5F8A" strokeWidth="2.4" />
            {/* Tiny snow-capped firs */}
            <g>
              <path d="M56 36 L66 16 L76 36 Z" fill="#468096" stroke="#1D4161" strokeWidth="2.2" />
              <path d="M61 26 L66 16 L71 26 Z" fill="#FFFFFF" stroke="#1D4161" strokeWidth="1.8" />
            </g>
            <g>
              <path d="M332 38 L342 18 L352 38 Z" fill="#468096" stroke="#1D4161" strokeWidth="2.2" />
              <path d="M337 28 L342 18 L347 28 Z" fill="#FFFFFF" stroke="#1D4161" strokeWidth="1.8" />
            </g>
            {/* Ice crystals */}
            <path d="M148 44 L155 24 L163 44 Z" fill="#9ED0F5" stroke="#2D5F8A" strokeWidth="2.2" />
            <path d="M242 46 L248 28 L255 46 Z" fill="#B8DCF8" stroke="#2D5F8A" strokeWidth="2.2" />
            <circle cx="196" cy="40" r="3" fill="#FFFFFF" stroke="#2D5F8A" strokeWidth="1.8" />
            <circle cx="294" cy="42" r="2.6" fill="#FFFFFF" stroke="#2D5F8A" strokeWidth="1.8" />
          </>
        )}

        {themeId === 'sweets' && (
          <>
            <path d="M-4 34 Q60 16 120 34 Q180 18 240 34 Q300 18 360 34 Q385 26 404 32 V58 H-4 Z" fill="#FFF3D9" stroke="#732445" strokeWidth="2.6" />
            <path d="M-4 40 Q80 26 160 40 Q240 26 320 40 Q370 30 404 38 V58 H-4 Z" fill="#ED9EC0" stroke="#732445" strokeWidth="2.5" />
            {/* Wafer edge peeks */}
            <rect x="64" y="28" width="26" height="10" rx="5" fill="#E8B27A" stroke="#732445" strokeWidth="2.2" />
            <rect x="292" y="26" width="26" height="10" rx="5" fill="#E8B27A" stroke="#732445" strokeWidth="2.2" />
            {/* Macaron dome */}
            <path d="M188 40 C188 28 214 28 214 40 Z" fill="#8CD9C4" stroke="#732445" strokeWidth="2.2" />
            <rect x="187" y="40" width="28" height="4" rx="2" fill="#FFFFFF" stroke="#732445" strokeWidth="1.8" />
            {/* Colorful sprinkles */}
            <line x1="36" y1="45" x2="44" y2="43" stroke="#F6C83A" strokeWidth="3.8" />
            <line x1="126" y1="44" x2="134" y2="46" stroke="#5CB5D9" strokeWidth="3.8" />
            <line x1="252" y1="45" x2="260" y2="43" stroke="#70C782" strokeWidth="3.8" />
            <line x1="354" y1="44" x2="362" y2="47" stroke="#F6C83A" strokeWidth="3.8" />
          </>
        )}

        {themeId === 'dragons' && (
          <>
            <path d="M-4 32 Q70 18 140 34 Q210 16 280 34 Q345 18 404 32 V58 H-4 Z" fill="#6E5650" stroke="#3B1A12" strokeWidth="2.6" />
            <path d="M-4 40 Q100 28 200 42 T404 38 V58 H-4 Z" fill="#4A3936" stroke="#3B1A12" strokeWidth="2.5" />
            {/* Friendly glowing amber lava veins */}
            <path d="M58 42 Q76 48 92 42 Q108 38 124 46" stroke="#F2B83B" strokeWidth="3.2" />
            <path d="M242 40 Q262 48 282 42 Q302 36 324 45" stroke="#F27E2E" strokeWidth="3.2" />
            <path d="M168 48 Q184 42 204 48" stroke="#FFD44D" strokeWidth="2.8" />
            {/* Warm sparks */}
            <circle cx="88" cy="22" r="3" fill="#FFD44D" stroke="#6E2A0B" strokeWidth="1.7" />
            <circle cx="204" cy="20" r="3.4" fill="#F27E2E" stroke="#6E2A0B" strokeWidth="1.7" />
            <circle cx="316" cy="24" r="2.8" fill="#FFD44D" stroke="#6E2A0B" strokeWidth="1.7" />
          </>
        )}

        {themeId === 'meadow' && (
          <>
            <path d="M-4 34 Q110 14 230 34 T404 28 V58 H-4 Z" fill="#8CD457" stroke="#314C12" />
            <path d="M-4 40 Q135 24 270 40 T404 36 V58 H-4 Z" fill="#5DA63A" stroke="#314C12" />
            {/* Grass tufts */}
            <path d="M36 42 L32 33 M36 42 L40 32" stroke="#B6EC83" strokeWidth="2.5" />
            <path d="M214 44 L210 35 M214 44 L218 34" stroke="#B6EC83" strokeWidth="2.5" />
            <path d="M364 42 L360 34 M364 42 L369 34" stroke="#B6EC83" strokeWidth="2.5" />
            {/* White daisies & yellow dandelions */}
            {[88, 258].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="34" r="5" fill="#FFFFFF" stroke="#314C12" strokeWidth="2" />
                <circle cx={cx} cy="34" r="2.4" fill="#F8C62E" stroke="none" />
              </g>
            ))}
            {[156, 326].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="38" r="5.2" fill="#F8C62E" stroke="#6E4E00" strokeWidth="2" />
                <circle cx={cx} cy="38" r="2" fill="#FFF3B0" stroke="none" />
              </g>
            ))}
          </>
        )}

        {themeId === 'music' && (
          <>
            {/* Rounded warm wooden concert stage */}
            <path d="M-4 32 Q200 18 404 32 V58 H-4 Z" fill="#8C483B" stroke="#3B101C" strokeWidth="2.8" />
            <path d="M-4 40 Q200 28 404 40 V58 H-4 Z" fill="#5E2434" stroke="#3B101C" strokeWidth="2.6" />
            {/* Stage planks */}
            {[72, 136, 200, 264, 328].map((x) => (
              <line key={x} x1={x} y1="26" x2={x} y2="36" stroke="#3B101C" strokeWidth="2" opacity="0.5" />
            ))}
            {/* Row of golden footlight bulbs */}
            {[36, 84, 132, 180, 228, 276, 324, 372].map((cx) => (
              <circle
                key={cx}
                cx={cx}
                cy="39"
                r="4.5"
                fill="#FFE680"
                stroke="#3B101C"
                strokeWidth="2.2"
              />
            ))}
          </>
        )}

        {themeId === 'circus' && (
          <>
            {/* Red & cream circus ring edge with scallops */}
            <rect x="-4" y="30" width="408" height="30" fill="#C4342F" stroke="#6E1212" strokeWidth="2.6" />
            {[0, 40, 80, 120, 160, 200, 240, 280, 320, 360].map((x, i) => (
              <path
                key={x}
                d={`M${x} 30 Q${x + 20} 48 ${x + 40} 30 Z`}
                fill={i % 2 === 0 ? '#FFF7EC' : '#E03E36'}
                stroke="#6E1212"
                strokeWidth="2.4"
              />
            ))}
            {/* Glowing bulbs */}
            {[20, 60, 100, 140, 180, 220, 260, 300, 340, 380].map((cx) => (
              <circle key={cx} cx={cx} cy="30" r="3.6" fill="#FFE875" stroke="#6E1212" strokeWidth="2" />
            ))}
            {/* Cheerful confetti dots */}
            <rect x="44" y="45" width="7" height="4" rx="1.5" fill="#F6C83A" stroke="none" transform="rotate(-18 47 47)" />
            <rect x="164" y="46" width="7" height="4" rx="1.5" fill="#70D1E0" stroke="none" transform="rotate(22 167 48)" />
            <rect x="284" y="44" width="7" height="4" rx="1.5" fill="#F6C83A" stroke="none" transform="rotate(-14 287 46)" />
            <circle cx="352" cy="48" r="2.8" fill="#FFF7EC" stroke="none" />
          </>
        )}
      </svg>
    </div>
  );
}
