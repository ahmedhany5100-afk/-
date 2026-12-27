// Luxury High-Resolution Canvas 2D Share Card Generator (3D Gold Embossed, Emerald Velvet & Metallic)

export type CardTheme = 'emerald' | 'cream' | 'bronze' | 'gold' | 'midnight';
export type CardFormat = 'status' | 'square';

export interface ShareCardPayload {
  title?: string;
  kicker?: string;
  mainText: string;
  subText?: string;
  footerMeta?: string;
  theme?: CardTheme;
  isQuran?: boolean;
  isGift?: boolean;
  medalLabel?: string;
  medalValue?: string;
}

const THEME_STYLES: Record<
  CardTheme,
  {
    bgTop: string;
    bgMid: string;
    bgBot: string;
    goldLight: string;
    goldMid: string;
    goldDark: string;
    borderInner: string;
    textMain: string;
    textSub: string;
    plaqueBgStart: string;
    plaqueBgEnd: string;
    plaqueText: string;
    patternAlpha: number;
  }
> = {
  emerald: {
    bgTop: '#166950',
    bgMid: '#0B4635',
    bgBot: '#042219',
    goldLight: '#FFF0B8',
    goldMid: '#D8AD4E',
    goldDark: '#8F6419',
    borderInner: 'rgba(232, 200, 118, 0.45)',
    textMain: '#FFFDF7',
    textSub: '#E6EFEA',
    plaqueBgStart: '#F2D68A',
    plaqueBgEnd: '#B3842B',
    plaqueText: '#1F1606',
    patternAlpha: 0.085,
  },
  cream: {
    bgTop: '#FFFDF7',
    bgMid: '#F9F1DF',
    bgBot: '#EFE1C2',
    goldLight: '#E8C972',
    goldMid: '#B88B30',
    goldDark: '#735012',
    borderInner: 'rgba(11, 74, 56, 0.25)',
    textMain: '#0B3E2E',
    textSub: '#3D5048',
    plaqueBgStart: '#145C46',
    plaqueBgEnd: '#083528',
    plaqueText: '#FCE7AA',
    patternAlpha: 0.055,
  },
  bronze: {
    bgTop: '#C98A55',
    bgMid: '#7C4B26',
    bgBot: '#3A1F0D',
    goldLight: '#FFE7CB',
    goldMid: '#E3B07F',
    goldDark: '#804B22',
    borderInner: 'rgba(255, 224, 190, 0.45)',
    textMain: '#FFF9F2',
    textSub: '#F2DFCC',
    plaqueBgStart: '#F3D2AC',
    plaqueBgEnd: '#9E6636',
    plaqueText: '#2A1405',
    patternAlpha: 0.08,
  },
  gold: {
    bgTop: '#E5BD61',
    bgMid: '#A67822',
    bgBot: '#4E3408',
    goldLight: '#FFF6D4',
    goldMid: '#F0CA6C',
    goldDark: '#8A5D12',
    borderInner: 'rgba(255, 244, 200, 0.5)',
    textMain: '#FFFDF5',
    textSub: '#F6EBC9',
    plaqueBgStart: '#FFF2C2',
    plaqueBgEnd: '#C89835',
    plaqueText: '#2D1D04',
    patternAlpha: 0.09,
  },
  midnight: {
    bgTop: '#1B433B',
    bgMid: '#0D2622',
    bgBot: '#051210',
    goldLight: '#FDEBAE',
    goldMid: '#CE9F41',
    goldDark: '#7C5715',
    borderInner: 'rgba(206, 159, 65, 0.4)',
    textMain: '#FBF7EE',
    textSub: '#D1DDD8',
    plaqueBgStart: '#F0D284',
    plaqueBgEnd: '#A67924',
    plaqueText: '#1A1204',
    patternAlpha: 0.075,
  },
};

function makeGoldGradient(
  ctx: CanvasRenderingContext2D,
  y1: number,
  y2: number,
  style: (typeof THEME_STYLES)['emerald']
) {
  const g = ctx.createLinearGradient(0, y1, 0, y2);
  g.addColorStop(0, style.goldLight);
  g.addColorStop(0.45, style.goldMid);
  g.addColorStop(1, style.goldDark);
  return g;
}

function drawIslamicStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  strokeColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.6;
  for (let r = 0; r < 2; r++) {
    ctx.save();
    ctx.rotate((r * Math.PI) / 4);
    ctx.beginPath();
    ctx.rect(-radius, -radius, radius * 2, radius * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawCornerFiligree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  sx: number,
  sy: number,
  color: string | CanvasGradient
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.quadraticCurveTo(0, 0, size, 0);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, size * 0.78);
  ctx.quadraticCurveTo(14, 14, size * 0.78, 14);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, size * 0.45);
  ctx.quadraticCurveTo(size * 0.25, size * 0.25, size * 0.45, 0);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(24, 24, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFiligreeDivider(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  halfLen: number,
  color: string | CanvasGradient
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - halfLen, y);
  ctx.lineTo(cx - 26, y);
  ctx.moveTo(cx + 26, y);
  ctx.lineTo(cx + halfLen, y);
  ctx.stroke();

  // Center diamond ornament
  ctx.beginPath();
  ctx.moveTo(cx, y - 10);
  ctx.lineTo(cx + 14, y);
  ctx.lineTo(cx, y + 10);
  ctx.lineTo(cx - 14, y);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx - 24, y, 3, 0, Math.PI * 2);
  ctx.arc(cx + 24, y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Sculpted Crescent + Open Quran emblem (matching user reference gift & dua cards!)
function drawCrescentQuranEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  goldGrad: CanvasGradient,
  innerBg: string
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer medallion ring
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = goldGrad;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius - 9, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fill();

  // Crescent
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -4, radius * 0.56, 0.25, Math.PI * 1.65, false);
  ctx.quadraticCurveTo(-radius * 0.05, radius * 0.25, radius * 0.42, radius * 0.16);
  ctx.fillStyle = goldGrad;
  ctx.fill();
  ctx.restore();

  // Erase inner crescent cutout gently for crisp shape
  ctx.beginPath();
  ctx.arc(radius * 0.14, -radius * 0.16, radius * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = innerBg;
  ctx.fill();

  // Small 5-point star glint above Quran
  ctx.fillStyle = '#FFF3C4';
  ctx.beginPath();
  ctx.moveTo(0, -radius * 0.44);
  ctx.lineTo(radius * 0.06, -radius * 0.3);
  ctx.lineTo(radius * 0.2, -radius * 0.26);
  ctx.lineTo(radius * 0.06, -radius * 0.2);
  ctx.lineTo(0, -radius * 0.06);
  ctx.lineTo(-radius * 0.06, -radius * 0.2);
  ctx.lineTo(-radius * 0.2, -radius * 0.26);
  ctx.lineTo(-radius * 0.06, -radius * 0.3);
  ctx.closePath();
  ctx.fill();

  // Open Quran silhouette at bottom of circle
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.moveTo(0, radius * 0.34);
  ctx.quadraticCurveTo(-radius * 0.28, radius * 0.18, -radius * 0.56, radius * 0.24);
  ctx.lineTo(-radius * 0.56, radius * 0.44);
  ctx.quadraticCurveTo(-radius * 0.28, radius * 0.38, 0, radius * 0.54);
  ctx.quadraticCurveTo(radius * 0.28, radius * 0.38, radius * 0.56, radius * 0.44);
  ctx.lineTo(radius * 0.56, radius * 0.24);
  ctx.quadraticCurveTo(radius * 0.28, radius * 0.18, 0, radius * 0.34);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/);
    if (!words[0]) {
      if (lines.length > 0 && lines.length < maxLines) lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${current} ${words[i]}`;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
        if (lines.length >= maxLines - 1) break;
      }
    }
    lines.push(current);
    if (lines.length >= maxLines) break;
  }
  return lines.slice(0, maxLines);
}

function drawEmbossedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fontSize: number,
  style: (typeof THEME_STYLES)['emerald'],
  fontFamily = '"Amiri", serif',
  fontWeight = '700'
) {
  ctx.save();
  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = makeGoldGradient(ctx, y - fontSize * 0.6, y + fontSize * 0.6, style);
  ctx.fillText(text, x, y);
  ctx.restore();
}

export async function renderShareCardToCanvas(
  payload: ShareCardPayload,
  format: CardFormat = 'status'
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = format === 'status' ? 1920 : 1080;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const style = THEME_STYLES[payload.theme || 'emerald'];

  // Rich velvet radial background
  const bg = ctx.createRadialGradient(
    width * 0.5,
    height * 0.36,
    60,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72
  );
  bg.addColorStop(0, style.bgTop);
  bg.addColorStop(0.55, style.bgMid);
  bg.addColorStop(1, style.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle carved Islamic geometric lattice pattern
  ctx.save();
  ctx.globalAlpha = style.patternAlpha;
  const step = 112;
  for (let y = 56; y < height; y += step) {
    for (let x = 56; x < width; x += step) {
      drawIslamicStar(ctx, x, y, 28, style.goldMid);
    }
  }
  ctx.restore();

  // Diagonal soft light shimmer sweep
  const sheen = ctx.createLinearGradient(0, 0, width, height);
  sheen.addColorStop(0, 'rgba(255,255,255,0.06)');
  sheen.addColorStop(0.42, 'rgba(255,244,204,0.1)');
  sheen.addColorStop(0.58, 'rgba(255,255,255,0.0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.15)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, width, height);

  // Ornate Double Gold Frame
  const pad = format === 'status' ? 48 : 38;
  const frameGold = makeGoldGradient(ctx, pad, height - pad, style);
  ctx.strokeStyle = frameGold;
  ctx.lineWidth = 8;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

  const innerPad = pad + 20;
  ctx.strokeStyle = style.borderInner;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(innerPad, innerPad, width - innerPad * 2, height - innerPad * 2);

  // Sculpted corner filigree
  const cs = format === 'status' ? 86 : 64;
  drawCornerFiligree(ctx, innerPad + 6, innerPad + 6, cs, 1, 1, frameGold);
  drawCornerFiligree(ctx, width - innerPad - 6, innerPad + 6, cs, -1, 1, frameGold);
  drawCornerFiligree(ctx, innerPad + 6, height - innerPad - 6, cs, 1, -1, frameGold);
  drawCornerFiligree(ctx, width - innerPad - 6, height - innerPad - 6, cs, -1, -1, frameGold);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = 'rtl';

  const cx = width / 2;
  const maxTextW = width - (innerPad + 92) * 2;

  // Top sculpted crescent & open Quran emblem
  const emblemR = format === 'status' ? 82 : 56;
  const emblemY = format === 'status' ? 235 : 140;
  drawCrescentQuranEmblem(
    ctx,
    cx,
    emblemY,
    emblemR,
    makeGoldGradient(ctx, emblemY - emblemR, emblemY + emblemR, style),
    style.bgMid
  );

  // App Brand Name in embossed gold beneath emblem (matches gift reference!)
  let cursorY = emblemY + emblemR + (format === 'status' ? 74 : 50);
  drawEmbossedText(
    ctx,
    'آفاق السيرة',
    cx,
    cursorY,
    format === 'status' ? 68 : 48,
    style
  );
  cursorY += format === 'status' ? 62 : 42;

  if (payload.kicker) {
    ctx.font = `700 ${format === 'status' ? 38 : 28}px "Tajawal", sans-serif`;
    ctx.fillStyle = style.goldLight;
    ctx.fillText(payload.kicker, cx, cursorY);
    cursorY += format === 'status' ? 50 : 34;
  }

  drawFiligreeDivider(ctx, cx, cursorY, 240, makeGoldGradient(ctx, cursorY - 12, cursorY + 12, style));
  cursorY += format === 'status' ? 68 : 46;

  // Optional 3D Medal Emblem for Challenge Cards
  if (payload.medalValue) {
    const mr = format === 'status' ? 142 : 98;
    const my = cursorY + mr;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(cx, my, mr, 0, Math.PI * 2);
    ctx.fillStyle = makeGoldGradient(ctx, my - mr, my + mr, style);
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, my, mr - 14, 0, Math.PI * 2);
    ctx.fillStyle = style.bgBot;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = style.goldLight;
    ctx.stroke();

    drawEmbossedText(ctx, payload.medalValue, cx, my - 12, format === 'status' ? 78 : 56, style, '"Tajawal", sans-serif', '800');
    if (payload.medalLabel) {
      ctx.font = `700 ${format === 'status' ? 30 : 22}px "Tajawal", sans-serif`;
      ctx.fillStyle = style.goldLight;
      ctx.fillText(payload.medalLabel, cx, my + (format === 'status' ? 58 : 42));
    }
    cursorY = my + mr + (format === 'status' ? 76 : 48);
  }

  // Optional Title in rich 3D embossed gold (used for Gift Recipient Name!)
  if (payload.title) {
    const titleSize = payload.isGift
      ? format === 'status' ? 68 : 48
      : format === 'status' ? 54 : 40;
    ctx.font = `700 ${titleSize}px "Amiri", serif`;
    const titleLines = wrapText(ctx, payload.title, maxTextW, 3);
    for (const line of titleLines) {
      drawEmbossedText(ctx, line, cx, cursorY, titleSize, style);
      cursorY += titleSize * 1.42;
    }
    drawFiligreeDivider(ctx, cx, cursorY - 6, 180, style.goldMid);
    cursorY += format === 'status' ? 42 : 26;
  }

  // Main message body
  const len = payload.mainText.length;
  const isShortDua = !payload.isGift && len < 120;
  const baseFont = payload.isQuran
    ? format === 'status'
      ? len > 320 ? 38 : len > 180 ? 48 : len > 90 ? 58 : 72
      : len > 240 ? 30 : len > 120 ? 38 : 48
    : format === 'status'
      ? len > 320 ? 36 : len > 180 ? 44 : len > 90 ? 52 : 64
      : len > 240 ? 28 : len > 120 ? 36 : 46;

  const fontFamily = payload.isQuran ? '"Amiri Quran", "Amiri", serif' : '"Amiri", serif';
  ctx.font = `700 ${baseFont}px ${fontFamily}`;
  const lineH = baseFont * (payload.isQuran ? 2.0 : 1.72);
  const maxLines = format === 'status' ? 12 : 6;
  const mainLines = wrapText(ctx, payload.mainText, maxTextW, maxLines);

  const plaqueH = format === 'status' ? 170 : 112;
  const bottomSafe = pad + 44 + plaqueH + 34;

  const subFont = format === 'status' ? 30 : 22;
  ctx.font = `500 ${subFont}px "Tajawal", sans-serif`;
  const subLines = payload.subText
    ? wrapText(ctx, payload.subText, maxTextW - 30, format === 'status' ? 6 : 3)
    : [];
  const blockH =
    mainLines.length * lineH +
    (subLines.length ? 36 + subLines.length * (subFont * 1.6) : 0) +
    (payload.footerMeta ? 48 : 0);

  let drawY = cursorY + Math.max(12, (height - bottomSafe - cursorY - blockH) / 2);

  for (const line of mainLines) {
    if (isShortDua && payload.theme !== 'cream') {
      drawEmbossedText(ctx, line, cx, drawY + lineH * 0.45, baseFont, style, fontFamily, '700');
    } else {
      ctx.save();
      ctx.font = `700 ${baseFont}px ${fontFamily}`;
      ctx.fillStyle = style.textMain;
      if (payload.theme !== 'cream') {
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;
      }
      ctx.fillText(line, cx, drawY + lineH * 0.45);
      ctx.restore();
    }
    drawY += lineH;
  }

  if (subLines.length > 0) {
    drawY += 22;
    ctx.font = `500 ${subFont}px "Tajawal", sans-serif`;
    ctx.fillStyle = style.textSub;
    for (const line of subLines) {
      ctx.fillText(line, cx, drawY + subFont * 0.45);
      drawY += subFont * 1.6;
    }
  }

  if (payload.footerMeta) {
    drawY += 20;
    ctx.font = `700 ${format === 'status' ? 28 : 21}px "Tajawal", sans-serif`;
    ctx.fillStyle = style.goldLight;
    ctx.fillText(payload.footerMeta, cx, drawY);
  }

  // === Gleaming Bottom Gold Plaque Box (Matches "أم سجدة انوش" Gift Card!) ===
  const plaqueW = Math.min(width - innerPad * 2 - 80, format === 'status' ? 760 : 620);
  const plaqueX = cx - plaqueW / 2;
  const plaqueY = height - innerPad - plaqueH - 36;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  const pGrad = ctx.createLinearGradient(0, plaqueY, 0, plaqueY + plaqueH);
  pGrad.addColorStop(0, style.plaqueBgStart);
  pGrad.addColorStop(1, style.plaqueBgEnd);
  ctx.fillStyle = pGrad;
  const r = 20;
  ctx.beginPath();
  ctx.roundRect(plaqueX, plaqueY, plaqueW, plaqueH, r);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = style.goldLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(plaqueX + 8, plaqueY + 8, plaqueW - 16, plaqueH - 16, r - 6);
  ctx.stroke();

  ctx.fillStyle = style.plaqueText;
  ctx.font = `700 ${format === 'status' ? 40 : 28}px "Amiri", serif`;
  ctx.fillText('✦ تطبيق آفاق السيرة ✦', cx, plaqueY + plaqueH * 0.34);

  ctx.font = `700 ${format === 'status' ? 22 : 17}px "Tajawal", sans-serif`;
  ctx.globalAlpha = 0.88;
  ctx.fillText('صدقة جارية', cx, plaqueY + plaqueH * 0.72);
  ctx.globalAlpha = 1;

  return canvas;
}

export async function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to create PNG image'));
      },
      'image/png',
      1.0
    );
  });
}

export async function shareCardToWhatsApp(
  payload: ShareCardPayload,
  format: CardFormat = 'status'
): Promise<{ method: 'native' | 'download'; message: string }> {
  const canvas = await renderShareCardToCanvas(payload, format);
  const blob = await canvasToBlob(canvas);
  const fileName = `afaq-alseerah-${Date.now()}.png`;
  const file = new File([blob], fileName, { type: 'image/png' });

  const shareText = [
    payload.title ? `✦ ${payload.title}` : '',
    payload.mainText,
    payload.subText || '',
    payload.footerMeta || '',
    '— صدقة جارية | تطبيق آفاق السيرة',
  ]
    .filter(Boolean)
    .join('\n\n');

  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        files: [file],
        title: 'آفاق السيرة',
        text: shareText,
      });
      return { method: 'native', message: 'تم فتح المشاركة المباشرة لواتساب بنجاح.' };
    } catch {
      // fall back to PNG download
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);

  return {
    method: 'download',
    message: 'تم حفظ الصورة بجودة عالية — أرفقها مباشرة في حالة واتساب أو محادثة أصدقائك.',
  };
}
