import { useState } from 'react';
import { ImageDown, Check } from 'lucide-react';

interface ShareCardButtonProps {
  arabic?: string;
  translation: string;
  reference: string;
  label?: string;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(' ');
        if (ctx.measureText(rest).width > maxWidth) {
          let trimmed = rest;
          while (trimmed.length > 0 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
            trimmed = trimmed.slice(0, -1).trimEnd();
          }
          lines.push(`${trimmed}…`);
        } else {
          lines.push(rest);
        }
        return lines;
      }
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawRubElHizb(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  strokeStyle: string,
  lineWidth: number
) {
  const half = size / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  drawRoundedRect(ctx, -half, -half, size, size, size * 0.12);
  ctx.stroke();
  ctx.rotate(Math.PI / 4);
  drawRoundedRect(ctx, -half, -half, size, size, size * 0.12);
  ctx.stroke();
  ctx.restore();
}

function drawCornerOrnament(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = 'rgba(230, 198, 117, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(0, 8);
  ctx.quadraticCurveTo(0, 0, 8, 0);
  ctx.lineTo(34, 0);
  ctx.stroke();
  ctx.fillStyle = '#E6C675';
  ctx.beginPath();
  ctx.arc(10, 10, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function ShareCardButton({
  arabic,
  translation,
  reference,
  label = 'Share image card',
}: ShareCardButtonProps) {
  const [done, setDone] = useState(false);

  const generate = async () => {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
        // Proceed with loaded fallback fonts
      }
    }

    const w = 1080;
    const h = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Deep layered emerald gradient background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#04130D');
    grad.addColorStop(0.5, '#0F3324');
    grad.addColorStop(1, '#071B13');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. Soft luminous radial glow
    const glow = ctx.createRadialGradient(w / 2, h * 0.44, 40, w / 2, h * 0.44, 560);
    glow.addColorStop(0, 'rgba(230, 198, 117, 0.16)');
    glow.addColorStop(0.45, 'rgba(42, 128, 86, 0.14)');
    glow.addColorStop(1, 'rgba(7, 27, 19, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // 3. Subtle repeating Rub el Hizb lattice watermark
    for (let gx = 90; gx < w; gx += 180) {
      for (let gy = 90; gy < h; gy += 180) {
        drawRubElHizb(ctx, gx, gy, 72, 'rgba(230, 198, 117, 0.045)', 1);
      }
    }

    // 4. Outer & inner antique-gold frames with corner ornaments
    ctx.strokeStyle = 'rgba(230, 198, 117, 0.46)';
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, 46, 46, w - 92, h - 92, 28);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(230, 198, 117, 0.18)';
    ctx.lineWidth = 1.25;
    drawRoundedRect(ctx, 64, 64, w - 128, h - 128, 20);
    ctx.stroke();

    drawCornerOrnament(ctx, 78, 78, 1, 1);
    drawCornerOrnament(ctx, w - 78, 78, -1, 1);
    drawCornerOrnament(ctx, 78, h - 78, 1, -1);
    drawCornerOrnament(ctx, w - 78, h - 78, -1, -1);

    // 5. Wird Emblem Medallion at top center
    drawRubElHizb(ctx, w / 2, 146, 56, '#E6C675', 2.2);
    ctx.beginPath();
    ctx.arc(w / 2, 146, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#0D281D';
    ctx.fill();
    ctx.strokeStyle = '#F7F5EF';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, 146, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#E6C675';
    ctx.fill();

    ctx.fillStyle = '#F2DDA2';
    ctx.font = '700 26px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WIRD', w / 2, 214);

    // 6. Measure & dynamically scale Arabic + Translation to stay gracefully centered
    const hasArabic = Boolean(arabic && arabic.trim().length > 0);
    const maxTextW = w - 210;

    let arFontSize = 48;
    if (arabic && arabic.length > 180) arFontSize = 36;
    else if (arabic && arabic.length > 110) arFontSize = 42;

    let trFontSize = 33;
    if (translation.length > 260) trFontSize = 26;
    else if (translation.length > 170) trFontSize = 29;

    ctx.font = `400 ${arFontSize}px Amiri, "Traditional Arabic", serif`;
    ctx.direction = 'rtl';
    const arLines = hasArabic ? wrapLines(ctx, arabic!.trim(), maxTextW, 5) : [];
    const arLineH = arFontSize * 1.62;

    ctx.font = `400 ${trFontSize}px Inter, "Noto Sans Bengali", system-ui, sans-serif`;
    ctx.direction = 'ltr';
    const trLines = wrapLines(ctx, translation.trim(), maxTextW, 7);
    const trLineH = trFontSize * 1.56;

    const arBlockH = arLines.length * arLineH;
    const dividerH = hasArabic ? 64 : 24;
    const trBlockH = trLines.length * trLineH;
    const totalContentH = arBlockH + dividerH + trBlockH;

    // Center vertically between header (250) and footer (865)
    let y = Math.max(295, 255 + (610 - totalContentH) / 2);

    if (arLines.length > 0) {
      ctx.fillStyle = '#F7F5EF';
      ctx.font = `400 ${arFontSize}px Amiri, "Traditional Arabic", serif`;
      ctx.textAlign = 'center';
      ctx.direction = 'rtl';
      for (const line of arLines) {
        ctx.fillText(line, w / 2, y);
        y += arLineH;
      }

      // Elegant diamond divider
      ctx.direction = 'ltr';
      const divY = y - arLineH * 0.25 + 16;
      const lineGrad = ctx.createLinearGradient(w / 2 - 180, divY, w / 2 + 180, divY);
      lineGrad.addColorStop(0, 'rgba(230, 198, 117, 0)');
      lineGrad.addColorStop(0.5, 'rgba(230, 198, 117, 0.55)');
      lineGrad.addColorStop(1, 'rgba(230, 198, 117, 0)');
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 180, divY);
      ctx.lineTo(w / 2 + 180, divY);
      ctx.stroke();

      ctx.fillStyle = '#E6C675';
      ctx.font = '400 20px serif';
      ctx.fillText('✦', w / 2, divY + 7);
      y += dividerH - 8;
    }

    // Translation
    ctx.direction = 'ltr';
    ctx.fillStyle = '#E5EFE7';
    ctx.font = `400 ${trFontSize}px Inter, "Noto Sans Bengali", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    for (const line of trLines) {
      ctx.fillText(line, w / 2, y);
      y += trLineH;
    }

    // 7. Reference pill badge at bottom
    ctx.font = '600 24px Inter, system-ui, sans-serif';
    const refTextW = ctx.measureText(reference).width;
    const pillW = Math.min(w - 180, refTextW + 64);
    const pillH = 54;
    const pillX = (w - pillW) / 2;
    const pillY = h - 182;

    ctx.fillStyle = 'rgba(230, 198, 117, 0.14)';
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 27);
    ctx.fill();
    ctx.strokeStyle = 'rgba(230, 198, 117, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#F2DDA2';
    ctx.fillText(reference, w / 2, pillY + 35);

    // Subtle footer attribution
    ctx.fillStyle = 'rgba(214, 232, 213, 0.58)';
    ctx.font = '400 19px Inter, system-ui, sans-serif';
    ctx.fillText('Your daily companion in faith · wird', w / 2, h - 98);

    const fileName = `wird-${reference.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;

    // Use native Web Share API with PNG file when available (mobile), else download
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (blob && navigator.canShare) {
      const file = new File([blob], fileName, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: reference });
          setDone(true);
          window.setTimeout(() => setDone(false), 2000);
          return;
        } catch {
          // User canceled share or unsupported; fall through to download
        }
      }
    }

    const url = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    if (blob) URL.revokeObjectURL(url);

    setDone(true);
    window.setTimeout(() => setDone(false), 2000);
  };

  return (
    <button
      type="button"
      className="btn btn-ghost"
      style={{ minHeight: '2.1rem', padding: '0 0.5rem' }}
      onClick={() => void generate()}
      aria-label={label}
      title={label}
    >
      {done ? <Check size={16} color="var(--accent-primary)" /> : <ImageDown size={16} />}
    </button>
  );
}
