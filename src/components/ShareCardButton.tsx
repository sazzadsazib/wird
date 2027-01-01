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

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) {
    const suffix = lines.length >= maxLines - 1 && text.length > current.length + 15 ? '…' : '';
    lines.push(current + suffix);
  }
  return lines;
}

export function ShareCardButton({
  arabic,
  translation,
  reference,
  label = 'Share image card',
}: ShareCardButtonProps) {
  const [done, setDone] = useState(false);

  const generate = async () => {
    const w = 1080;
    const h = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Deep emerald gradient background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#071911');
    grad.addColorStop(0.55, '#123828');
    grad.addColorStop(1, '#092217');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Soft gold ambient glow
    const glow = ctx.createRadialGradient(w / 2, h * 0.42, 60, w / 2, h * 0.42, 520);
    glow.addColorStop(0, 'rgba(230, 198, 117, 0.14)');
    glow.addColorStop(1, 'rgba(230, 198, 117, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Double antique-gold border frame
    ctx.strokeStyle = 'rgba(230, 198, 117, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, w - 96, h - 96);
    ctx.strokeStyle = 'rgba(230, 198, 117, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, w - 128, h - 128);

    // Brand mark top
    ctx.fillStyle = '#E6C675';
    ctx.font = '700 32px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WIRD', w / 2, 138);

    // Decorative divider
    ctx.fillStyle = 'rgba(230, 198, 117, 0.5)';
    ctx.font = '400 22px serif';
    ctx.fillText('✦', w / 2, 178);

    let y = 260;

    // Arabic text (optional)
    if (arabic) {
      ctx.fillStyle = '#F7F5EF';
      ctx.font = '400 44px Amiri, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.direction = 'rtl';
      const arLines = wrapLines(ctx, arabic, w - 200, 4);
      for (const line of arLines) {
        ctx.fillText(line, w / 2, y);
        y += 68;
      }
      y += 28;
    }

    // Divider line
    ctx.direction = 'ltr';
    ctx.strokeStyle = 'rgba(230, 198, 117, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 120, y);
    ctx.lineTo(w / 2 + 120, y);
    ctx.stroke();
    y += 68;

    // Translation text
    ctx.fillStyle = '#E6EFE7';
    ctx.font = '400 32px Inter, "Noto Sans Bengali", system-ui, sans-serif';
    ctx.textAlign = 'center';
    const trLines = wrapLines(ctx, translation, w - 200, 7);
    for (const line of trLines) {
      ctx.fillText(line, w / 2, y);
      y += 50;
    }

    // Reference badge at bottom
    ctx.fillStyle = '#E6C675';
    ctx.font = '600 26px Inter, system-ui, sans-serif';
    ctx.fillText(reference, w / 2, h - 148);

    ctx.fillStyle = 'rgba(214, 232, 213, 0.55)';
    ctx.font = '400 20px Inter, system-ui, sans-serif';
    ctx.fillText('Your daily companion in faith · wird', w / 2, h - 102);

    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `wird-${reference.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    a.click();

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
