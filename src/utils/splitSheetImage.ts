import type { SplitSheetData } from '../types';
import type { TranslationBundle } from '../i18n/translations';

const TDG_LOGO_SRC = '/assets/tdg-crest.png';

interface RenderSplitSheetImageParams {
  data: SplitSheetData;
  labels: TranslationBundle['splitSheet'];
  totalPublishing: number;
  totalMaster: number;
  isPublishingValid: boolean;
  isMasterValid: boolean;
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
    if (!trimmed) {
      lines.push('');
      continue;
    }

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

      // Character-level fallback for Thai/Chinese or very long unbroken tokens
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

export async function renderSplitSheetPng({
  data,
  labels,
  totalPublishing,
  totalMaster,
  isPublishingValid,
  isMasterValid,
}: RenderSplitSheetImageParams): Promise<{ dataUrl: string; fileName: string }> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => undefined);
  }

  const logoImg = await loadImage(TDG_LOGO_SRC);

  const width = 1200;
  const padX = 96;
  const contentWidth = width - padX * 2;

  // Measurement context for accurate dynamic height calculation
  const measureCanvas = document.createElement('canvas');
  measureCanvas.width = width;
  measureCanvas.height = 100;
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) {
    throw new Error('Canvas 2D context unavailable');
  }

  let noteLines: string[] = [];
  try {
    mCtx.font = '400 22px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
    noteLines = data.notes.trim()
      ? wrapTextLines(mCtx, data.notes.trim(), contentWidth)
      : [];
  } finally {
    measureCanvas.width = 0;
    measureCanvas.height = 0;
  }

  const collabRowsHeight = data.collaborators.reduce((sum, c) => {
    let rowH = 92;
    if (c.contact.trim()) rowH += 28;
    return sum + rowH;
  }, 0);

  const signList = data.collaborators.slice(0, 6);
  const signRows = Math.ceil(signList.length / 2);
  const notesHeight = noteLines.length > 0 ? 54 + noteLines.length * 32 + 34 : 0;
  const signaturesHeight = signRows * 112 + 36;

  const estimatedHeight =
    90 + // top padding
    116 + // centered logo crest + spacing
    170 + // header block
    56 + // table header
    collabRowsHeight +
    70 + // total row
    notesHeight +
    signaturesHeight +
    96; // bottom margin & quiet brand mark

  const height = Math.max(1560, estimatedHeight);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // 1. Crisp White Paper Surface
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Subtle top gold accent line
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(0, 0, width, 6);

  // Inner document hairline frame
  ctx.strokeStyle = '#E4E4E7';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // 2. Diagonal Background Watermark ("The Deal Guardian")
  ctx.save();
  ctx.translate(width / 2, height * 0.42);
  ctx.rotate((-28 * Math.PI) / 180);
  ctx.font = '700 84px "Outfit", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = 'rgba(9, 9, 11, 0.048)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Deal Guardian', 0, -180);
  ctx.fillText('The Deal Guardian', 0, 180);
  ctx.restore();

  // 3. Centered Top-of-Paper TDG Crest Logo
  let y = 84;
  const crestSize = 104;
  const crestX = (width - crestSize) / 2;
  drawRoundedRect(ctx, crestX, y, crestSize, crestSize, 18);
  ctx.fillStyle = '#050505';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#D4AF37';
  ctx.stroke();

  if (logoImg) {
    const imgPad = 12;
    ctx.drawImage(
      logoImg,
      crestX + imgPad,
      y + imgPad,
      crestSize - imgPad * 2,
      crestSize - imgPad * 2
    );
  } else {
    ctx.font = '800 32px "Outfit", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('TD', width / 2 - 14, y + crestSize / 2);
    ctx.fillStyle = '#D4AF37';
    ctx.fillText('G', width / 2 + 20, y + crestSize / 2);
  }

  y += crestSize + 40;

  // 4. Agreement Header & Song Metadata
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#B38B1D';
  ctx.fillText(labels.docAgreementHeader, padX, y, contentWidth);
  y += 46;

  const songTitleText = data.songTitle.trim() || labels.docFallbackSongTitle;
  ctx.font = '700 38px "Outfit", "Noto Sans Thai", "Noto Sans SC", sans-serif';
  ctx.fillStyle = '#09090B';
  ctx.fillText(songTitleText, padX, y);
  y += 38;

  const metaParts = [
    `${labels.docArtistPrefix} ${data.artistProject.trim() || '-'}`,
    `${labels.docDatePrefix} ${data.agreementDate || '-'}`,
  ];
  if (data.isrc.trim()) {
    metaParts.push(`ISRC: ${data.isrc.trim()}`);
  }
  ctx.font = '400 21px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
  ctx.fillStyle = '#52525B';
  ctx.fillText(metaParts.join('  ·  '), padX, y);
  y += 28;

  // Header bottom rule
  ctx.strokeStyle = '#D4D4D8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(width - padX, y);
  ctx.stroke();
  y += 44;

  // 5. Collaborators & Splits Table
  const colPubRightX = width - padX - 180;
  const colMasterRightX = width - padX;

  ctx.font = '600 20px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
  ctx.fillStyle = '#71717A';
  ctx.textAlign = 'left';
  ctx.fillText(labels.docTableCollab, padX, y);
  ctx.textAlign = 'right';
  ctx.fillText(labels.docTablePub, colPubRightX, y);
  ctx.fillText(labels.docTableMaster, colMasterRightX, y);
  y += 18;

  ctx.strokeStyle = '#D4D4D8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(width - padX, y);
  ctx.stroke();

  data.collaborators.forEach((c, idx) => {
    const rowTop = y + 36;
    const collabName = c.name.trim() || `${labels.docCollabFallbackPrefix}${idx + 1}`;

    ctx.textAlign = 'left';
    ctx.font = '600 24px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#09090B';
    ctx.fillText(collabName, padX, rowTop);

    ctx.font = '400 19px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#52525B';
    ctx.fillText(c.role, padX, rowTop + 30);

    let rowHeight = 92;
    if (c.contact.trim()) {
      ctx.font = '400 18px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#71717A';
      ctx.fillText(c.contact.trim(), padX, rowTop + 58);
      rowHeight += 28;
    }

    ctx.textAlign = 'right';
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillStyle = '#09090B';
    ctx.fillText(`${c.publishingShare}%`, colPubRightX, rowTop + 10);
    ctx.fillText(`${c.masterShare}%`, colMasterRightX, rowTop + 10);

    y += rowHeight;

    ctx.strokeStyle = idx === data.collaborators.length - 1 ? '#A1A1AA' : '#E4E4E7';
    ctx.lineWidth = idx === data.collaborators.length - 1 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(width - padX, y);
    ctx.stroke();
  });

  // Total Row
  y += 42;
  ctx.textAlign = 'left';
  ctx.font = '700 22px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
  ctx.fillStyle = '#18181B';
  ctx.fillText(labels.docTotalLabel, padX, y);

  ctx.textAlign = 'right';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillStyle = isPublishingValid ? '#059669' : '#DC2626';
  ctx.fillText(`${totalPublishing.toFixed(1)}%`, colPubRightX, y);
  ctx.fillStyle = isMasterValid ? '#059669' : '#DC2626';
  ctx.fillText(`${totalMaster.toFixed(1)}%`, colMasterRightX, y);

  y += 42;

  // 6. Notes Section
  if (noteLines.length > 0) {
    ctx.strokeStyle = '#E4E4E7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(width - padX, y);
    ctx.stroke();
    y += 38;

    ctx.textAlign = 'left';
    ctx.font = '600 20px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#27272A';
    ctx.fillText(labels.docNotesHeader, padX, y);
    y += 32;

    ctx.font = '400 20px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#52525B';
    for (const line of noteLines) {
      if (line) {
        ctx.fillText(line, padX, y);
      }
      y += 30;
    }
    y += 20;
  }

  // 7. Signature Lines Grid (2 columns)
  ctx.strokeStyle = '#E4E4E7';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(width - padX, y);
  ctx.stroke();
  y += 66;

  const colGap = 48;
  const sigWidth = (contentWidth - colGap) / 2;

  signList.forEach((c, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = padX + col * (sigWidth + colGap);
    const sy = y + row * 108;

    ctx.strokeStyle = '#A1A1AA';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + sigWidth, sy);
    ctx.stroke();

    const signerName = c.name.trim() || `${labels.docSignFallbackPrefix}${idx + 1}`;
    ctx.textAlign = 'left';
    ctx.font = '400 19px "Plus Jakarta Sans", "Noto Sans Thai", "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#52525B';
    ctx.fillText(`${labels.docSignPrefix} ${signerName}`, sx, sy + 28);
  });

  // Footer quiet attribution
  ctx.textAlign = 'center';
  ctx.font = '500 16px "JetBrains Mono", monospace';
  ctx.fillStyle = '#A1A1AA';
  ctx.fillText('The Deal Guardian · Music Split Sheet Record', width / 2, height - 56);

  const rawTitle = (data.songTitle.trim() || 'split-sheet')
    .toLowerCase()
    .replace(/[^a-z0-9\u0E00-\u0E7F\u4E00-\u9FFF-]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const datePart = data.agreementDate || new Date().toISOString().split('T')[0];
  const fileName = `TDG-Split-Sheet-${rawTitle || 'track'}-${datePart}.png`;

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
