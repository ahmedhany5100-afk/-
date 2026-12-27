import React, { useState } from 'react';
import { Check, Copy, Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  banner?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  banner = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  // Permanently hide once installed or running standalone
  if (isInstalled) return null;

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  const handleClick = async () => {
    if (isInstallable) {
      // Direct 1-tap native browser install dialog — no tutorial popup!
      await install();
      return;
    }
    // Only show minimal guidance when OS/iframe physically blocks 1-tap install
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      {banner ? (
        <button
          onClick={handleClick}
          className="install-fade-pulse flex w-full max-w-md mx-auto min-h-[50px] items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-l from-[#0F7A38] via-[#19A14E] to-[#0B5E2B] px-5 py-2.5 text-white border-2 border-[#F5DC93] font-extrabold text-sm sm:text-base transition active:scale-[0.98] cursor-pointer"
        >
          <Download className="h-5 w-5 text-[#FFF0BE] shrink-0" />
          <span>تثبيت التطبيق الآن بضغطة واحدة</span>
        </button>
      ) : (
        <button
          onClick={handleClick}
          className={
            compact
              ? 'install-fade-pulse gold-metallic-btn flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-xs font-extrabold text-[#1E1404] transition whitespace-nowrap shrink-0 cursor-pointer'
              : 'install-fade-pulse gold-metallic-btn flex min-h-[46px] items-center gap-2 rounded-2xl px-5 text-sm font-extrabold text-[#1E1404] transition whitespace-nowrap shrink-0 cursor-pointer'
          }
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>{compact ? 'تثبيت' : 'تثبيت التطبيق على الهاتف'}</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#FFFDF8] p-6 shadow-2xl border-2 border-[#199E4E]/40"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#0B4A38]">
                <Smartphone className="h-5 w-5 text-[#199E4E]" />
                <h3 className="font-display text-xl font-bold">تثبيت آفاق السيرة</h3>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F2E9D6]"
              >
                <X className="h-5 w-5 text-[#4C5F57]" />
              </button>
            </div>

            {isInIframe ? (
              <p className="mt-4 text-sm leading-7 text-[#14251E]">
                التثبيت المباشر بضغطة واحدة يعمل بعد فتح التطبيق من رابطه المباشر خارج شاشة المعاينة (بعد الضغط على <strong>Publish</strong>).
              </p>
            ) : isIOS ? (
              <p className="mt-4 text-sm leading-7 text-[#14251E]">
                متصفح آيفون (Safari) يتطلب الضغط على زر <strong>المشاركة ↑</strong> بالأسفل ثم <strong>إضافة إلى الصفحة الرئيسية</strong>.
              </p>
            ) : (
              <p className="mt-4 text-sm leading-7 text-[#14251E]">
                انتظر لحظة أو افتح قائمة المتصفح واختر <strong>تثبيت التطبيق</strong> ليُثبّت مباشرة على هاتفك.
              </p>
            )}

            <div className="mt-5 space-y-2">
              <button
                onClick={handleCopyUrl}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#C59B43]/50 bg-[#FAF4E5] px-4 text-xs font-bold text-[#0B4A38] hover:bg-[#EFE3C8] transition cursor-pointer"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'تم نسخ الرابط ✓' : 'نسخ رابط التطبيق'}
              </button>
              <button
                onClick={() => setShowGuide(false)}
                className="emerald-raised-btn w-full min-h-[44px] rounded-xl text-sm font-bold text-[#FCE8B2] cursor-pointer"
              >
                حسناً
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
