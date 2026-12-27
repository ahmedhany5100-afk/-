import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { playTasbeehTick } from '../lib/audio';

export type TasbeehStyleId = 'royal' | 'amber' | 'emerald' | 'pearl' | 'ring';

interface Tasbeeh3DProps {
  sessionCount: number;
  totalCount: number;
  phrase: string;
  styleId: TasbeehStyleId;
  phrases: string[];
  onTap: () => void;
  onResetSession: () => void;
  onChangePhrase: (phrase: string) => void;
  onChangeStyle: (style: TasbeehStyleId) => void;
}

const STYLES: Array<{ id: TasbeehStyleId; label: string; dot: string }> = [
  { id: 'royal', label: 'ملكية', dot: 'bg-gradient-to-br from-[#198262] to-[#062E22] ring-[#E6C77A]' },
  { id: 'amber', label: 'كهرمان', dot: 'bg-gradient-to-br from-[#E68D30] to-[#6E340E] ring-[#F7C582]' },
  { id: 'emerald', label: 'عقيق زمردي', dot: 'bg-gradient-to-br from-[#2BB584] to-[#06402B] ring-[#9EF0CC]' },
  { id: 'pearl', label: 'لؤلؤ', dot: 'bg-gradient-to-br from-[#FFFFFF] to-[#DFD3BA] ring-[#C59B43]' },
  { id: 'ring', label: 'خاتم ذهبي', dot: 'bg-gradient-to-br from-[#FCE5A6] to-[#9E721D] ring-[#FFF4CF]' },
];

