import { idbGet, idbKeys, idbSet } from './db';

export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  revelationType: 'Meccan' | 'Medinan';
  ayahCount: number;
  juz: number;
  page: number;
}

export interface QuranAyah {
  number: number;
  numberInSurah: number;
  text: string;
  tafseer: string;
  juz: number;
  page: number;
}

export interface CachedSurah {
  number: number;
  name: string;
  ayahs: QuranAyah[];
  cachedAt: number;
}

// Complete 114 Surah metadata for instant offline navigation
export const SURAHS_META: SurahMeta[] = [
  { number: 1, name: 'الفاتحة', englishName: 'Al-Fatihah', revelationType: 'Meccan', ayahCount: 7, juz: 1, page: 1 },
  { number: 2, name: 'البقرة', englishName: 'Al-Baqarah', revelationType: 'Medinan', ayahCount: 286, juz: 1, page: 2 },
  { number: 3, name: 'آل عمران', englishName: 'Aal-E-Imran', revelationType: 'Medinan', ayahCount: 200, juz: 3, page: 50 },
  { number: 4, name: 'النساء', englishName: 'An-Nisa', revelationType: 'Medinan', ayahCount: 176, juz: 4, page: 77 },
  { number: 5, name: 'المائدة', englishName: 'Al-Maidah', revelationType: 'Medinan', ayahCount: 120, juz: 6, page: 106 },
  { number: 6, name: 'الأنعام', englishName: 'Al-Anam', revelationType: 'Meccan', ayahCount: 165, juz: 7, page: 128 },
  { number: 7, name: 'الأعراف', englishName: 'Al-Araf', revelationType: 'Meccan', ayahCount: 206, juz: 8, page: 151 },
  { number: 8, name: 'الأنفال', englishName: 'Al-Anfal', revelationType: 'Medinan', ayahCount: 75, juz: 9, page: 177 },
  { number: 9, name: 'التوبة', englishName: 'At-Tawbah', revelationType: 'Medinan', ayahCount: 129, juz: 10, page: 187 },
  { number: 10, name: 'يونس', englishName: 'Yunus', revelationType: 'Meccan', ayahCount: 109, juz: 11, page: 208 },
  { number: 11, name: 'هود', englishName: 'Hud', revelationType: 'Meccan', ayahCount: 123, juz: 11, page: 221 },
  { number: 12, name: 'يوسف', englishName: 'Yusuf', revelationType: 'Meccan', ayahCount: 111, juz: 12, page: 235 },
  { number: 13, name: 'الرعد', englishName: 'Ar-Rad', revelationType: 'Medinan', ayahCount: 43, juz: 13, page: 249 },
  { number: 14, name: 'إبراهيم', englishName: 'Ibrahim', revelationType: 'Meccan', ayahCount: 52, juz: 13, page: 255 },
  { number: 15, name: 'الحجر', englishName: 'Al-Hijr', revelationType: 'Meccan', ayahCount: 99, juz: 14, page: 262 },
  { number: 16, name: 'النحل', englishName: 'An-Nahl', revelationType: 'Meccan', ayahCount: 128, juz: 14, page: 267 },
  { number: 17, name: 'الإسراء', englishName: 'Al-Isra', revelationType: 'Meccan', ayahCount: 111, juz: 15, page: 282 },
  { number: 18, name: 'الكهف', englishName: 'Al-Kahf', revelationType: 'Meccan', ayahCount: 110, juz: 15, page: 293 },
  { number: 19, name: 'مريم', englishName: 'Maryam', revelationType: 'Meccan', ayahCount: 98, juz: 16, page: 305 },
  { number: 20, name: 'طه', englishName: 'Ta-Ha', revelationType: 'Meccan', ayahCount: 135, juz: 16, page: 312 },
  { number: 21, name: 'الأنبياء', englishName: 'Al-Anbiya', revelationType: 'Meccan', ayahCount: 112, juz: 17, page: 322 },
  { number: 22, name: 'الحج', englishName: 'Al-Hajj', revelationType: 'Medinan', ayahCount: 78, juz: 17, page: 332 },
  { number: 23, name: 'المؤمنون', englishName: 'Al-Muminun', revelationType: 'Meccan', ayahCount: 118, juz: 18, page: 342 },
  { number: 24, name: 'النور', englishName: 'An-Nur', revelationType: 'Medinan', ayahCount: 64, juz: 18, page: 350 },
  { number: 25, name: 'الفرقان', englishName: 'Al-Furqan', revelationType: 'Meccan', ayahCount: 77, juz: 18, page: 359 },
  { number: 26, name: 'الشعراء', englishName: 'Ash-Shuara', revelationType: 'Meccan', ayahCount: 227, juz: 19, page: 367 },
  { number: 27, name: 'النمل', englishName: 'An-Naml', revelationType: 'Meccan', ayahCount: 93, juz: 19, page: 377 },
  { number: 28, name: 'القصص', englishName: 'Al-Qasas', revelationType: 'Meccan', ayahCount: 88, juz: 20, page: 385 },
  { number: 29, name: 'العنكبوت', englishName: 'Al-Ankabut', revelationType: 'Meccan', ayahCount: 69, juz: 20, page: 396 },
  { number: 30, name: 'الروم', englishName: 'Ar-Rum', revelationType: 'Meccan', ayahCount: 60, juz: 21, page: 404 },
  { number: 31, name: 'لقمان', englishName: 'Luqman', revelationType: 'Meccan', ayahCount: 34, juz: 21, page: 411 },
  { number: 32, name: 'السجدة', englishName: 'As-Sajdah', revelationType: 'Meccan', ayahCount: 30, juz: 21, page: 415 },
  { number: 33, name: 'الأحزاب', englishName: 'Al-Ahzab', revelationType: 'Medinan', ayahCount: 73, juz: 21, page: 418 },
  { number: 34, name: 'سبأ', englishName: 'Saba', revelationType: 'Meccan', ayahCount: 54, juz: 22, page: 428 },
  { number: 35, name: 'فاطر', englishName: 'Fatir', revelationType: 'Meccan', ayahCount: 45, juz: 22, page: 434 },
  { number: 36, name: 'يس', englishName: 'Ya-Sin', revelationType: 'Meccan', ayahCount: 83, juz: 22, page: 440 },
  { number: 37, name: 'الصافات', englishName: 'As-Saffat', revelationType: 'Meccan', ayahCount: 182, juz: 23, page: 446 },
  { number: 38, name: 'ص', englishName: 'Sad', revelationType: 'Meccan', ayahCount: 88, juz: 23, page: 453 },
  { number: 39, name: 'الزمر', englishName: 'Az-Zumar', revelationType: 'Meccan', ayahCount: 75, juz: 23, page: 458 },
  { number: 40, name: 'غافر', englishName: 'Ghafir', revelationType: 'Meccan', ayahCount: 85, juz: 24, page: 467 },
  { number: 41, name: 'فصلت', englishName: 'Fussilat', revelationType: 'Meccan', ayahCount: 54, juz: 24, page: 477 },
  { number: 42, name: 'الشورى', englishName: 'Ash-Shura', revelationType: 'Meccan', ayahCount: 53, juz: 25, page: 483 },
  { number: 43, name: 'الزخرف', englishName: 'Az-Zukhruf', revelationType: 'Meccan', ayahCount: 89, juz: 25, page: 489 },
  { number: 44, name: 'الدخان', englishName: 'Ad-Dukhan', revelationType: 'Meccan', ayahCount: 59, juz: 25, page: 496 },
  { number: 45, name: 'الجاثية', englishName: 'Al-Jathiyah', revelationType: 'Meccan', ayahCount: 37, juz: 25, page: 499 },
  { number: 46, name: 'الأحقاف', englishName: 'Al-Ahqaf', revelationType: 'Meccan', ayahCount: 35, juz: 26, page: 502 },
  { number: 47, name: 'محمد', englishName: 'Muhammad', revelationType: 'Medinan', ayahCount: 38, juz: 26, page: 507 },
  { number: 48, name: 'الفتح', englishName: 'Al-Fath', revelationType: 'Medinan', ayahCount: 29, juz: 26, page: 511 },
  { number: 49, name: 'الحجرات', englishName: 'Al-Hujurat', revelationType: 'Medinan', ayahCount: 18, juz: 26, page: 515 },
  { number: 50, name: 'ق', englishName: 'Qaf', revelationType: 'Meccan', ayahCount: 45, juz: 26, page: 518 },
  { number: 51, name: 'الذاريات', englishName: 'Adh-Dhariyat', revelationType: 'Meccan', ayahCount: 60, juz: 26, page: 520 },
  { number: 52, name: 'الطور', englishName: 'At-Tur', revelationType: 'Meccan', ayahCount: 49, juz: 27, page: 523 },
  { number: 53, name: 'النجم', englishName: 'An-Najm', revelationType: 'Meccan', ayahCount: 62, juz: 27, page: 526 },
  { number: 54, name: 'القمر', englishName: 'Al-Qamar', revelationType: 'Meccan', ayahCount: 55, juz: 27, page: 528 },
  { number: 55, name: 'الرحمن', englishName: 'Ar-Rahman', revelationType: 'Medinan', ayahCount: 78, juz: 27, page: 531 },
  { number: 56, name: 'الواقعة', englishName: 'Al-Waqiah', revelationType: 'Meccan', ayahCount: 96, juz: 27, page: 534 },
  { number: 57, name: 'الحديد', englishName: 'Al-Hadid', revelationType: 'Medinan', ayahCount: 29, juz: 27, page: 537 },
  { number: 58, name: 'المجادلة', englishName: 'Al-Mujadila', revelationType: 'Medinan', ayahCount: 22, juz: 28, page: 542 },
  { number: 59, name: 'الحشر', englishName: 'Al-Hashr', revelationType: 'Medinan', ayahCount: 24, juz: 28, page: 545 },
  { number: 60, name: 'الممتحنة', englishName: 'Al-Mumtahanah', revelationType: 'Medinan', ayahCount: 13, juz: 28, page: 549 },
  { number: 61, name: 'الصف', englishName: 'As-Saff', revelationType: 'Medinan', ayahCount: 14, juz: 28, page: 551 },
  { number: 62, name: 'الجمعة', englishName: 'Al-Jumuah', revelationType: 'Medinan', ayahCount: 11, juz: 28, page: 553 },
  { number: 63, name: 'المنافقون', englishName: 'Al-Munafiqun', revelationType: 'Medinan', ayahCount: 11, juz: 28, page: 554 },
  { number: 64, name: 'التغابن', englishName: 'At-Taghabun', revelationType: 'Medinan', ayahCount: 18, juz: 28, page: 556 },
  { number: 65, name: 'الطلاق', englishName: 'At-Talaq', revelationType: 'Medinan', ayahCount: 12, juz: 28, page: 558 },
  { number: 66, name: 'التحريم', englishName: 'At-Tahrim', revelationType: 'Medinan', ayahCount: 12, juz: 28, page: 560 },
  { number: 67, name: 'الملك', englishName: 'Al-Mulk', revelationType: 'Meccan', ayahCount: 30, juz: 29, page: 562 },
  { number: 68, name: 'القلم', englishName: 'Al-Qalam', revelationType: 'Meccan', ayahCount: 52, juz: 29, page: 564 },
  { number: 69, name: 'الحاقة', englishName: 'Al-Haqqah', revelationType: 'Meccan', ayahCount: 52, juz: 29, page: 566 },
  { number: 70, name: 'المعارج', englishName: 'Al-Maarij', revelationType: 'Meccan', ayahCount: 44, juz: 29, page: 568 },
  { number: 71, name: 'نوح', englishName: 'Nuh', revelationType: 'Meccan', ayahCount: 28, juz: 29, page: 570 },
  { number: 72, name: 'الجن', englishName: 'Al-Jinn', revelationType: 'Meccan', ayahCount: 28, juz: 29, page: 572 },
  { number: 73, name: 'المزمل', englishName: 'Al-Muzzammil', revelationType: 'Meccan', ayahCount: 20, juz: 29, page: 574 },
  { number: 74, name: 'المدثر', englishName: 'Al-Muddaththir', revelationType: 'Meccan', ayahCount: 56, juz: 29, page: 575 },
  { number: 75, name: 'القيامة', englishName: 'Al-Qiyamah', revelationType: 'Meccan', ayahCount: 40, juz: 29, page: 577 },
  { number: 76, name: 'الإنسان', englishName: 'Al-Insan', revelationType: 'Medinan', ayahCount: 31, juz: 29, page: 578 },
  { number: 77, name: 'المرسلات', englishName: 'Al-Mursalat', revelationType: 'Meccan', ayahCount: 50, juz: 29, page: 580 },
  { number: 78, name: 'النبأ', englishName: 'An-Naba', revelationType: 'Meccan', ayahCount: 40, juz: 30, page: 582 },
  { number: 79, name: 'النازعات', englishName: 'An-Naziat', revelationType: 'Meccan', ayahCount: 46, juz: 30, page: 583 },
  { number: 80, name: 'عبس', englishName: 'Abasa', revelationType: 'Meccan', ayahCount: 42, juz: 30, page: 585 },
  { number: 81, name: 'التكوير', englishName: 'At-Takwir', revelationType: 'Meccan', ayahCount: 29, juz: 30, page: 586 },
  { number: 82, name: 'الانفطار', englishName: 'Al-Infitar', revelationType: 'Meccan', ayahCount: 19, juz: 30, page: 587 },
  { number: 83, name: 'المطففين', englishName: 'Al-Mutaffifin', revelationType: 'Meccan', ayahCount: 36, juz: 30, page: 587 },
  { number: 84, name: 'الانشقاق', englishName: 'Al-Inshiqaq', revelationType: 'Meccan', ayahCount: 25, juz: 30, page: 589 },
  { number: 85, name: 'البروج', englishName: 'Al-Buruj', revelationType: 'Meccan', ayahCount: 22, juz: 30, page: 590 },
  { number: 86, name: 'الطارق', englishName: 'At-Tariq', revelationType: 'Meccan', ayahCount: 17, juz: 30, page: 591 },
  { number: 87, name: 'الأعلى', englishName: 'Al-Ala', revelationType: 'Meccan', ayahCount: 19, juz: 30, page: 591 },
  { number: 88, name: 'الغاشية', englishName: 'Al-Ghashiyah', revelationType: 'Meccan', ayahCount: 26, juz: 30, page: 592 },
  { number: 89, name: 'الفجر', englishName: 'Al-Fajr', revelationType: 'Meccan', ayahCount: 30, juz: 30, page: 593 },
  { number: 90, name: 'البلد', englishName: 'Al-Balad', revelationType: 'Meccan', ayahCount: 20, juz: 30, page: 594 },
  { number: 91, name: 'الشمس', englishName: 'Ash-Shams', revelationType: 'Meccan', ayahCount: 15, juz: 30, page: 595 },
  { number: 92, name: 'الليل', englishName: 'Al-Layl', revelationType: 'Meccan', ayahCount: 21, juz: 30, page: 595 },
  { number: 93, name: 'الضحى', englishName: 'Ad-Duha', revelationType: 'Meccan', ayahCount: 11, juz: 30, page: 596 },
  { number: 94, name: 'الشرح', englishName: 'Ash-Sharh', revelationType: 'Meccan', ayahCount: 8, juz: 30, page: 596 },
  { number: 95, name: 'التين', englishName: 'At-Tin', revelationType: 'Meccan', ayahCount: 8, juz: 30, page: 597 },
  { number: 96, name: 'العلق', englishName: 'Al-Alaq', revelationType: 'Meccan', ayahCount: 19, juz: 30, page: 597 },
  { number: 97, name: 'القدر', englishName: 'Al-Qadr', revelationType: 'Meccan', ayahCount: 5, juz: 30, page: 598 },
  { number: 98, name: 'البينة', englishName: 'Al-Bayyinah', revelationType: 'Medinan', ayahCount: 8, juz: 30, page: 598 },
  { number: 99, name: 'الزلزلة', englishName: 'Az-Zalzalah', revelationType: 'Medinan', ayahCount: 8, juz: 30, page: 599 },
  { number: 100, name: 'العاديات', englishName: 'Al-Adiyat', revelationType: 'Meccan', ayahCount: 11, juz: 30, page: 599 },
  { number: 101, name: 'القارعة', englishName: 'Al-Qariah', revelationType: 'Meccan', ayahCount: 11, juz: 30, page: 600 },
  { number: 102, name: 'التكاثر', englishName: 'At-Takathur', revelationType: 'Meccan', ayahCount: 8, juz: 30, page: 600 },
  { number: 103, name: 'العصر', englishName: 'Al-Asr', revelationType: 'Meccan', ayahCount: 3, juz: 30, page: 601 },
  { number: 104, name: 'الهمزة', englishName: 'Al-Humazah', revelationType: 'Meccan', ayahCount: 9, juz: 30, page: 601 },
  { number: 105, name: 'الفيل', englishName: 'Al-Fil', revelationType: 'Meccan', ayahCount: 5, juz: 30, page: 601 },
  { number: 106, name: 'قريش', englishName: 'Quraysh', revelationType: 'Meccan', ayahCount: 4, juz: 30, page: 602 },
  { number: 107, name: 'الماعون', englishName: 'Al-Maun', revelationType: 'Meccan', ayahCount: 7, juz: 30, page: 602 },
  { number: 108, name: 'الكوثر', englishName: 'Al-Kawthar', revelationType: 'Meccan', ayahCount: 3, juz: 30, page: 602 },
  { number: 109, name: 'الكافرون', englishName: 'Al-Kafirun', revelationType: 'Meccan', ayahCount: 6, juz: 30, page: 603 },
  { number: 110, name: 'النصر', englishName: 'An-Nasr', revelationType: 'Medinan', ayahCount: 3, juz: 30, page: 603 },
  { number: 111, name: 'المسد', englishName: 'Al-Masad', revelationType: 'Meccan', ayahCount: 5, juz: 30, page: 603 },
  { number: 112, name: 'الإخلاص', englishName: 'Al-Ikhlas', revelationType: 'Meccan', ayahCount: 4, juz: 30, page: 604 },
  { number: 113, name: 'الفلق', englishName: 'Al-Falaq', revelationType: 'Meccan', ayahCount: 5, juz: 30, page: 604 },
  { number: 114, name: 'الناس', englishName: 'An-Nas', revelationType: 'Meccan', ayahCount: 6, juz: 30, page: 604 },
];

