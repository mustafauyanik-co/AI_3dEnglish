export type ExpressionKey =
  | 'mutlu'
  | 'saskin'
  | 'uzgun'
  | 'kizgin'
  | 'neseli'
  | 'dusunen';

export type SettingTheme =
  | 'balcony'
  | 'bedroom'
  | 'kitchen'
  | 'park'
  | 'school'
  | 'space'
  | 'forest'
  | 'sea';

export type StoryMode = 'gercek' | 'abarti';

export type CefrLevel = 'A2' | 'A2–B1' | 'B1';

export interface VocabItem {
  term: string;
  partOfSpeech: string;
  definition: string;
  example: string;
}

export interface ListeningQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sceneIndex: number;
}

export interface SpeakingPrompt {
  id: string;
  phrase: string;
  focusTip: string;
  stressHint: string;
  sceneIndex: number;
}

export interface VocabSpotlight {
  term: string;
  stress: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  photoKey: string;
}

export interface SceneAsset {
  videoUrl?: string;
  videoFilename?: string;
  videoDuration?: number;
  audioUrl?: string;
  audioFilename?: string;
}

export interface Scene {
  id: string;
  title: string;
  beat: string;
  durationSeconds: number;
  expression: ExpressionKey;
  settingTheme: SettingTheme;
  cameraCue: string;
  sfx: string;
  photoKey?: string;
  photoCaption?: string;
  spotlights?: VocabSpotlight[];
  narratorPose?:
    | 'explain'
    | 'pointRight'
    | 'count'
    | 'shrug'
    | 'listen'
    | 'wave'
    | 'think'
    | 'laugh'
    | 'shock'
    | 'sad'
    | 'idle';
  gercekText: string;
  abartiText: string;
  gercekBadge: string;
  abartiBadge: string;
  videoPromptGercek: string;
  videoPromptAbarti: string;
  assets: {
    gercek: SceneAsset;
    abarti: SceneAsset;
  };
}

export interface Episode {
  id: string;
  episodeNumber: number;
  title: string;
  logline: string;
  moral: string;
  targetAge: string;
  cefrLevel: CefrLevel;
  topic: string;
  grammarFocus: string;
  vocabulary: VocabItem[];
  listeningQuestions: ListeningQuestion[];
  speakingPrompts: SpeakingPrompt[];
  scenes: Scene[];
  createdAt: string;
  mergedFilmUrl?: string;
  mergedFilmFilename?: string;
}

export type AppTab = 'player' | 'practice' | 'scenes' | 'character' | 'create';
