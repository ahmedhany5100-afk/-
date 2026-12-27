export interface LocationPref {
  name: string;
  country: string;
  lat: number;
  lng: number;
  method: 'Egyptian' | 'UmmAlQura' | 'MWL' | 'Karachi' | 'Dubai' | 'Qatar' | 'Kuwait';
}

export interface WirdPlan {
  mode: 'khatma30' | 'custom';
  dailyPages: number;
  currentPage: number;
  completedDays: number;
  lastReadDate: string;
  startDate: string;
}

export interface SavedBookmark {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  textSnippet: string;
  savedAt: string;
}

export interface SavedAudioPosition {
  type: 'reciter' | 'radio';
  reciterId: string;
  reciterName: string;
  surahNumber: number;
  surahName: string;
  url: string;
  currentTime: number;
  duration: number;
  updatedAt: number;
}

export interface AppSettings {
  location: LocationPref;
  adhanEnabled: boolean;
  adhanVoice: 'makkah' | 'madinah' | 'afasy' | 'egypt';
  salawatEnabled: boolean;
  salawatVoice: 'voice' | 'short' | 'abdelbast';
  salawatIntervalMinutes: number;
  lastSalawatSentAt: number;
  tasbeehTotal: number;
  tasbeehSession: number;
  tasbeehPhrase: string;
  tasbeehStyle: 'royal' | 'amber' | 'emerald' | 'pearl' | 'ring';
  storyVoice: 'Charon' | 'Zephyr' | 'Kore';
  wirdPlan: WirdPlan;
  quranFontSize: number;
  lastSurah: number;
  bookmarks: SavedBookmark[];
  adhkarProgress: Record<string, Record<string, number>>;
  lastAudio: SavedAudioPosition | null;
}

