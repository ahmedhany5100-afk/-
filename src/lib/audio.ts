// Real playable Adhan MP3 engine + realistic wooden/stone bead knock for Tasbeeh + chimes

export type AdhanVoiceId = 'afasy' | 'makkah' | 'madinah' | 'egypt';

export interface AdhanVoiceOption {
  id: AdhanVoiceId;
  label: string;
  url: string;
}

// Verified HTTP 200 audio/mpeg Adhan recordings from AlAdhan CDN
export const ADHAN_VOICES: AdhanVoiceOption[] = [
  {
    id: 'afasy',
    label: 'مشاري العفاسي',
    url: 'https://cdn.aladhan.com/audio/adhans/a9.mp3',
  },
  {
    id: 'makkah',
    label: 'الحرم المكي',
    url: 'https://cdn.aladhan.com/audio/adhans/a1.mp3',
  },
  {
    id: 'madinah',
    label: 'المسجد النبوي',
    url: 'https://cdn.aladhan.com/audio/adhans/a4.mp3',
  },
  {
    id: 'egypt',
    label: 'أذان خاشع',
    url: 'https://cdn.aladhan.com/audio/adhans/a7.mp3',
  },
];

let audioCtx: AudioContext | null = null;
let adhanAudio: HTMLAudioElement | null = null;
let adhanPlayingState = false;
let adhanListeners = new Set<(playing: boolean) => void>();

function notifyAdhan(playing: boolean) {
  adhanPlayingState = playing;
  adhanListeners.forEach((fn) => fn(playing));
}

export function subscribeAdhanState(cb: (playing: boolean) => void): () => void {
  adhanListeners.add(cb);
  cb(adhanPlayingState);
  return () => {
    adhanListeners.delete(cb);
  };
}

export function isAdhanPlaying(): boolean {
  return adhanPlayingState;
}

function getCtx(): AudioContext | null {
  try {
    if (!audioCtx && typeof window !== 'undefined') {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

/**
 * Authentic soft wooden/stone bead clack sound for the 5D Tasbeeh.
 * Synthesizes a crisp filtered impulse + dual natural bead resonance with tiny pitch variation.
 */
export function playTasbeehTick(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const jitter = 0.94 + Math.random() * 0.12; // ±6% organic variance per bead touch

  // 1. Short crisp noise transient (physical contact click)
  const bufferSize = Math.floor(ctx.sampleRate * 0.018);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.exp(-i / (bufferSize * 0.22));
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1850 * jitter, now);
  filter.Q.setValueAtTime(2.6, now);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.32, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);

  // 2. Warm hollow wood/stone bead body knock
  const bodyOsc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  bodyOsc.type = 'triangle';
  bodyOsc.frequency.setValueAtTime(760 * jitter, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(240 * jitter, now + 0.048);
  bodyGain.gain.setValueAtTime(0.26, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
  bodyOsc.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  bodyOsc.start(now);
  bodyOsc.stop(now + 0.06);

  // 3. Subtle bright agate overtone tick
  const overOsc = ctx.createOscillator();
  const overGain = ctx.createGain();
  overOsc.type = 'sine';
  overOsc.frequency.setValueAtTime(1420 * jitter, now);
  overOsc.frequency.exponentialRampToValueAtTime(920 * jitter, now + 0.025);
  overGain.gain.setValueAtTime(0.11, now);
  overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
  overOsc.connect(overGain);
  overGain.connect(ctx.destination);
  overOsc.start(now);
  overOsc.stop(now + 0.036);
}

export function playQiblaAlignedChime(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = now + idx * 0.085;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.14, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.7);
  });
}

export type SalawatVoiceId = 'voice' | 'short' | 'abdelbast';

export interface SalawatVoiceOption {
  id: SalawatVoiceId;
  label: string;
  url: string;
}

// Local offline-ready real MP3 recordings + Sheikh Abdelbaset stream
export const SALAWAT_VOICES: SalawatVoiceOption[] = [
  {
    id: 'voice',
    label: 'اللهم صل على محمد',
    url: '/audio/salawat-voice.mp3',
  },
  {
    id: 'short',
    label: 'صل على محمد',
    url: '/audio/salawat-short.mp3',
  },
  {
    id: 'abdelbast',
    label: 'الشيخ عبد الباسط',
    url: 'https://archive.org/download/salawat-abdelbast/salawat-abdelbast.mp3',
  },
];

let salawatAudio: HTMLAudioElement | null = null;
let salawatPlayingState = false;
let salawatListeners = new Set<(playing: boolean) => void>();

function notifySalawat(playing: boolean) {
  salawatPlayingState = playing;
  salawatListeners.forEach((fn) => fn(playing));
}

export function subscribeSalawatState(cb: (playing: boolean) => void): () => void {
  salawatListeners.add(cb);
  cb(salawatPlayingState);
  return () => {
    salawatListeners.delete(cb);
  };
}

export function isSalawatPlaying(): boolean {
  return salawatPlayingState;
}

function playSalawatToneFallback(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [440, 554.37, 659.25, 880];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = now + i * 0.13;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.12, start + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.9);
  });
}

