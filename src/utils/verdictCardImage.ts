import type { TranslationBundle } from '../i18n/translations';

const TDG_LOGO_SRC = '/assets/tdg-crest.png';

export type VerdictCardRatio = 'portrait' | 'square';

interface RenderVerdictCardParams {
  fairnessScore: number;
  redFlagsCount: number;
  yellowFlagsCount: number;
  ratio: VerdictCardRatio;
  reportLabels: TranslationBundle['report'];
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;

    let currentLine = '';
    const tokens = trimmed.split(/(\s+)/);

    for (const token of tokens) {
      if (!token) continue;
      const testLine = currentLine + token;
      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
        continue;
      }

      if (currentLine.trim()) {
        lines.push(currentLine.trimEnd());
        currentLine = '';
      }

      if (ctx.measureText(token).width > maxWidth) {
        const chars = Array.from(token);
        let chunk = '';
        for (const ch of chars) {
          if (ctx.measureText(chunk + ch).width <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        currentLine = chunk;
      } else {
        currentLine = token.trimStart();
      }
    }

    if (currentLine.trim()) {
      lines.push(currentLine.trimEnd());
    }
  }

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
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderVerdictCardPng({
  fairnessScore,
  redFlagsCount,
  yellowFlagsCount,
  ratio,
  reportLabels,
}: RenderVerdictCardParams): Promise<{ dataUrl: string; fileName: string }> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => undefined);
  }

  const logoImg = await loadImage(TDG_LOGO_SRC);
  const vc = reportLabels.verdictCard;

  const width = 1080;
  const height = ratio === 'portrait' ? 1350 : 1080;
  const isPortrait = ratio === 'portrait';

  const safeScore = Math.max(0, Math.min(10, Number.isFinite(fairnessScore) ? fairnessScore : 0));
  const safeRedCount = Math.max(0, Math.floor(Number.isFinite(redFlagsCount) ? redFlagsCount : 0));
  const safeYellowCount = Math.max(
    0,
    Math.floor(Number.isFinite(yellowFlagsCount) ? yellowFlagsCount : 0)
  );

  // Semantic tier solely from numeric Fairness Score (zero private contract data)
  let statusColor = '#34D399';
  let statusTitle = reportLabels.statusLowRisk;
  let statusDesc = vc.statusDescLow;

  if (safeScore <= 4.5) {
    statusColor = '#F87171';
    statusTitle = reportLabels.statusHighRisk;
    statusDesc = vc.statusDescHigh;
  } else if (safeScore < 7.5) {
    statusColor = '#D4AF37';
    statusTitle = reportLabels.statusMediumRisk;
    statusDesc = vc.statusDescMedium;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // 1. Deep Obsidian Studio Backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#0D0D11');
  bgGrad.addColorStop(0.5, '#070709');
  bgGrad.addColorStop(1, '#0B0B0E');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural radial highlight behind gauge center
  const gaugeY = isPortrait ? 470 : 386;
  const radial = ctx.createRadialGradient(width / 2, gaugeY, 20, width / 2, gaugeY, 340);
  radial.addColorStop(0, 'rgba(212, 175, 55, 0.08)');
  radial.addColorStop(1, 'rgba(212, 175, 55, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, width, height);

  // Top & Bottom Gold Hairline Bars
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(0, 0, width, 6);
  ctx.fillRect(0, height - 4, width, 4);

  // Outer Safe Margin Frame
  const frameInset = isPortrait ? 52 : 44;
  ctx.strokeStyle = '#27272A';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(
    frameInset,
    frameInset,
    width - frameInset * 2,
    height - frameInset * 2
  );

  // Crisp Gold Corner Marks
  const cornerLen = 28;
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2.5;
  const x1 = frameInset;
  const y1 = frameInset;
  const x2 = width - frameInset;
  const y2 = height - frameInset;

  const corners: Array<[number, number, number, number, number, number]> = [
    [x1, y1 + cornerLen, x1, y1, x1 + cornerLen, y1],
    [x2 - cornerLen, y1, x2, y1, x2, y1 + cornerLen],
    [x1, y2 - cornerLen, x1, y2, x1 + cornerLen, y2],
    [x2 - cornerLen, y2, x2, y2, x2, y2 - cornerLen],
  ];
  for (const [ax, ay, bx, by, cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.lineTo(cx, cy);
    ctx.stroke();
  }

  const padX = isPortrait ? 104 : 96;
  const contentWidth = width - padX * 2;

  // 2. Top Header Row (Brand Crest + Title)
  const headerY = isPortrait ? 106 : 90;
  const crestSize = isPortrait ? 68 : 60;

  drawRoundedRect(ctx, padX, headerY, crestSize, crestSize, 12);
  ctx.fillStyle = '#050507';
  ctx.fill();
  ctx.lineWidth = 1.75;
  ctx.strokeStyle = '#D4AF37';
  ctx.stroke();

  if (logoImg) {
    const imgPad = 8;
    ctx.drawImage(
      logoImg,
      padX + imgPad,
      headerY + imgPad,
      crestSize - imgPad * 2,
      crestSize - imgPad * 2
    );
  } else {
    ctx.font = '800 22px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('TD', padX + crestSize / 2 - 9, headerY + crestSize / 2);
    ctx.fillStyle = '#D4AF37';
    ctx.fillText('G', padX + crestSize / 2 + 13, headerY + crestSize / 2);
  }

  const brandX = padX + crestSize + 20;
  const brandMaxWidth = Math.max(200, width - padX - brandX - 150);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 ${isPortrait ? 28 : 26}px "Outfit", "Noto Sans Thai", "Noto Sans SC", sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('The Deal Guardian', brandX, headerY + (isPortrait ? 31 : 27), brandMaxWidth);

  ctx.font = `600 ${isPortrait ? 15 : 14}px "JetBrains Mono", "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif`;
  ctx.fillStyle = '#D4AF37';
  ctx.fillText(vc.cardEyebrow, brandX, headerY + (isPortrait ? 57 : 51), brandMaxWidth);

  // Right quiet audit label
  const todayStr = new Date().toISOString().split('T')[0];
  ctx.textAlign = 'right';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillStyle = '#71717A';
  ctx.fillText(todayStr, width - padX, headerY + (isPortrait ? 40 : 36), 140);

  // Header Divider Rule
  const headerBottomY = headerY + crestSize + (isPortrait ? 32 : 24);
  ctx.strokeStyle = '#27272A';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, headerBottomY);
  ctx.lineTo(width - padX, headerBottomY);
  ctx.stroke();

  // 3. Centerpiece Watch-Dial Fairness Gauge
  const radius = isPortrait ? 168 : 136;
  const startAngle = Math.PI * 0.78;
  const totalSweep = Math.PI * 1.44;
  const scoreRatio = Math.max(0, Math.min(1, safeScore / 10));
  const endAngle = startAngle + totalSweep * scoreRatio;

  // Outer subtle hairline halo
  ctx.strokeStyle = '#1E1E24';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(width / 2, gaugeY, radius + 24, 0, Math.PI * 2);
  ctx.stroke();

  // Dial ticks (0..10)
  for (let i = 0; i <= 20; i++) {
    const tickAngle = startAngle + (totalSweep * i) / 20;
    const isMajor = i % 2 === 0;
    const rInner = radius - (isMajor ? 22 : 16);
    const rOuter = radius - 10;
    ctx.strokeStyle = isMajor ? 'rgba(212, 175, 55, 0.5)' : 'rgba(113, 113, 122, 0.35)';
    ctx.lineWidth = isMajor ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(
      width / 2 + Math.cos(tickAngle) * rInner,
      gaugeY + Math.sin(tickAngle) * rInner
    );
    ctx.lineTo(
      width / 2 + Math.cos(tickAngle) * rOuter,
      gaugeY + Math.sin(tickAngle) * rOuter
    );
    ctx.stroke();
  }

  // Track Arc
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1C1C22';
  ctx.lineWidth = isPortrait ? 18 : 16;
  ctx.beginPath();
  ctx.arc(width / 2, gaugeY, radius, startAngle, startAngle + totalSweep);
  ctx.stroke();

  // Active Score Arc
  if (scoreRatio > 0) {
    ctx.strokeStyle = statusColor;
    ctx.lineWidth = isPortrait ? 18 : 16;
    ctx.beginPath();
    ctx.arc(width / 2, gaugeY, radius, startAngle, endAngle);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';

  // Numeric Score inside Gauge
  const innerGaugeMaxWidth = radius * 1.45;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `600 ${isPortrait ? 16 : 14}px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif`;
  ctx.fillStyle = '#A1A1AA';
  ctx.fillText(vc.cardScoreLabel, width / 2, gaugeY - (isPortrait ? 64 : 50), innerGaugeMaxWidth);

  ctx.font = `700 ${isPortrait ? 104 : 86}px "Outfit", "JetBrains Mono", sans-serif`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(safeScore.toFixed(1), width / 2, gaugeY + (isPortrait ? 26 : 20), innerGaugeMaxWidth);

  ctx.font = `600 ${isPortrait ? 24 : 20}px "JetBrains Mono", monospace`;
  ctx.fillStyle = '#D4AF37';
  ctx.fillText('/ 10.0', width / 2, gaugeY + (isPortrait ? 66 : 54), innerGaugeMaxWidth);

  // 4. Verdict Status Title & Concise Guidance (wrapped safely, zero private data)
  const verdictTopY = gaugeY + radius + (isPortrait ? 44 : 30);

  // Subtle gold hairline accent centered above verdict
  ctx.fillStyle = statusColor;
  ctx.fillRect(width / 2 - 36, verdictTopY - 18, 72, 3);

  ctx.font = `700 ${isPortrait ? 34 : 29}px "Outfit", "Noto Sans Thai", "Noto Sans SC", sans-serif`;
  ctx.fillStyle = statusColor;
  const verdictTitleLines = wrapTextLines(ctx, statusTitle, contentWidth).slice(0, 2);
  let textCursorY = verdictTopY + (isPortrait ? 20 : 14);
  for (const line of verdictTitleLines) {
    ctx.fillText(line, width / 2, textCursorY);
    textCursorY += isPortrait ? 42 : 36;
  }

  ctx.font = `400 ${isPortrait ? 21 : 18}px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif`;
  ctx.fillStyle = '#D4D4D8';
  const descLines = wrapTextLines(ctx, statusDesc, contentWidth - 20).slice(0, 2);
  textCursorY += 4;
  for (const line of descLines) {
    ctx.fillText(line, width / 2, textCursorY);
    textCursorY += isPortrait ? 30 : 26;
  }

  // 5. Two-Column Flag Counters Box (Red Flags & Yellow Flags)
  const boxHeight = isPortrait ? 176 : 144;
  const boxTopY = isPortrait
    ? Math.max(textCursorY + 34, 880)
    : Math.max(textCursorY + 22, 692);
  const halfW = contentWidth / 2;

  ctx.fillStyle = '#101014';
  drawRoundedRect(ctx, padX, boxTopY, contentWidth, boxHeight, 12);
  ctx.fill();
  ctx.strokeStyle = '#27272A';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Vertical Center Hairline
  ctx.strokeStyle = '#27272A';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX + halfW, boxTopY + 24);
  ctx.lineTo(padX + halfW, boxTopY + boxHeight - 24);
  ctx.stroke();

  // Left: Red Flags
  const leftCenterX = padX + halfW / 2;
  const rightCenterX = padX + halfW + halfW / 2;

  // Thin top accent bars inside each cell
  ctx.fillStyle = '#F87171';
  ctx.fillRect(leftCenterX - 24, boxTopY + 28, 48, 3);
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(rightCenterX - 24, boxTopY + 28, 48, 3);

  const cellMaxWidth = Math.max(180, halfW - 44);
  ctx.textAlign = 'center';
  ctx.font = `600 ${isPortrait ? 18 : 16}px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif`;
  ctx.fillStyle = '#A1A1AA';
  ctx.fillText(vc.cardRedFlags, leftCenterX, boxTopY + (isPortrait ? 64 : 54), cellMaxWidth);
  ctx.fillText(vc.cardYellowFlags, rightCenterX, boxTopY + (isPortrait ? 64 : 54), cellMaxWidth);

  ctx.font = `700 ${isPortrait ? 64 : 52}px "JetBrains Mono", "Outfit", monospace`;
  ctx.fillStyle = safeRedCount > 0 ? '#F87171' : '#FFFFFF';
  ctx.fillText(String(safeRedCount), leftCenterX, boxTopY + (isPortrait ? 138 : 114), cellMaxWidth);

  ctx.fillStyle = safeYellowCount > 0 ? '#D4AF37' : '#FFFFFF';
  ctx.fillText(String(safeYellowCount), rightCenterX, boxTopY + (isPortrait ? 138 : 114), cellMaxWidth);

  // 6. Quiet Legal Footnote & Brand URL
  const footerDividerY = height - (isPortrait ? 186 : 152);
  ctx.strokeStyle = '#27272A';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, footerDividerY);
  ctx.lineTo(width - padX, footerDividerY);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = `400 ${isPortrait ? 17 : 15}px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif`;
  ctx.fillStyle = '#71717A';
  const disclaimerLines = wrapTextLines(ctx, vc.cardDisclaimer, contentWidth).slice(0, 2);
  let discY = footerDividerY + (isPortrait ? 36 : 30);
  for (const line of disclaimerLines) {
    ctx.fillText(line, width / 2, discY, contentWidth);
    discY += isPortrait ? 24 : 21;
  }

  ctx.font = `600 ${isPortrait ? 20 : 18}px "JetBrains Mono", monospace`;
  ctx.fillStyle = '#D4AF37';
  ctx.fillText(vc.cardUrl, width / 2, height - (isPortrait ? 82 : 68), contentWidth);

  const datePart = new Date().toISOString().split('T')[0];
  const fileName = `TDG-Verdict-Card-${safeScore.toFixed(1)}-${ratio}-${datePart}.png`;

  try {
    return {
      dataUrl: canvas.toDataURL('image/png'),
      fileName,
    };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
