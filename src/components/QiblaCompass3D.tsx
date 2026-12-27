import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { playQiblaAlignedChime } from '../lib/audio';

interface QiblaCompass3DProps {
  qiblaBearing: number;
  cityName: string;
}

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function shortestAngleDiff(from: number, to: number): number {
  return ((to - from + 540) % 360) - 180;
}

function getScreenAngle(): number {
  if (typeof window === 'undefined') return 0;
  if (window.screen?.orientation?.angle !== undefined) {
    return window.screen.orientation.angle;
  }
  const legacy = (window as unknown as { orientation?: number }).orientation;
  return typeof legacy === 'number' ? legacy : 0;
}

function getDirectionNameAr(deg: number): string {
  const dirs = ['الشمال', 'شمال شرق', 'الشرق', 'جنوب شرق', 'الجنوب', 'جنوب غرب', 'الغرب', 'شمال غرب'];
  return dirs[Math.round(normalizeDeg(deg) / 45) % 8];
}

export const QiblaCompass3D: React.FC<QiblaCompass3DProps> = ({
  qiblaBearing,
  cityName,
}) => {
  const [heading, setHeading] = useState<number>(0);
  const [sensorActive, setSensorActive] = useState(false);
  const [needsPermission, setNeedsPermission] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  const smoothHeadingRef = useRef<number | null>(null);
  const absoluteSeenRef = useRef(false);
  const lastAlignedRef = useRef(false);
  const listenersCleanupRef = useRef<(() => void) | null>(null);

  const applyHeading = useCallback((rawHeading: number) => {
    const clean = normalizeDeg(rawHeading);
    if (smoothHeadingRef.current === null) {
      smoothHeadingRef.current = clean;
    } else {
      const diff = shortestAngleDiff(smoothHeadingRef.current, clean);
      // Responsive low-pass filter to keep needle smooth without lag
      smoothHeadingRef.current = normalizeDeg(smoothHeadingRef.current + diff * 0.28);
    }
    setHeading(smoothHeadingRef.current);
    setSensorActive(true);
  }, []);

  const attachListeners = useCallback(() => {
    if (listenersCleanupRef.current) {
      listenersCleanupRef.current();
    }

    const onAbsolute = (e: Event) => {
      const ev = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof ev.webkitCompassHeading === 'number' && Number.isFinite(ev.webkitCompassHeading)) {
        absoluteSeenRef.current = true;
        applyHeading(ev.webkitCompassHeading);
        return;
      }
      if (typeof ev.alpha === 'number' && Number.isFinite(ev.alpha)) {
        absoluteSeenRef.current = true;
        applyHeading(360 - ev.alpha + getScreenAngle());
      }
    };

    const onRelative = (e: Event) => {
      const ev = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof ev.webkitCompassHeading === 'number' && Number.isFinite(ev.webkitCompassHeading)) {
        absoluteSeenRef.current = true;
        applyHeading(ev.webkitCompassHeading);
        return;
      }
      if (ev.absolute === true && typeof ev.alpha === 'number' && Number.isFinite(ev.alpha)) {
        absoluteSeenRef.current = true;
        applyHeading(360 - ev.alpha + getScreenAngle());
      } else if (!absoluteSeenRef.current && typeof ev.alpha === 'number' && Number.isFinite(ev.alpha)) {
        applyHeading(360 - ev.alpha + getScreenAngle());
      }
    };

    window.addEventListener('deviceorientationabsolute', onAbsolute, true);
    window.addEventListener('deviceorientation', onRelative, true);

    listenersCleanupRef.current = () => {
      window.removeEventListener('deviceorientationabsolute', onAbsolute, true);
      window.removeEventListener('deviceorientation', onRelative, true);
    };
  }, [applyHeading]);

  useEffect(() => {
    const DOE =
      typeof DeviceOrientationEvent !== 'undefined'
        ? (DeviceOrientationEvent as unknown as {
            requestPermission?: () => Promise<'granted' | 'denied'>;
          })
        : null;

    if (DOE && typeof DOE.requestPermission === 'function') {
      setNeedsPermission(true);
    } else {
      attachListeners();
    }

    return () => {
      if (listenersCleanupRef.current) {
        listenersCleanupRef.current();
        listenersCleanupRef.current = null;
      }
    };
  }, [attachListeners]);

  const handleEnableCompass = async () => {
    const DOE =
      typeof DeviceOrientationEvent !== 'undefined'
        ? (DeviceOrientationEvent as unknown as {
            requestPermission?: () => Promise<'granted' | 'denied'>;
          })
        : null;

    if (DOE && typeof DOE.requestPermission === 'function') {
      try {
        const res = await DOE.requestPermission();
        if (res === 'granted') {
          setNeedsPermission(false);
          setPermissionDenied(false);
          attachListeners();
        } else {
          setPermissionDenied(true);
        }
      } catch {
        setPermissionDenied(true);
      }
    } else {
      attachListeners();
    }
  };

  const bearing = Math.round(normalizeDeg(qiblaBearing));
  // Dial rotates so N always points to true magnetic North
  const dialRotation = sensorActive ? -heading : 0;
  // Red diamond needle points straight toward the real-world Kaaba relative to phone top edge
  const qiblaRelativeAngle = sensorActive ? shortestAngleDiff(heading, bearing) : bearing;
  const absDiff = Math.abs(qiblaRelativeAngle);
  const isAligned = sensorActive && absDiff <= 6;

  useEffect(() => {
    if (isAligned && !lastAlignedRef.current) {
      playQiblaAlignedChime();
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([50, 35, 50]);
      }
    }
    lastAlignedRef.current = isAligned;
  }, [isAligned]);

  const turnHint = useMemo(() => {
    if (!sensorActive) {
      return `زاوية القبلة: ${bearing}° (${getDirectionNameAr(bearing)})`;
    }
    if (isAligned) return 'القبلة مضبوطة تماماً نحو الكعبة ✓';
    const deg = Math.round(absDiff);
    return qiblaRelativeAngle > 0
      ? `أدر هاتفك يميناً ${deg}° حتى يتجه السهم الأحمر للكعبة`
      : `أدر هاتفك يساراً ${deg}° حتى يتجه السهم الأحمر للكعبة`;
  }, [sensorActive, bearing, isAligned, qiblaRelativeAngle, absDiff]);

  const ticks = useMemo(() => Array.from({ length: 36 }, (_, i) => i * 10), []);

  return (
    <section
      className={`rounded-[32px] p-5 sm:p-7 transition-all duration-500 relative overflow-hidden border-2 flex flex-col items-center ${
        isAligned
          ? 'bg-gradient-to-b from-[#0C5E44] via-[#0B4A38] to-[#05291E] border-[#F6DD93] text-white shadow-[0_0_45px_rgba(34,197,94,0.45)]'
          : 'luminous-emerald border-[#E6C77A]/60 text-white'
      }`}
    >
      {/* Top Info Row */}
      <div className="w-full flex items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="gold-embossed-text font-display text-2xl sm:text-3xl font-bold">
            بوصلة القبلة
          </h2>
          <p className="text-xs text-[#E2ECE7] tabular-nums">
            {cityName} · {bearing}° · {getDirectionNameAr(bearing)}
          </p>
        </div>

        {/* Glowing Alignment Indicator Lamp («اللمبة») */}
        <div
          className={`flex items-center gap-2 rounded-full px-3.5 py-2 border transition-all duration-300 ${
            isAligned
              ? 'bg-[#16A34A]/30 border-[#86EFAC] shadow-[0_0_22px_rgba(74,222,128,0.85)]'
              : 'bg-black/25 border-[#E6C77A]/35'
          }`}
        >
          <span
            className="h-3.5 w-3.5 rounded-full transition-all duration-300"
            style={{
              background: isAligned
                ? 'radial-gradient(circle at 35% 30%, #DCFCE7 0%, #4ADE80 55%, #15803D 100%)'
                : 'radial-gradient(circle at 35% 30%, #FEE2E2 0%, #EF4444 55%, #7F1D1D 100%)',
              boxShadow: isAligned
                ? '0 0 14px #4ADE80, 0 0 24px #22C55E'
                : '0 0 6px rgba(239,68,68,0.55)',
            }}
          />
          <span className="text-xs font-extrabold whitespace-nowrap">
            {isAligned ? 'مضبوط' : 'غير مضبوط'}
          </span>
        </div>
      </div>

      {/* === FIXED KAABA TARGET + GLOWING LAMP OUTSIDE & ABOVE COMPASS === */}
      <div className="relative flex flex-col items-center mb-1">
        <div
          className={`relative flex flex-col items-center rounded-2xl px-4 py-2 border-2 transition-all duration-300 ${
            isAligned
              ? 'bg-[#14532D]/80 border-[#86EFAC] scale-110 shadow-[0_0_28px_rgba(74,222,128,0.85)]'
              : 'bg-black/25 border-[#E6C77A]/65'
          }`}
        >
          {/* Die-Cut 3D Kaaba OUTSIDE the compass */}
          <svg
            viewBox="0 0 68 68"
            className="h-14 w-14 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
            aria-hidden="true"
          >
            <polygon
              points="34,3 63,16 58,54 34,65 10,54 5,16"
              fill="#FFFFFF"
              stroke="#E5E7EB"
              strokeWidth="1.5"
            />
            <polygon points="34,8 57,18 34,27 11,18" fill="#18181B" />
            <polygon points="11,18 34,27 34,58 14,49" fill="#0A0A0C" />
            <polygon points="57,18 34,27 34,58 54,49" fill="#18181B" />
            <polygon points="13,41 34,50 34,59 14,50" fill="#6E3B25" />
            <polygon points="55,41 34,50 34,59 54,50" fill="#8A4B30" />
            <path
              d="M12 37 Q17 44 23 40 Q28 48 34 45 Q40 48 45 40 Q51 44 56 37 L55 43 Q50 47 45 44 Q40 52 34 49 Q28 52 23 44 Q18 47 13 43 Z"
              fill="#F8FAFC"
            />
            <polygon points="11.5,24 34,33 34,36.8 11.8,27.8" fill="#D9A932" />
            <polygon points="56.5,24 34,33 34,36.8 56.2,27.8" fill="#F2CB57" />
          </svg>
          <span
            className={`text-[11px] font-extrabold mt-0.5 ${
              isAligned ? 'text-[#BBF7D0]' : 'text-[#FCE6AA]'
            }`}
          >
            الكعبة المشرفة
          </span>
        </div>

        {/* Crisp alignment arrow beam pointing up directly into the Kaaba */}
        <div
          aria-hidden="true"
          className={`w-1.5 h-5 rounded-full my-0.5 transition-all duration-300 ${
            isAligned
              ? 'bg-[#4ADE80] shadow-[0_0_16px_#4ADE80]'
              : 'bg-[#E6C77A]/60'
          }`}
        />
        <div
          aria-hidden="true"
          className={`w-0 h-0 border-x-[9px] border-x-transparent border-t-[11px] transition-colors ${
            isAligned ? 'border-t-[#4ADE80]' : 'border-t-[#E6C77A]'
          }`}
        />
      </div>

      {/* Classic Green / Gold / White World-Map Compass Dial */}
      <div className="relative flex h-[264px] w-[264px] items-center justify-center select-none">
        {/* Vibrant Green Outer Ring */}
        <div
          className="relative flex h-[256px] w-[256px] items-center justify-center rounded-full transition-shadow duration-300"
          style={{
            background: isAligned
              ? 'linear-gradient(145deg, #4ADE80 0%, #16A34A 50%, #0E6F33 100%)'
              : 'linear-gradient(145deg, #26B55D 0%, #199E4E 55%, #0F6E34 100%)',
            boxShadow: isAligned
              ? '0 0 36px rgba(74,222,128,0.85), 0 14px 28px rgba(0,0,0,0.4)'
              : '0 14px 28px rgba(0,0,0,0.42), inset 0 2px 4px rgba(255,255,255,0.4)',
          }}
        >
          {/* Thin Metallic Gold Inner Bezel */}
          <div
            className="relative flex h-[232px] w-[232px] items-center justify-center rounded-full"
            style={{
              background:
                'linear-gradient(145deg, #FFF3B0 0%, #D9AC3F 45%, #8F6717 100%)',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.25)',
            }}
          >
            {/* Pure White Compass Face */}
            <div
              className="relative flex h-[222px] w-[222px] items-center justify-center rounded-full bg-white overflow-hidden"
              style={{
                boxShadow: 'inset 0 5px 14px rgba(0,0,0,0.14)',
              }}
            >
              {/* Rotating World Map + Ticks + Cardinal Letters */}
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  transform: `rotate(${dialRotation}deg)`,
                  willChange: 'transform',
                }}
              >
                <svg
                  viewBox="0 0 240 240"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.42]"
                  aria-hidden="true"
                >
                  <g fill="#BFE2CB">
                    <path d="M40 82c6-9 18-13 28-11 6 1 11 4 13 9 2 4-1 10-5 12-5 3-11 2-15 6-3 3-3 9-7 12-3 2-8 1-10-3-3-6-8-18-4-25Z" />
                    <path d="M58 112c5 1 9 5 9 10 0 4-3 7-7 6-4-1-6-5-6-9 0-4 2-7 4-7Z" />
                    <path d="M74 132c7-1 15 4 18 11 2 6-1 13-3 19-3 8-5 16-10 21-3 3-7 0-7-4 0-9-1-18-3-26-2-7-2-19 5-21Z" />
                    <path d="M90 58c6-4 15-4 20 0 3 3 2 9-2 11-6 3-14 2-18-2-3-3-3-7 0-9Z" />
                    <path d="M114 78c8-6 21-8 30-3 5 3 7 9 3 13-5 4-12 3-18 5-6 2-13 3-17-1-3-3-2-10 2-14Z" />
                    <path d="M113 102c10-5 24-4 32 4 6 6 8 15 5 23-4 11-7 22-14 31-4 5-12 5-15-1-4-9-4-20-9-29-5-8-8-22 1-28Z" />
                    <path d="M142 74c15-8 36-8 50 2 8 6 12 16 8 25-5 11-16 14-27 14-8 0-15-3-22-7-6-4-13-8-14-16-1-7 0-14 5-18Z" />
                    <path d="M162 117c5-2 11 1 13 6 1 5-3 9-8 8-4-1-8-6-7-10 0-2 1-3 2-4Z" />
                    <path d="M174 148c8-4 19-2 23 5 3 6 0 14-6 17-7 3-15 1-19-5-3-5-3-14 2-17Z" />
                  </g>
                </svg>

                {ticks.map((deg) => {
                  const isCardinal = deg % 90 === 0;
                  return (
                    <div
                      key={deg}
                      className="absolute inset-0 flex justify-center"
                      style={{ transform: `rotate(${deg}deg)` }}
                    >
                      <div
                        className={`mt-2 rounded-full ${
                          isCardinal
                            ? 'h-3.5 w-[3px] bg-[#199E4E]'
                            : 'h-2.5 w-[1.8px] bg-[#1F2937]'
                        }`}
                      />
                    </div>
                  );
                })}

                <span
                  className="absolute top-6 left-1/2 -translate-x-1/2 font-sans text-2xl font-extrabold leading-none"
                  style={{ color: '#E11D1D' }}
                >
                  N
                </span>
                <span
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 font-sans text-2xl font-extrabold leading-none"
                  style={{
                    color: '#C79B2D',
                    textShadow: '0 1px 0 #8F6717, 0 2px 3px rgba(0,0,0,0.16)',
                  }}
                >
                  S
                </span>
                <span
                  className="absolute top-1/2 right-6 -translate-y-1/2 font-sans text-2xl font-extrabold leading-none"
                  style={{
                    color: '#C79B2D',
                    textShadow: '0 1px 0 #8F6717, 0 2px 3px rgba(0,0,0,0.16)',
                  }}
                >
                  E
                </span>
                <span
                  className="absolute top-1/2 left-6 -translate-y-1/2 font-sans text-2xl font-extrabold leading-none"
                  style={{
                    color: '#C79B2D',
                    textShadow: '0 1px 0 #8F6717, 0 2px 3px rgba(0,0,0,0.16)',
                  }}
                >
                  W
                </span>
              </div>

              {/* 3D Half-Red / Half-Green Diamond Compass Needle pointing to the Kaaba */}
              <div
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                style={{
                  transform: `rotate(${qiblaRelativeAngle}deg)`,
                  willChange: 'transform',
                }}
              >
                <svg
                  viewBox="0 0 60 180"
                  className="h-[172px] w-[56px] drop-shadow-[0_6px_8px_rgba(0,0,0,0.28)]"
                  aria-hidden="true"
                >
                  <polygon points="30,6 15,90 30,90" fill="#B91C1C" />
                  <polygon points="30,6 45,90 30,90" fill="#EF4444" />
                  <polygon points="30,174 15,90 30,90" fill="#0B6B33" />
                  <polygon points="30,174 45,90 30,90" fill="#1AA853" />
                </svg>
              </div>

              {/* White Center Pin with Gold Rim */}
              <div
                className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-[3.5px] border-[#D4A73A] bg-white shadow-[0_3px_8px_rgba(0,0,0,0.3)]"
                aria-hidden="true"
              >
                <span className="h-5 w-5 rounded-full border border-[#C99B2E]/50 bg-white" />
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background:
                    'linear-gradient(145deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.05) 38%, transparent 55%, rgba(0,0,0,0.06) 100%)',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Live Guidance Text & Permission Control */}
      <div className="mt-5 text-center space-y-2.5 max-w-sm">
        <p
          className={`text-sm font-extrabold tabular-nums ${
            isAligned ? 'text-[#BBF7D0]' : 'text-[#FCE6AA]'
          }`}
        >
          {turnHint}
        </p>

        {needsPermission ? (
          <button
            onClick={handleEnableCompass}
            className="gold-metallic-btn min-h-[44px] rounded-2xl px-6 py-2 text-xs font-extrabold text-[#1E1404] hover:brightness-105 transition cursor-pointer"
          >
            تفعيل التوجيه التلقائي للبوصلة
          </button>
        ) : permissionDenied ? (
          <p className="text-xs font-medium text-[#FECACA]">
            تم رفض إذن الحساس — فعّله من إعدادات المتصفح.
          </p>
        ) : (
          <p className="text-[11px] text-[#E2ECE7]/90">
            ضع هاتفك أفقياً ولف بهدوء حتى يشير السهم الأحمر للكعبة وتنور اللمبة بالأخضر
          </p>
        )}
      </div>
    </section>
  );
};