export const JUZ_START_SURAH: Array<{ juz: number; surah: number; name: string }> = [
  { juz: 1, surah: 1, name: 'الجزء الأول — آلم' },
  { juz: 2, surah: 2, name: 'الجزء الثاني — سيقول' },
  { juz: 3, surah: 2, name: 'الجزء الثالث — تلك الرسل' },
  { juz: 4, surah: 3, name: 'الجزء الرابع — لن تنالوا' },
  { juz: 5, surah: 4, name: 'الجزء الخامس — والمحصنات' },
  { juz: 6, surah: 4, name: 'الجزء السادس — لا يحب الله' },
  { juz: 7, surah: 5, name: 'الجزء السابع — وإذا سمعوا' },
  { juz: 8, surah: 6, name: 'الجزء الثامن — ولو أننا' },
  { juz: 9, surah: 7, name: 'الجزء التاسع — قال الملأ' },
  { juz: 10, surah: 8, name: 'الجزء العاشر — واعلموا' },
  { juz: 11, surah: 9, name: 'الجزء الحادي عشر — يعتذرون' },
  { juz: 12, surah: 11, name: 'الجزء الثاني عشر — وما من دابة' },
  { juz: 13, surah: 12, name: 'الجزء الثالث عشر — وما أبرئ' },
  { juz: 14, surah: 15, name: 'الجزء الرابع عشر — ربما' },
  { juz: 15, surah: 17, name: 'الجزء الخامس عشر — سبحان الذي' },
  { juz: 16, surah: 18, name: 'الجزء السادس عشر — قال ألم' },
  { juz: 17, surah: 21, name: 'الجزء السابع عشر — اقترب للناس' },
  { juz: 18, surah: 23, name: 'الجزء الثامن عشر — قد أفلح' },
  { juz: 19, surah: 25, name: 'الجزء التاسع عشر — وقال الذين' },
  { juz: 20, surah: 27, name: 'الجزء العشرون — أمن خلق' },
  { juz: 21, surah: 29, name: 'الجزء الحادي والعشرون — اتل ما أوحي' },
  { juz: 22, surah: 33, name: 'الجزء الثاني والعشرون — ومن يقنت' },
  { juz: 23, surah: 36, name: 'الجزء الثالث والعشرون — وما لي' },
  { juz: 24, surah: 39, name: 'الجزء الرابع والعشرون — فمن أظلم' },
  { juz: 25, surah: 41, name: 'الجزء الخامس والعشرون — إليه يرد' },
  { juz: 26, surah: 46, name: 'الجزء السادس والعشرون — حم' },
  { juz: 27, surah: 51, name: 'الجزء السابع والعشرون — قال فما خطبكم' },
  { juz: 28, surah: 58, name: 'الجزء الثامن والعشرون — قد سمع الله' },
  { juz: 29, surah: 67, name: 'الجزء التاسع والعشرون — تبارك الذي' },
  { juz: 30, surah: 78, name: 'الجزء الثلاثون — عم يتساءلون' },
];

