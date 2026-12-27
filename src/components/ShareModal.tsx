import React, { useEffect, useState } from 'react';
import { Download, Share2, X, Check } from 'lucide-react';
import {
  type CardFormat,
  type CardTheme,
  type ShareCardPayload,
  canvasToBlob,
  renderShareCardToCanvas,
  shareCardToWhatsApp,
} from '../lib/cardGenerator';

interface ShareModalProps {
  open: boolean;
  payload: ShareCardPayload | null;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ open, payload, onClose }) => {
  const [format, setFormat] = useState<CardFormat>('status');
  const [theme, setTheme] = useState<CardTheme>('emerald');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    if (payload?.theme) {
      setTheme(payload.theme);
    }
  }, [payload]);

  useEffect(() => {
    if (!open || !payload) return;
    let active = true;
    let objectUrl = '';
    setLoading(true);
    setFeedback('');

    renderShareCardToCanvas({ ...payload, theme }, format)
      .then((canvas) => canvasToBlob(canvas))
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open, payload, format, theme]);

  if (!open || !payload) return null;

  const handleShareWhatsApp = async () => {
    setFeedback('');
    const result = await shareCardToWhatsApp({ ...payload, theme }, format);
    setFeedback(result.message);
  };

  const handleDownloadOnly = async () => {
    const canvas = await renderShareCardToCanvas({ ...payload, theme }, format);
    const blob = await canvasToBlob(canvas);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `afaq-alseerah-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    setFeedback('تم حفظ الصورة بجودة عالية على جهازك.');
  };

  const waText = encodeURIComponent(
    `${payload.title ? payload.title + '\n' : ''}${payload.mainText}\n${payload.subText || ''}\n\nصدقة جارية — تطبيق آفاق السيرة`
  );

  const themes: Array<{ id: CardTheme; label: string; dot: string }> = [
    { id: 'emerald', label: 'زمردي', dot: 'bg-[#0F4C3A]' },
    { id: 'cream', label: 'كريمي', dot: 'bg-[#F2E8D5] border border-[#B88E3E]' },
    { id: 'gold', label: 'ذهبي', dot: 'bg-[#8C6821]' },
    { id: 'bronze', label: 'برونزي', dot: 'bg-[#6F492C]' },
    { id: 'midnight', label: 'داكن', dot: 'bg-[#14302C]' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FFFDF9] p-5 shadow-2xl border border-[#B88E3E]/25"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#0F4C3A]/10 pb-3">
          <div>
            <h3 className="font-display text-xl font-bold text-[#0F4C3A]">مشاركة كارت أنيق</h3>
            <p className="text-xs text-[#52615A]">جاهز لحالة واتساب بجودة عالية</p>
          </div>
          <button
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#52615A] hover:bg-[#F2EBDC] transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Format & Theme selectors */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-[#F2EBDC] p-1">
            <button
              onClick={() => setFormat('status')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                format === 'status' ? 'bg-[#0F4C3A] text-white' : 'text-[#52615A] hover:text-[#1A2621]'
              }`}
            >
              حالة واتساب (9:16)
            </button>
            <button
              onClick={() => setFormat('square')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                format === 'square' ? 'bg-[#0F4C3A] text-white' : 'text-[#52615A] hover:text-[#1A2621]'
              }`}
            >
              مربع (1:1)
            </button>
          </div>

          <div className="flex items-center gap-2">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                title={t.label}
                aria-label={t.label}
                className={`h-7 w-7 rounded-full transition ${t.dot} ${
                  theme === t.id ? 'ring-2 ring-[#B88E3E] ring-offset-2' : 'opacity-75 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Live Canvas Image Preview */}
        <div className="mt-4 flex items-center justify-center rounded-2xl bg-[#F2EBDC]/70 p-3 min-h-[260px]">
          {loading ? (
            <div className="text-sm text-[#52615A]">جارٍ تصميم الكارت...</div>
          ) : previewUrl ? (
            <img
              src={previewUrl}
              alt="معاينة كارت المشاركة"
              className={`rounded-xl shadow-md object-contain ${
                format === 'status' ? 'max-h-[46vh]' : 'max-h-[38vh]'
              }`}
            />
          ) : null}
        </div>

        {feedback && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#E8F1ED] px-3 py-2 text-xs text-[#0F4C3A]">
            <Check className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            onClick={handleShareWhatsApp}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0F4C3A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#16614B] transition active:scale-[0.98]"
          >
            <Share2 className="h-4 w-4" />
            مشاركة الصورة لواتساب
          </button>
          <button
            onClick={handleDownloadOnly}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#B88E3E]/40 bg-[#FFFDF9] px-4 py-2.5 text-sm font-bold text-[#0F4C3A] hover:bg-[#F2EBDC] transition active:scale-[0.98]"
          >
            <Download className="h-4 w-4" />
            حفظ الصورة عالية الجودة
          </button>
        </div>

        <a
          href={`https://wa.me/?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2.5 block w-full rounded-xl py-2 text-center text-xs font-medium text-[#52615A] hover:text-[#0F4C3A] hover:bg-[#F2EBDC]/60 transition"
        >
          مشاركة النص مباشرة عبر واتساب
        </a>
      </div>
    </div>
  );
};