function tryArabicSpeechSalawat(): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance('اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى سَيِّدِنَا مُحَمَّدٍ');
    utter.lang = 'ar-SA';
    utter.rate = 0.88;
    utter.pitch = 1.0;
    const voices = window.speechSynthesis.getVoices();
    const arVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (arVoice) utter.voice = arVoice;
    utter.onstart = () => notifySalawat(true);
    utter.onend = () => notifySalawat(false);
    utter.onerror = () => notifySalawat(false);
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export function stopSalawat(): void {
  if (salawatAudio) {
    try {
      salawatAudio.pause();
      salawatAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  notifySalawat(false);
}

/**
 * Plays real spoken Salawat upon the Prophet (MP3 voice), with local MP3 backup,
 * Arabic speech synthesis fallback, and soft chime only if all audio methods fail.
 */
export async function playSalawat(voice: SalawatVoiceId = 'voice'): Promise<'mp3' | 'speech' | 'fallback'> {
  stopSalawat();
  const chosen = SALAWAT_VOICES.find((v) => v.id === voice) || SALAWAT_VOICES[0];

  if (typeof Audio === 'undefined') {
    if (tryArabicSpeechSalawat()) return 'speech';
    playSalawatToneFallback();
    return 'fallback';
  }

  try {
    if (!salawatAudio) {
      salawatAudio = new Audio();
      salawatAudio.preload = 'auto';
      salawatAudio.addEventListener('ended', () => notifySalawat(false));
      salawatAudio.addEventListener('pause', () => {
        if (salawatAudio && salawatAudio.ended) return;
        notifySalawat(false);
      });
      salawatAudio.addEventListener('play', () => notifySalawat(true));
    }

    salawatAudio.src = chosen.url;
    salawatAudio.currentTime = 0;
    salawatAudio.volume = 1.0;
    await salawatAudio.play();
    notifySalawat(true);
    return 'mp3';
  } catch {
    // If remote stream failed or offline, fall back to bundled local Salawat MP3
    if (chosen.url !== SALAWAT_VOICES[0].url && salawatAudio) {
      try {
        salawatAudio.src = SALAWAT_VOICES[0].url;
        salawatAudio.currentTime = 0;
        salawatAudio.volume = 1.0;
        await salawatAudio.play();
        notifySalawat(true);
        return 'mp3';
      } catch {
        // continue to speech fallback
      }
    }
    if (tryArabicSpeechSalawat()) {
      return 'speech';
    }
    playSalawatToneFallback();
    notifySalawat(false);
    return 'fallback';
  }
}

export function playSalawatChime(voice: SalawatVoiceId = 'voice'): void {
  void playSalawat(voice);
}

/**
 * Offline fallback melody (fuller resonant Hijaz tone) when MP3 streaming fails or device is offline.
 */
export function playAdhanFallbackMelody(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const seq = [
    { f: 293.66, d: 0.7 },
    { f: 311.13, d: 0.55 },
    { f: 369.99, d: 0.85 },
    { f: 392.0, d: 1.05 },
    { f: 369.99, d: 0.55 },
    { f: 311.13, d: 0.55 },
    { f: 293.66, d: 1.2 },
  ];
  let cursor = now;
  seq.forEach((n) => {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(n.f, cursor);
    osc2.frequency.setValueAtTime(n.f * 2, cursor);
    gain.gain.setValueAtTime(0.001, cursor);
    gain.gain.linearRampToValueAtTime(0.18, cursor + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, cursor + n.d);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(cursor);
    osc2.start(cursor);
    osc1.stop(cursor + n.d + 0.05);
    osc2.stop(cursor + n.d + 0.05);
    cursor += n.d * 0.9;
  });
}

/**
 * Plays real Adhan MP3 immediately from AlAdhan CDN, falling back gracefully if offline/blocked.
 */
export async function playAdhan(voice: AdhanVoiceId = 'afasy'): Promise<'mp3' | 'fallback'> {
  stopAdhan();
  const chosen = ADHAN_VOICES.find((v) => v.id === voice) || ADHAN_VOICES[0];

  if (typeof Audio === 'undefined') {
    playAdhanFallbackMelody();
    return 'fallback';
  }

  try {
    if (!adhanAudio) {
      adhanAudio = new Audio();
      adhanAudio.preload = 'auto';
      adhanAudio.addEventListener('ended', () => notifyAdhan(false));
      adhanAudio.addEventListener('pause', () => {
        if (adhanAudio && adhanAudio.ended) return;
        notifyAdhan(false);
      });
      adhanAudio.addEventListener('play', () => notifyAdhan(true));
    }

    adhanAudio.src = chosen.url;
    adhanAudio.currentTime = 0;
    adhanAudio.volume = 1.0;
    await adhanAudio.play();
    notifyAdhan(true);
    return 'mp3';
  } catch {
    // Try secondary backup Adhan MP3 before Web Audio fallback
    try {
      const backup = ADHAN_VOICES.find((v) => v.id !== voice)?.url || ADHAN_VOICES[1].url;
      if (adhanAudio) {
        adhanAudio.src = backup;
        adhanAudio.currentTime = 0;
        await adhanAudio.play();
        notifyAdhan(true);
        return 'mp3';
      }
    } catch {
      // Offline or autoplay blocked -> play resonant offline chime
    }
    playAdhanFallbackMelody();
    notifyAdhan(false);
    return 'fallback';
  }
}

// Keep alias so any existing reference works cleanly
export function playAdhanMelody(voice: AdhanVoiceId = 'afasy'): void {
  void playAdhan(voice);
}

export function stopAdhan(): void {
  if (adhanAudio) {
    try {
      adhanAudio.pause();
      adhanAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }
  notifyAdhan(false);
}

export async function triggerBrowserNotification(title: string, body: string): Promise<void> {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        dir: 'rtl',
        lang: 'ar',
      });
    } catch {
      // ignore on platforms restricting constructor
    }
  }
}