export const PRESET_CITIES: LocationPref[] = [
  // جميع محافظات مصر (تبدأ بحلوان ثم القاهرة)
  { name: 'حلوان', country: 'مصر', lat: 29.8414, lng: 31.3008, method: 'Egyptian' },
  { name: 'القاهرة', country: 'مصر', lat: 30.0444, lng: 31.2357, method: 'Egyptian' },
  { name: 'الجيزة', country: 'مصر', lat: 30.0131, lng: 31.2089, method: 'Egyptian' },
  { name: 'الإسكندرية', country: 'مصر', lat: 31.2001, lng: 29.9187, method: 'Egyptian' },
  { name: 'القليوبية', country: 'مصر', lat: 30.4591, lng: 31.1786, method: 'Egyptian' },
  { name: 'الشرقية', country: 'مصر', lat: 30.5877, lng: 31.502, method: 'Egyptian' },
  { name: 'الدقهلية', country: 'مصر', lat: 31.0409, lng: 31.3785, method: 'Egyptian' },
  { name: 'الغربية', country: 'مصر', lat: 30.7865, lng: 31.0004, method: 'Egyptian' },
  { name: 'المنوفية', country: 'مصر', lat: 30.5526, lng: 31.0101, method: 'Egyptian' },
  { name: 'البحيرة', country: 'مصر', lat: 31.0364, lng: 30.4682, method: 'Egyptian' },
  { name: 'كفر الشيخ', country: 'مصر', lat: 31.1107, lng: 30.9388, method: 'Egyptian' },
  { name: 'دمياط', country: 'مصر', lat: 31.4175, lng: 31.8144, method: 'Egyptian' },
  { name: 'بورسعيد', country: 'مصر', lat: 31.2653, lng: 32.3019, method: 'Egyptian' },
  { name: 'الإسماعيلية', country: 'مصر', lat: 30.5965, lng: 32.2715, method: 'Egyptian' },
  { name: 'السويس', country: 'مصر', lat: 29.9668, lng: 32.5498, method: 'Egyptian' },
  { name: 'شمال سيناء', country: 'مصر', lat: 31.1321, lng: 33.8033, method: 'Egyptian' },
  { name: 'جنوب سيناء', country: 'مصر', lat: 28.2417, lng: 33.6222, method: 'Egyptian' },
  { name: 'الفيوم', country: 'مصر', lat: 29.3084, lng: 30.8428, method: 'Egyptian' },
  { name: 'بني سويف', country: 'مصر', lat: 29.0661, lng: 31.0994, method: 'Egyptian' },
  { name: 'المنيا', country: 'مصر', lat: 28.1099, lng: 30.7503, method: 'Egyptian' },
  { name: 'أسيوط', country: 'مصر', lat: 27.1809, lng: 31.1837, method: 'Egyptian' },
  { name: 'سوهاج', country: 'مصر', lat: 26.5569, lng: 31.6948, method: 'Egyptian' },
  { name: 'قنا', country: 'مصر', lat: 26.1551, lng: 32.716, method: 'Egyptian' },
  { name: 'الأقصر', country: 'مصر', lat: 25.6872, lng: 32.6396, method: 'Egyptian' },
  { name: 'أسوان', country: 'مصر', lat: 24.0889, lng: 32.8998, method: 'Egyptian' },
  { name: 'البحر الأحمر', country: 'مصر', lat: 27.2579, lng: 33.8116, method: 'Egyptian' },
  { name: 'الوادي الجديد', country: 'مصر', lat: 25.439, lng: 30.5586, method: 'Egyptian' },
  { name: 'مطروح', country: 'مصر', lat: 31.3543, lng: 27.2373, method: 'Egyptian' },
  // عواصم عربية وعالمية
  { name: 'مكة المكرمة', country: 'السعودية', lat: 21.4225, lng: 39.8262, method: 'UmmAlQura' },
  { name: 'المدينة المنورة', country: 'السعودية', lat: 24.4672, lng: 39.6024, method: 'UmmAlQura' },
  { name: 'الرياض', country: 'السعودية', lat: 24.7136, lng: 46.6753, method: 'UmmAlQura' },
  { name: 'جدة', country: 'السعودية', lat: 21.5433, lng: 39.1728, method: 'UmmAlQura' },
  { name: 'دبي', country: 'الإمارات', lat: 25.2048, lng: 55.2708, method: 'Dubai' },
  { name: 'أبوظبي', country: 'الإمارات', lat: 24.4539, lng: 54.3773, method: 'Dubai' },
  { name: 'الكويت', country: 'الكويت', lat: 29.3759, lng: 47.9774, method: 'Kuwait' },
  { name: 'الدوحة', country: 'قطر', lat: 25.2854, lng: 51.531, method: 'Qatar' },
  { name: 'عمّان', country: 'الأردن', lat: 31.9454, lng: 35.9284, method: 'MWL' },
  { name: 'القدس', country: 'فلسطين', lat: 31.7683, lng: 35.2137, method: 'MWL' },
  { name: 'الرباط', country: 'المغرب', lat: 34.0209, lng: -6.8416, method: 'MWL' },
  { name: 'الجزائر', country: 'الجزائر', lat: 36.7538, lng: 3.0588, method: 'MWL' },
  { name: 'تونس', country: 'تونس', lat: 36.8065, lng: 10.1815, method: 'MWL' },
  { name: 'الخرطوم', country: 'السودان', lat: 15.5007, lng: 32.5599, method: 'Egyptian' },
  { name: 'بغداد', country: 'العراق', lat: 33.3152, lng: 44.3661, method: 'MWL' },
  { name: 'إسطنبول', country: 'تركيا', lat: 41.0082, lng: 28.9784, method: 'MWL' },
  { name: 'لندن', country: 'المملكة المتحدة', lat: 51.5072, lng: -0.1276, method: 'MWL' },
];

const STORAGE_KEY = 'afaq_alseerah_settings_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  location: PRESET_CITIES[0],
  adhanEnabled: true,
  adhanVoice: 'afasy',
  salawatEnabled: false,
  salawatVoice: 'voice',
  salawatIntervalMinutes: 60,
  lastSalawatSentAt: 0,
  tasbeehTotal: 0,
  tasbeehSession: 0,
  tasbeehPhrase: 'سبحان الله وبحمده',
  tasbeehStyle: 'royal',
  storyVoice: 'Charon',
  wirdPlan: {
    mode: 'khatma30',
    dailyPages: 20,
    currentPage: 1,
    completedDays: 0,
    lastReadDate: '',
    startDate: new Date().toISOString().slice(0, 10),
  },
  quranFontSize: 26,
  lastSurah: 1,
  bookmarks: [],
  adhkarProgress: {},
  lastAudio: null,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      adhanVoice: parsed.adhanVoice ?? DEFAULT_SETTINGS.adhanVoice,
      salawatVoice: parsed.salawatVoice ?? DEFAULT_SETTINGS.salawatVoice,
      location: parsed.location ?? DEFAULT_SETTINGS.location,
      wirdPlan: { ...DEFAULT_SETTINGS.wirdPlan, ...(parsed.wirdPlan ?? {}) },
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      adhkarProgress: parsed.adhkarProgress ?? {},
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota issues
  }
}
