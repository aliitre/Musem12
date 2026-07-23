export type ActiveTab = 
  | 'quran' 
  | 'azkar' 
  | 'duas' 
  | 'prayer' 
  | 'qibla' 
  | 'memorization' 
  | 'hadith' 
  | 'islam_basics' 
  | 'tafsir';

export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
  page: number;
  juz: number;
}

export interface Ayah {
  number: number;
  numberInSurah: number;
  text: string;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda?: boolean | { id: number; recommended: boolean; obligatory: boolean };
  audio?: string;
  tafsir?: string;
}

export interface Reciter {
  id: string;
  name: string;
  subfolder: string;
  bitrate: string;
  format: string;
  style?: string;
  serverUrl?: string;
}

export interface ZikrItem {
  id: string;
  category: 'morning' | 'evening' | 'post_prayer' | 'sleep' | 'wake_up' | 'mosque' | 'food' | 'travel_home' | 'daily_remembrance';
  categoryTitle: string;
  text: string;
  count: number;
  currentCount?: number;
  reference?: string;
  reward?: string;
}

export interface TasbeehCounter {
  id: string;
  title: string;
  transliteration?: string;
  count: number;
  target?: number;
  reward?: string;
  dailyGoal?: number;
}

export interface DuaItem {
  id: string;
  title: string;
  category: 'quranic' | 'prophetic' | 'daily' | 'anxiety' | 'parents' | 'istikhara';
  arabic: string;
  translation?: string;
  reference?: string;
}

export interface PrayerTimes {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  dateStr?: string;
  hijriDate?: string;
  locationName?: string;
}

export interface HadithItem {
  id: string;
  collection: 'nawawi' | 'bukhari_muslim' | 'riyadh';
  number: number;
  title: string;
  arabicText: string;
  explanation?: string;
  narrator?: string;
  grade?: string;
  category?: string;
}

export interface MajorSin {
  id: number;
  title: string;
  description: string;
  quranicProof?: string;
  hadithProof?: string;
  repentanceAdvice: string;
}

export interface IslamBasicsCategory {
  pillarsOfIslam: Array<{
    title: string;
    description: string;
    details: string[];
    quranProof: string;
  }>;
  pillarsOfFaith: Array<{
    title: string;
    description: string;
    details: string;
  }>;
  majorSins: MajorSin[];
}

export interface MemorizationPlan {
  surahNumber: number;
  surahName: string;
  startAyah: number;
  endAyah: number;
  status: 'not_started' | 'in_progress' | 'completed' | 'revision';
  targetDate?: string;
  notes?: string;
  repeatTimes?: number;
}

export interface LastOpenedSurah {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  timestamp: number;
}
