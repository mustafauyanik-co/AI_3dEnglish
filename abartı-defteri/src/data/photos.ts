import busClouds from '../assets/images/photo_bus_clouds_1798128103575.jpg';
import busRain from '../assets/images/photo_bus_rain_1798128105122.jpg';
import busPuddle from '../assets/images/photo_bus_puddle_1798128103203.jpg';
import busTea from '../assets/images/photo_bus_tea_1798128104514.jpg';

import deskMess from '../assets/images/photo_desk_mess_1798128106465.jpg';
import sofaSearch from '../assets/images/photo_sofa_search_1798128106480.jpg';
import parkBench from '../assets/images/photo_park_bench_1798128121595.jpg';
import libraryShelves from '../assets/images/photo_library_shelves_1798128121799.jpg';

import marketOverview from '../assets/images/photo_market_overview_1798128123212.jpg';
import marketTomatoes from '../assets/images/photo_market_tomatoes_1798128121120.jpg';
import marketBakery from '../assets/images/photo_market_bakery_1798128121904.jpg';
import marketHoney from '../assets/images/photo_market_honey_1798128122683.jpg';

import morningWakeup from '../assets/images/morning_wakeup_1798129077684.jpg';
import morningBrush from '../assets/images/morning_brush_1798129077486.jpg';
import morningBreakfast from '../assets/images/morning_breakfast_1798129079833.jpg';
import morningBackpack from '../assets/images/morning_backpack_1798129080322.jpg';
import morningCrosswalk from '../assets/images/morning_crosswalk_1798129080770.jpg';
import morningClassroom from '../assets/images/morning_classroom_1798129079553.jpg';

export type StoryPhotoKey =
  | 'morning_wakeup'
  | 'morning_brush'
  | 'morning_breakfast'
  | 'morning_backpack'
  | 'morning_crosswalk'
  | 'morning_classroom'
  | 'bus_clouds'
  | 'bus_rain'
  | 'bus_puddle'
  | 'bus_tea'
  | 'desk_mess'
  | 'sofa_search'
  | 'park_bench'
  | 'library_shelves'
  | 'market_overview'
  | 'market_tomatoes'
  | 'market_bakery'
  | 'market_honey';

export interface StoryPhotoMeta {
  src: string;
  alt: string;
  atmosphere: 'rain' | 'dust' | 'golden' | 'cozy';
}

export const STORY_PHOTOS: Record<StoryPhotoKey, StoryPhotoMeta> = {
  morning_wakeup: {
    src: morningWakeup,
    alt: 'Warm sunlit bedroom with an alarm clock showing seven o clock',
    atmosphere: 'golden',
  },
  morning_brush: {
    src: morningBrush,
    alt: 'Clean bathroom sink with a blue toothbrush, toothpaste, and glass of water',
    atmosphere: 'dust',
  },
  morning_breakfast: {
    src: morningBreakfast,
    alt: 'Wooden breakfast table with toast, cheese, tomatoes, a boiled egg, and orange juice',
    atmosphere: 'cozy',
  },
  morning_backpack: {
    src: morningBackpack,
    alt: 'Navy blue school backpack with notebooks, pencil case, water bottle, and sneakers',
    atmosphere: 'golden',
  },
  morning_crosswalk: {
    src: morningCrosswalk,
    alt: 'Sunny neighborhood street with a white striped crosswalk leading to school',
    atmosphere: 'golden',
  },
  morning_classroom: {
    src: morningClassroom,
    alt: 'Bright sunny elementary school classroom with wooden desks and open notebooks',
    atmosphere: 'golden',
  },
  bus_clouds: {
    src: busClouds,
    alt: 'Leafy city bus stop shelter under gathering rain clouds',
    atmosphere: 'rain',
  },
  bus_rain: {
    src: busRain,
    alt: 'Blue umbrella leaning on a bus stop bench in the rain',
    atmosphere: 'rain',
  },
  bus_puddle: {
    src: busPuddle,
    alt: 'Sidewalk puddle ripples reflecting approaching yellow city bus headlights',
    atmosphere: 'rain',
  },
  bus_tea: {
    src: busTea,
    alt: 'Steaming mug of lemon tea by a rain-streaked home window',
    atmosphere: 'cozy',
  },
  desk_mess: {
    src: deskMess,
    alt: 'Sunlit wooden study desk with open notebooks and a blue backpack',
    atmosphere: 'dust',
  },
  sofa_search: {
    src: sofaSearch,
    alt: 'Cozy living room sofa with lifted cushions during a book search',
    atmosphere: 'dust',
  },
  park_bench: {
    src: parkBench,
    alt: 'Quiet wooden park bench surrounded by golden autumn leaves',
    atmosphere: 'golden',
  },
  library_shelves: {
    src: libraryShelves,
    alt: 'Bright neighborhood public library with oak bookshelves',
    atmosphere: 'dust',
  },
  market_overview: {
    src: marketOverview,
    alt: 'Vibrant outdoor Saturday farmers market street with striped awnings',
    atmosphere: 'golden',
  },
  market_tomatoes: {
    src: marketTomatoes,
    alt: 'Wooden crates of ripe red tomatoes, cucumbers, and fresh herbs',
    atmosphere: 'golden',
  },
  market_bakery: {
    src: marketBakery,
    alt: 'Artisan market bakery counter with golden sourdough loaves and pastries',
    atmosphere: 'cozy',
  },
  market_honey: {
    src: marketHoney,
    alt: 'Glass jars of amber honey beside baskets of oranges and apples',
    atmosphere: 'golden',
  },
};

export function resolveScenePhoto(photoKey?: string, settingTheme?: string): StoryPhotoMeta {
  if (photoKey && photoKey in STORY_PHOTOS) {
    return STORY_PHOTOS[photoKey as StoryPhotoKey];
  }
  switch (settingTheme) {
    case 'park':
    case 'forest':
      return STORY_PHOTOS.park_bench;
    case 'school':
      return STORY_PHOTOS.library_shelves;
    case 'bedroom':
      return STORY_PHOTOS.desk_mess;
    case 'kitchen':
      return STORY_PHOTOS.market_bakery;
    case 'sea':
      return STORY_PHOTOS.bus_puddle;
    case 'space':
      return STORY_PHOTOS.bus_tea;
    case 'balcony':
    default:
      return STORY_PHOTOS.market_overview;
  }
}
