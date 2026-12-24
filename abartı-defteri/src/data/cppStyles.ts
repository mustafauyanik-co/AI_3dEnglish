export interface CppStyleRecipe {
  id: string;
  recipeNumber?: number;
  label: string;
  subtitle: string;
  family: string;
  mood: string;
  palette: [string, string, string, string, string];
  // Real 3D WebGL lighting rig synchronized with the recipe
  keyColor: string;
  keyIntensity: number;
  keyPos: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  rimColor: string;
  rimIntensity: number;
  rimPos: [number, number, number];
  fillColor: string;
  fillIntensity: number;
  exposure: number;
  // Subtle photo grade harmonizing the full-screen story backdrop with the 3D host
  photoFilter: string;
  tintOverlay: string;
  atmosphereHint: 'none' | 'rain' | 'warmDust' | 'sunsetGlow';
  // Parameters passed directly into the C++ procedural MP4 renderer
  cppCameraOrbit: number;
  cppWetRoad: boolean;
  cppFogDensity: number;
}

// Verified recipes sourced directly from https://github.com/petergpt/cpp-3d-styles
export const CPP_STYLES: CppStyleRecipe[] = [
  {
    id: 'natural',
    label: 'Doğal Gün Işığı',
    subtitle: 'Temiz sıcak stüdyo',
    family: 'Editorial',
    mood: 'Clear',
    palette: ['#223047', '#4A76A8', '#7FA5C8', '#E9DFCE', '#FFF6E6'],
    keyColor: '#FFF3E0',
    keyIntensity: 2.35,
    keyPos: [2.6, 3.2, 3.8],
    hemiSky: '#DCEBFF',
    hemiGround: '#8C7A68',
    hemiIntensity: 1.15,
    rimColor: '#CBE0FF',
    rimIntensity: 0.95,
    rimPos: [-2.4, 2.6, -2.5],
    fillColor: '#E4EEFA',
    fillIntensity: 0.65,
    exposure: 1.08,
    photoFilter: 'contrast(1.03) saturate(1.06) brightness(1.0)',
    tintOverlay: 'transparent',
    atmosphereHint: 'none',
    cppCameraOrbit: 0.14,
    cppWetRoad: false,
    cppFogDensity: 0.08,
  },
  {
    id: 'cpp-503',
    recipeNumber: 503,
    label: '#503 Wet Streets',
    subtitle: 'Yağmurlu sinematik',
    family: 'Cinematography',
    mood: 'Dreamlike',
    palette: ['#1f2425', '#2f545d', '#533a31', '#7a6d58', '#c2b088'],
    keyColor: '#F3D093',
    keyIntensity: 2.15,
    keyPos: [3.2, 2.8, 2.6],
    hemiSky: '#3A6B78',
    hemiGround: '#24201E',
    hemiIntensity: 0.92,
    rimColor: '#5CC2D6',
    rimIntensity: 1.55,
    rimPos: [-2.8, 2.2, -2.2],
    fillColor: '#3B6570',
    fillIntensity: 0.55,
    exposure: 1.05,
    photoFilter: 'contrast(1.1) saturate(0.92) brightness(0.92)',
    tintOverlay: 'linear-gradient(180deg, rgba(31,36,37,0.22) 0%, rgba(47,84,93,0.18) 100%)',
    atmosphereHint: 'rain',
    cppCameraOrbit: 0.24,
    cppWetRoad: true,
    cppFogDensity: 0.16,
  },
  {
    id: 'cpp-315',
    recipeNumber: 315,
    label: '#315 Sunset',
    subtitle: 'Gün batımı sıcaklığı',
    family: 'Architecture',
    mood: 'Awe',
    palette: ['#2d3148', '#814d5a', '#6e5f55', '#d86e5c', '#af8954'],
    keyColor: '#FF9E70',
    keyIntensity: 2.5,
    keyPos: [3.5, 1.9, 2.4],
    hemiSky: '#8F6174',
    hemiGround: '#3E2D36',
    hemiIntensity: 0.95,
    rimColor: '#FFB085',
    rimIntensity: 1.35,
    rimPos: [-2.6, 1.8, -2.4],
    fillColor: '#5A4A72',
    fillIntensity: 0.5,
    exposure: 1.06,
    photoFilter: 'contrast(1.07) saturate(1.14) brightness(0.96)',
    tintOverlay: 'linear-gradient(140deg, rgba(216,110,92,0.14) 0%, rgba(45,49,72,0.18) 100%)',
    atmosphereHint: 'sunsetGlow',
    cppCameraOrbit: 0.2,
    cppWetRoad: false,
    cppFogDensity: 0.12,
  },
  {
    id: 'cpp-12',
    recipeNumber: 12,
    label: '#12 Backlit',
    subtitle: 'Atmosferik arka ışık',
    family: 'Atmosphere',
    mood: 'Awe',
    palette: ['#606d85', '#baa298', '#3e424e', '#807273', '#e0d0bb'],
    keyColor: '#F5E4D0',
    keyIntensity: 1.95,
    keyPos: [2.0, 3.0, 3.2],
    hemiSky: '#9AA8BF',
    hemiGround: '#595051',
    hemiIntensity: 1.2,
    rimColor: '#FFEBD6',
    rimIntensity: 1.85,
    rimPos: [0.6, 2.8, -3.2],
    fillColor: '#B5C2D6',
    fillIntensity: 0.72,
    exposure: 1.1,
    photoFilter: 'contrast(1.02) saturate(0.88) brightness(1.02)',
    tintOverlay: 'linear-gradient(180deg, rgba(224,208,187,0.12) 0%, rgba(62,66,78,0.12) 100%)',
    atmosphereHint: 'warmDust',
    cppCameraOrbit: 0.16,
    cppWetRoad: false,
    cppFogDensity: 0.18,
  },
  {
    id: 'cpp-404',
    recipeNumber: 404,
    label: '#404 Warm Silk',
    subtitle: 'Altın sinema tonu',
    family: 'Materials',
    mood: 'Elegant',
    palette: ['#56472f', '#221216', '#cab685', '#c7954e', '#8b562a'],
    keyColor: '#FFD591',
    keyIntensity: 2.55,
    keyPos: [2.8, 2.9, 3.4],
    hemiSky: '#B89B6E',
    hemiGround: '#331E18',
    hemiIntensity: 0.9,
    rimColor: '#E8B566',
    rimIntensity: 1.25,
    rimPos: [-2.2, 2.2, -2.2],
    fillColor: '#8F6F4E',
    fillIntensity: 0.48,
    exposure: 1.07,
    photoFilter: 'contrast(1.09) saturate(1.12) brightness(0.95)',
    tintOverlay: 'linear-gradient(180deg, rgba(199,149,78,0.14) 0%, rgba(34,18,22,0.16) 100%)',
    atmosphereHint: 'warmDust',
    cppCameraOrbit: 0.18,
    cppWetRoad: false,
    cppFogDensity: 0.11,
  },
  {
    id: 'cpp-1',
    recipeNumber: 1,
    label: '#1 Minute Hand',
    subtitle: 'Zümrüt & pirinç',
    family: 'Materials',
    mood: 'Elegant',
    palette: ['#2d3c34', '#6f5736', '#bf904c', '#b7aa73', '#da5938'],
    keyColor: '#F6D99F',
    keyIntensity: 2.3,
    keyPos: [2.9, 3.0, 3.0],
    hemiSky: '#5E7C6B',
    hemiGround: '#3A2E20',
    hemiIntensity: 0.96,
    rimColor: '#E09D58',
    rimIntensity: 1.15,
    rimPos: [-2.5, 2.4, -2.0],
    fillColor: '#5B7364',
    fillIntensity: 0.56,
    exposure: 1.08,
    photoFilter: 'contrast(1.06) saturate(1.02) brightness(0.95)',
    tintOverlay: 'linear-gradient(160deg, rgba(45,60,52,0.16) 0%, rgba(191,144,76,0.1) 100%)',
    atmosphereHint: 'warmDust',
    cppCameraOrbit: 0.22,
    cppWetRoad: false,
    cppFogDensity: 0.1,
  },
];

export const CPP_STYLE_MAP: Record<string, CppStyleRecipe> = Object.fromEntries(
  CPP_STYLES.map((s) => [s.id, s])
);

export function getCppStyle(id?: string): CppStyleRecipe {
  return (id && CPP_STYLE_MAP[id]) || CPP_STYLES[0];
}
