import {
  CalculationMethod,
  Coordinates,
  PrayerTimes,
  Qibla,
} from 'adhan';
import type { LocationPref } from './storage';

export interface PrayerScheduleItem {
  key: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  nameAr: string;
  time: Date;
  formatted: string;
  isNext: boolean;
}

export interface ComputedPrayers {
  items: PrayerScheduleItem[];
  nextPrayer: PrayerScheduleItem;
  countdownMs: number;
  countdownLabel: string;
  qiblaBearing: number;
}

function resolveMethod(method: LocationPref['method']) {
  switch (method) {
    case 'Egyptian':
      return CalculationMethod.Egyptian();
    case 'UmmAlQura':
      return CalculationMethod.UmmAlQura();
    case 'Dubai':
      return CalculationMethod.Dubai();
    case 'Qatar':
      return CalculationMethod.Qatar();
    case 'Kuwait':
      return CalculationMethod.Kuwait();
    case 'Karachi':
      return CalculationMethod.Karachi();
    case 'MWL':
    default:
      return CalculationMethod.MuslimWorldLeague();
  }
}

export function formatTimeAr(date: Date): string {
  try {
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    const h = date.getHours();
    const m = String(date.getMinutes()).padStart(2, '0');
    const period = h >= 12 ? 'م' : 'ص';
    const h12 = h % 12 || 12;
    return `${h12}:${m} ${period}`;
  }
}

export function computePrayerTimes(location: LocationPref, now: Date = new Date()): ComputedPrayers {
  const coords = new Coordinates(location.lat, location.lng);
  const params = resolveMethod(location.method);
  const todayTimes = new PrayerTimes(coords, now, params);

  const list: Array<{ key: PrayerScheduleItem['key']; nameAr: string; time: Date }> = [
    { key: 'fajr', nameAr: 'الفجر', time: todayTimes.fajr },
    { key: 'sunrise', nameAr: 'الشروق', time: todayTimes.sunrise },
    { key: 'dhuhr', nameAr: 'الظهر', time: todayTimes.dhuhr },
    { key: 'asr', nameAr: 'العصر', time: todayTimes.asr },
    { key: 'maghrib', nameAr: 'المغرب', time: todayTimes.maghrib },
    { key: 'isha', nameAr: 'العشاء', time: todayTimes.isha },
  ];

  // Find next fard prayer (exclude sunrise from countdown if preferred, or include next fard)
  let nextItem = list.find((p) => p.key !== 'sunrise' && p.time.getTime() > now.getTime());
  if (!nextItem) {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowTimes = new PrayerTimes(coords, tomorrow, params);
    nextItem = { key: 'fajr', nameAr: 'الفجر', time: tomorrowTimes.fajr };
  }

  const countdownMs = Math.max(0, nextItem.time.getTime() - now.getTime());
  const totalSec = Math.floor(countdownMs / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const countdownLabel = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const items: PrayerScheduleItem[] = list.map((item) => ({
    ...item,
    formatted: formatTimeAr(item.time),
    isNext: item.key === nextItem!.key,
  }));

  const nextPrayerObj: PrayerScheduleItem = {
    ...nextItem,
    formatted: formatTimeAr(nextItem.time),
    isNext: true,
  };

  return {
    items,
    nextPrayer: nextPrayerObj,
    countdownMs,
    countdownLabel,
    qiblaBearing: Qibla(coords),
  };
}

export function getHijriAndGregorianDates(date: Date = new Date()): {
  hijri: string;
  gregorian: string;
  weekday: string;
} {
  let hijri = '';
  let gregorian = '';
  let weekday = '';

  try {
    hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-u-nu-latn', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    hijri = new Intl.DateTimeFormat('ar-u-nu-latn', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  }

  try {
    gregorian = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
    weekday = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long' }).format(date);
  } catch {
    gregorian = date.toLocaleDateString('en-GB');
    weekday = '';
  }

  // Final safety pass to ensure zero Arabic-Indic digits leak from older WebViews
  const toEn = (s: string) => s.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  return { hijri: toEn(hijri), gregorian: toEn(gregorian), weekday };
}