// Bundled offline essentials so Mushaf opens instantly even on first offline launch
export const BUNDLED_SURAHS: Record<number, CachedSurah> = {
  1: {
    number: 1,
    name: 'الفاتحة',
    cachedAt: 0,
    ayahs: [
      { number: 1, numberInSurah: 1, text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', tafseer: 'أبتدئ قراءتي مستعيناً بالله تعالى، الرحمن الذي وسعت رحمته جميع الخلق، الرحيم بالمؤمنين.', juz: 1, page: 1 },
      { number: 2, numberInSurah: 2, text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', tafseer: 'الثناء الكامل لله وحده، مالك الخلق ومدبّر شؤونهم ومربيهم بنعمه الظاهرة والباطنة.', juz: 1, page: 1 },
      { number: 3, numberInSurah: 3, text: 'الرَّحْمَٰنِ الرَّحِيمِ', tafseer: 'الرحمن ذو الرحمة الواسعة لجميع خلقه، والرحيم بالمؤمنين، وهما اسمان دالان على كمال رحمة الله.', juz: 1, page: 1 },
      { number: 4, numberInSurah: 4, text: 'مَالِكِ يَوْمِ الدِّينِ', tafseer: 'المالك ليوم الجزاء والحساب، حيث يجازي الله كل نفس بما كسبت، وهو وحده المتصرف في ذلك اليوم العظيم.', juz: 1, page: 1 },
      { number: 5, numberInSurah: 5, text: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', tafseer: 'نخصّك وحدك بالعبادة والطاعة، ونستعين بك وحدك في جميع أمورنا فلا نطلب العون إلا منك.', juz: 1, page: 1 },
      { number: 6, numberInSurah: 6, text: 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ', tafseer: 'دلّنا وأرشدنا ووفّقنا إلى الطريق الواضح الذي لا اعوجاج فيه، وهو الإسلام الذي ارتضيته لعبادك.', juz: 1, page: 1 },
      { number: 7, numberInSurah: 7, text: 'صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ', tafseer: 'طريق الذين أنعمت عليهم من النبيين والصديقين والشهداء والصالحين، غير طريق المغضوب عليهم الذين عرفوا الحق وتركوه، ولا الضالين الذين تاهوا عن الحق لجهلهم.', juz: 1, page: 1 },
    ],
  },
  103: {
    number: 103,
    name: 'العصر',
    cachedAt: 0,
    ayahs: [
      { number: 6177, numberInSurah: 1, text: 'وَالْعَصْرِ', tafseer: 'أقسم الله تعالى بالدهر والزمان لما فيه من عبر ودلائل على قدرة الله وحكمته.', juz: 30, page: 601 },
      { number: 6178, numberInSurah: 2, text: 'إِنَّ الْإِنسَانَ لَفِي خُسْرٍ', tafseer: 'إن جنس الإنسان في هلاك ونقصان وخسارة في دينه ودنياه.', juz: 30, page: 601 },
      { number: 6179, numberInSurah: 3, text: 'إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ', tafseer: 'إلا الذين آمنوا بالله وعملوا الأعمال الصالحة، وأوصى بعضهم بعضاً بالثبات على الحق والصبر على الطاعة وعن المعصية.', juz: 30, page: 601 },
    ],
  },
  108: {
    number: 108,
    name: 'الكوثر',
    cachedAt: 0,
    ayahs: [
      { number: 6205, numberInSurah: 1, text: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ', tafseer: 'إنا أعطيناك أيها النبي الخير الكثير في الدنيا والآخرة، ومنه نهر الكوثر في الجنة.', juz: 30, page: 602 },
      { number: 6206, numberInSurah: 2, text: 'فَصَلِّ لِرَبِّكَ وَانْحَرْ', tafseer: 'فأخلص لربك صلاتك كلها، واذبح ذبيحتك له وحده شكراً على نعمه.', juz: 30, page: 602 },
      { number: 6207, numberInSurah: 3, text: 'إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ', tafseer: 'إن مبغضك والمنتقص من قدرك هو المنقطع ذكره وأثره عن كل خير.', juz: 30, page: 602 },
    ],
  },
  112: {
    number: 112,
    name: 'الإخلاص',
    cachedAt: 0,
    ayahs: [
      { number: 6222, numberInSurah: 1, text: 'قُلْ هُوَ اللَّهُ أَحَدٌ', tafseer: 'قل أيها الرسول: هو الله المتفرد بالألوهية والربوبية والأسماء والصفات، لا شريك له.', juz: 30, page: 604 },
      { number: 6223, numberInSurah: 2, text: 'اللَّهُ الصَّمَدُ', tafseer: 'الله وحده المقصود في جميع الحاجات، الكامل في غناه وصفاته، الذي تفتقر إليه المخلوقات كلها.', juz: 30, page: 604 },
      { number: 6224, numberInSurah: 3, text: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', tafseer: 'ليس له ولد ولم يلد أحداً، ولم يتولّد من أحد، سبحانه وتعالى.', juz: 30, page: 604 },
      { number: 6225, numberInSurah: 4, text: 'وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ', tafseer: 'ولم يكن له مثيل ولا نظير ولا شبيه في ذاته ولا صفاته ولا أفعاله.', juz: 30, page: 604 },
    ],
  },
  113: {
    number: 113,
    name: 'الفلق',
    cachedAt: 0,
    ayahs: [
      { number: 6226, numberInSurah: 1, text: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ', tafseer: 'قل أيها الرسول: أعتصم وأتحصن برب الصبح الذي يفلق ظلمة الليل بنوره.', juz: 30, page: 604 },
      { number: 6227, numberInSurah: 2, text: 'مِن شَرِّ مَا خَلَقَ', tafseer: 'من شر جميع المخلوقات المؤذية وأذاها.', juz: 30, page: 604 },
      { number: 6228, numberInSurah: 3, text: 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ', tafseer: 'ومن شر الليل إذا أظلم واشتد سواده وما ينتشر فيه من شرور.', juz: 30, page: 604 },
      { number: 6229, numberInSurah: 4, text: 'وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ', tafseer: 'ومن شر السواحر اللاتي ينفخن في العُقد لإلحاق الأذى بالناس.', juz: 30, page: 604 },
      { number: 6230, numberInSurah: 5, text: 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', tafseer: 'ومن شر حاسد يتمنى زوال النعمة عن غيره إذا أظهر حسده وسعى به.', juz: 30, page: 604 },
    ],
  },
  114: {
    number: 114,
    name: 'الناس',
    cachedAt: 0,
    ayahs: [
      { number: 6231, numberInSurah: 1, text: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ', tafseer: 'قل أيها الرسول: أعتصم وألجأ إلى رب الناس ومربيهم ومدبّر شؤونهم.', juz: 30, page: 604 },
      { number: 6232, numberInSurah: 2, text: 'مَلِكِ النَّاسِ', tafseer: 'ملك الناس المتصرف فيهم بحكمه وسلطانه التام.', juz: 30, page: 604 },
      { number: 6233, numberInSurah: 3, text: 'إِلَٰهِ النَّاسِ', tafseer: 'معبود الناس بحق لا إله غيره ولا معبود سواه.', juz: 30, page: 604 },
      { number: 6234, numberInSurah: 4, text: 'مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ', tafseer: 'من شر الشيطان الذي يوسوس في صدور الناس عند غفلتهم ويختفي عند ذكرهم لله.', juz: 30, page: 604 },
      { number: 6235, numberInSurah: 5, text: 'الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ', tafseer: 'الذي يلقي الشكوك والشرور والخواطر السيئة في قلوب الناس.', juz: 30, page: 604 },
      { number: 6236, numberInSurah: 6, text: 'مِنَ الْجِنَّةِ وَالنَّاسِ', tafseer: 'الذين يوسوسون من شياطين الجن وشياطين الإنس.', juz: 30, page: 604 },
    ],
  },
};

const SURAH_KEY = (n: number) => `quran_surah_${n}`;

export async function getCachedSurahCount(): Promise<number> {
  const keys = await idbKeys('quran_surah_');
  const set = new Set<string>(keys);
  Object.keys(BUNDLED_SURAHS).forEach((k) => set.add(SURAH_KEY(Number(k))));
  return set.size;
}

export async function fetchSurah(surahNumber: number): Promise<CachedSurah> {
  const cached = await idbGet<CachedSurah>(SURAH_KEY(surahNumber));
  if (cached && cached.ayahs?.length > 0) {
    return cached;
  }

  try {
    const res = await fetch(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,ar.muyassar`
    );
    if (!res.ok) throw new Error('Network error');
    const json = await res.json();
    const uthmani = json.data?.[0];
    const tafseer = json.data?.[1];

    if (!uthmani?.ayahs) throw new Error('Invalid surah response');

    const meta = SURAHS_META.find((s) => s.number === surahNumber);
    const ayahs: QuranAyah[] = uthmani.ayahs.map((a: { number: number; numberInSurah: number; text: string; juz: number; page: number }, i: number) => ({
      number: a.number,
      numberInSurah: a.numberInSurah,
      text: a.text,
      tafseer: tafseer?.ayahs?.[i]?.text || 'تفسير الآية سيتوفر عند الاتصال بالإنترنت أو تحميل المصحف كاملاً.',
      juz: a.juz,
      page: a.page,
    }));

    const result: CachedSurah = {
      number: surahNumber,
      name: meta?.name || uthmani.name,
      ayahs,
      cachedAt: Date.now(),
    };
    await idbSet(SURAH_KEY(surahNumber), result);
    return result;
  } catch {
    if (BUNDLED_SURAHS[surahNumber]) {
      return BUNDLED_SURAHS[surahNumber];
    }
    throw new Error('تعذر تحميل السورة حالياً. تأكد من الاتصال بالإنترنت أو حمل المصحف مسبقاً للعمل أوفلاين.');
  }
}

export async function downloadFullQuranOffline(
  onProgress: (loaded: number, total: number) => void
): Promise<boolean> {
  try {
    // Download complete Uthmani Quran + Muyassar Tafseer in 2 fast requests instead of 228!
    onProgress(1, 4);
    const [qRes, tRes] = await Promise.all([
      fetch('https://api.alquran.cloud/v1/quran/quran-uthmani'),
      fetch('https://api.alquran.cloud/v1/quran/ar.muyassar'),
    ]);
    if (!qRes.ok || !tRes.ok) throw new Error('Fetch failed');
    onProgress(2, 4);

    const [qJson, tJson] = await Promise.all([qRes.json(), tRes.json()]);
    const qSurahs = qJson.data?.surahs || [];
    const tSurahs = tJson.data?.surahs || [];
    onProgress(3, 4);

    for (let i = 0; i < qSurahs.length; i++) {
      const qs = qSurahs[i];
      const ts = tSurahs[i];
      const meta = SURAHS_META.find((s) => s.number === qs.number);
      const cached: CachedSurah = {
        number: qs.number,
        name: meta?.name || qs.name,
        cachedAt: Date.now(),
        ayahs: qs.ayahs.map((a: { number: number; numberInSurah: number; text: string; juz: number; page: number }, idx: number) => ({
          number: a.number,
          numberInSurah: a.numberInSurah,
          text: a.text,
          tafseer: ts?.ayahs?.[idx]?.text || '',
          juz: a.juz,
          page: a.page,
        })),
      };
      await idbSet(SURAH_KEY(qs.number), cached);
    }
    onProgress(4, 4);
    return true;
  } catch {
    return false;
  }
}