export const Tasbeeh3D: React.FC<Tasbeeh3DProps> = ({
  sessionCount,
  totalCount,
  phrase,
  styleId,
  phrases,
  onTap,
  onResetSession,
  onChangePhrase,
  onChangeStyle,
}) => {
  const [pressed, setPressed] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);

  const handlePress = () => {
    setPressed(true);
    setPulseKey((k) => k + 1);
    playTasbeehTick();
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(16);
    }
    onTap();
    window.setTimeout(() => setPressed(false), 115);
  };

  // Number of physical beads on circular 5D rosary styles
  const beadCount = 24;
  const activeBead = sessionCount % beadCount;

  const beadGradient =
    styleId === 'amber'
      ? 'radial-gradient(circle at 30% 24%, #FFF0C9 0%, #EC9132 34%, #A44D12 70%, #4E1E04 100%)'
      : styleId === 'emerald'
      ? 'radial-gradient(circle at 30% 24%, #CCFFE8 0%, #1FA674 36%, #0B5E40 72%, #032B1D 100%)'
      : styleId === 'royal'
      ? 'radial-gradient(circle at 30% 24%, #82E8C2 0%, #157D5A 38%, #09422F 75%, #031E15 100%)'
      : 'radial-gradient(circle at 30% 24%, #FFFFFF 0%, #F5EDE0 45%, #CCB690 80%, #8E7854 100%)';

  return (
    <div className="flex flex-col items-center text-center w-full">
      {/* Header row */}
      <div className="w-full flex items-center justify-between gap-2">
        <div className="text-right">
          <h2 className="font-display text-2xl font-bold text-[#0B4A38]">
            السبحة الإلكترونية
          </h2>
          <p className="text-xs text-[#4C5F57] tabular-nums">
            إجمالي تسبيحاتك:{' '}
            <strong className="font-sans text-[#0B4A38]">
              {totalCount.toLocaleString('en-US')}
            </strong>
          </p>
        </div>
        <button
          onClick={onResetSession}
          title="تصفير العداد الحالي"
          aria-label="تصفير العداد الحالي"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFE6D2] text-[#4C5F57] hover:text-[#0B4A38] transition cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Tappable Dhikr Phrase Cards (NO dropdown!) */}
      <div className="mt-3.5 w-full grid grid-cols-2 gap-2">
        {phrases.map((p) => {
          const active = phrase === p;
          return (
            <button
              key={p}
              onClick={() => {
                playTasbeehTick();
                onChangePhrase(p);
              }}
              className={`min-h-[44px] rounded-2xl px-2.5 py-2 text-xs font-bold leading-snug transition-all cursor-pointer border-2 ${
                active
                  ? 'bg-gradient-to-b from-[#136E52] to-[#083B2C] border-[#E6C77A] text-[#FCE8B2] shadow-md -translate-y-0.5'
                  : 'bg-[#FAF4E5] border-[#C59B43]/25 text-[#0B4A38] hover:border-[#C59B43]/70 hover:bg-[#FFF9EC]'
              }`}
            >
              {p}
            </button>
          );
        })}
      </div>

      {/* 1-Tap Tasbeeh Material/Style Switcher */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
        {STYLES.map((s) => (
          <button
            key={s.id}
            onClick={() => onChangeStyle(s.id)}
            className={`flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
              styleId === s.id
                ? 'bg-[#0B4A38] text-[#FCE6AA] shadow-sm'
                : 'bg-[#F4ECDC] text-[#4C5F57] hover:bg-[#E8DEC7]'
            }`}
          >
            <span className={`h-3 w-3 rounded-full ring-1 ${s.dot}`} />
            {s.label}
          </button>
        ))}
      </div>

      {/* === POPPED-OUT 5D PHYSICAL ROSARY / BEAD STRING (royal / amber / emerald / pearl) === */}
      {styleId !== 'ring' && (
        <div
          className="relative mt-5 flex flex-col items-center w-full"
          style={{ perspective: '900px' }}
        >
          {/* Floating ground shadow giving strong off-screen 5D elevation */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 h-20 w-56 rounded-full bg-[#06281D]/30 blur-2xl"
          />

          <button
            onClick={handlePress}
            aria-label="اضغط للتسبيح"
            className="relative flex h-[282px] w-[282px] items-center justify-center rounded-full cursor-pointer select-none focus:outline-none transition-transform duration-150"
            style={{
              transform: pressed
                ? 'rotateX(14deg) translateZ(16px) scale(0.97)'
                : 'rotateX(14deg) translateZ(28px) scale(1)',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Outer braided silk cord shadow + metallic core */}
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-full border-[4px]"
              style={{
                borderColor:
                  styleId === 'amber'
                    ? 'rgba(164,77,18,0.65)'
                    : styleId === 'pearl'
                    ? 'rgba(197,155,67,0.75)'
                    : 'rgba(11,74,56,0.58)',
                boxShadow:
                  '0 18px 28px rgba(0,0,0,0.22), inset 0 6px 14px rgba(0,0,0,0.16)',
              }}
            />

            {/* 24 Physical 5D Glossy Raised Beads */}
            {Array.from({ length: beadCount }).map((_, i) => {
              const angle = ((i - activeBead) / beadCount) * Math.PI * 2 - Math.PI / 2;
              const radius = 116;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              const isCurrent = i === activeBead;
              const isTop = Math.sin(angle) < -0.55;
              const size = isCurrent ? 30 : 23;
              return (
                <span
                  key={i}
                  className="absolute rounded-full transition-all duration-200"
                  style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    transform: `translate(${x}px, ${y}px) translateZ(${isCurrent ? 26 : 12}px)`,
                    background: isCurrent
                      ? 'radial-gradient(circle at 30% 24%, #FFF9E0 0%, #ECC059 38%, #9C6E15 76%, #4F3505 100%)'
                      : beadGradient,
                    boxShadow: isCurrent
                      ? '0 0 22px rgba(236,192,89,0.95), 0 12px 18px rgba(0,0,0,0.45), inset -3px -4px 6px rgba(0,0,0,0.35)'
                      : isTop
                      ? '0 10px 14px rgba(0,0,0,0.38), inset -2px -3px 5px rgba(0,0,0,0.3), inset 2px 2px 4px rgba(255,255,255,0.45)'
                      : '0 8px 12px rgba(0,0,0,0.32), inset -2px -3px 5px rgba(0,0,0,0.28), inset 1.5px 1.5px 3px rgba(255,255,255,0.35)',
                  }}
                >
                  {/* Crisp dual specular lens highlight on every bead */}
                  <span
                    aria-hidden="true"
                    className="absolute top-[16%] left-[20%] h-[26%] w-[32%] rounded-full bg-white/75 blur-[0.6px] -rotate-12"
                  />
                </span>
              );
            })}

            {/* Raised 5D Central Touch Medallion */}
            <div
              key={pulseKey}
              className={`relative z-10 flex h-36 w-36 flex-col items-center justify-center rounded-full border-[3px] border-[#F6DD93] transition-all duration-100 ${
                pressed ? 'scale-94 translate-y-1' : ''
              }`}
              style={{
                background:
                  styleId === 'amber'
                    ? 'radial-gradient(circle at 35% 28%, #FFAF54 0%, #A95012 62%, #471D03 100%)'
                    : 'radial-gradient(circle at 35% 28%, #1E8A67 0%, #0B4A38 62%, #042219 100%)',
                boxShadow: pressed
                  ? '0 8px 18px rgba(0,0,0,0.45), inset 0 4px 12px rgba(0,0,0,0.45)'
                  : '0 22px 36px rgba(5,32,24,0.52), 0 4px 0 #7E5914, inset 0 3px 8px rgba(255,255,255,0.38), inset 0 -8px 14px rgba(0,0,0,0.38)',
              }}
            >
              <span
                dir="ltr"
                className="font-sans text-5xl font-extrabold leading-none tabular-nums text-[#FFF2C4] drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)]"
              >
                {sessionCount.toLocaleString('en-US')}
              </span>
              <span className="mt-1.5 text-[11px] font-bold text-white/90">
                اضغط للتسبيح
              </span>
            </div>
          </button>

          {/* Compact tactile action bar underneath */}
          <p className="mt-1 text-xs font-bold text-[#0B4A38] max-w-[260px] leading-relaxed">
            {phrase}
          </p>
        </div>
      )}

      {/* === STYLE 5: POPPED-OUT 5D GOLD DIGITAL TALLY RING === */}
      {styleId === 'ring' && (
        <div
          className="mt-6 flex flex-col items-center"
          style={{ perspective: '850px' }}
        >
          <div
            className="relative flex w-56 flex-col items-center rounded-[44px] border-2 border-[#FFF1C4] px-6 pt-7 pb-6 transition-transform duration-150"
            style={{
              transform: pressed
                ? 'rotateX(10deg) translateZ(12px) scale(0.98)'
                : 'rotateX(10deg) translateZ(24px)',
              background:
                'linear-gradient(155deg, #FCE7A6 0%, #D3A342 48%, #8F6419 100%)',
              boxShadow:
                '0 28px 46px rgba(72,48,8,0.45), 0 6px 0 #6B490E, inset 0 3px 8px rgba(255,255,255,0.85), inset 0 -6px 14px rgba(72,48,8,0.45)',
            }}
          >
            {/* Recessed LCD Window */}
            <div
              className="w-full rounded-2xl border-2 border-[#6B4A10]/60 px-4 py-3 text-center"
              style={{
                background: 'linear-gradient(180deg, #C7D4C3 0%, #E0E8DA 100%)',
                boxShadow: 'inset 0 4px 10px rgba(0,0,0,0.32)',
              }}
            >
              <span
                dir="ltr"
                className="font-mono text-4xl font-extrabold tracking-widest text-[#14251E] tabular-nums"
              >
                {String(sessionCount).padStart(4, '0')}
              </span>
            </div>

            {/* Physical Raised Metallic Click Button */}
            <button
              onClick={handlePress}
              aria-label="اضغط للتسبيح"
              className={`mt-6 flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#FFF3CA] transition-all cursor-pointer select-none ${
                pressed ? 'translate-y-1.5 scale-95' : 'hover:brightness-105'
              }`}
              style={{
                background:
                  'radial-gradient(circle at 38% 28%, #1F916C 0%, #0B4A38 66%, #042118 100%)',
                boxShadow: pressed
                  ? '0 4px 10px rgba(0,0,0,0.42), inset 0 4px 10px rgba(0,0,0,0.45)'
                  : '0 14px 24px rgba(0,0,0,0.42), 0 4px 0 #042118, inset 0 2px 6px rgba(255,255,255,0.4)',
              }}
            >
              <span className="font-display text-xl font-bold text-[#FCE8B2]">سبّح</span>
            </button>

            <span className="mt-3 text-xs font-extrabold text-[#3B2606]">
              {phrase}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
