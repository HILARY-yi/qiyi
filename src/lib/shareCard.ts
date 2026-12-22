import type { DiaryEntry } from '../types';

export interface ShareCardTheme {
  name: string;
  bg: string;
  paper: string;
  accent: string;
  muted: string;
  border: string;
}

export const SHARE_CARD_THEMES: ShareCardTheme[] = [
  {
    name: '暖绿手记',
    bg: '#233B2D',
    paper: '#F5EDDF',
    accent: '#233027',
    muted: '#5D7060',
    border: '#E2B56D',
  },
  {
    name: '雾蓝花舟',
    bg: '#2E4659',
    paper: '#F1F7FA',
    accent: '#233544',
    muted: '#5D7C8F',
    border: '#A9D8E8',
  },
  {
    name: '淡粉星河',
    bg: '#5C434E',
    paper: '#FAF1F4',
    accent: '#3B2830',
    muted: '#8D6976',
    border: '#E8B8C8',
  },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapTextLines(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const lines: string[] = [];
  let cursor = 0;
  while (cursor < text.length && lines.length < maxLines) {
    let end = Math.min(text.length, cursor + maxCharsPerLine);
    if (end < text.length) {
      const slice = text.slice(cursor, end);
      const punctIdx = Math.max(slice.lastIndexOf('，'), slice.lastIndexOf('。'), slice.lastIndexOf('、'));
      if (punctIdx >= Math.floor(maxCharsPerLine * 0.6)) {
        end = cursor + punctIdx + 1;
      }
    }
    let line = text.slice(cursor, end).trim();
    if (lines.length === maxLines - 1 && end < text.length) {
      line = line.replace(/[，、。]?$/, '…');
    }
    lines.push(line);
    cursor = end;
  }
  return lines;
}

/**
 * Generates a reproducible 1080x1350 local SVG memory card.
 * Safety rule: Strictly blocks high-risk entries; default card excludes riskLevel and deep analysis.
 */
export function generateShareCardSvg(entry: DiaryEntry, themeIndex: number): string | null {
  if (entry.riskLevel === 'high') {
    return null;
  }

  const theme = SHARE_CARD_THEMES[Math.abs(themeIndex) % SHARE_CARD_THEMES.length];
  const topEmotion = entry.emotions[0]?.label || '平静';
  const keywords = entry.keywords.slice(0, 3).join('  ·  ');
  const lines = wrapTextLines(entry.content, 20, 8);

  const textElements = lines
    .map(
      (line, idx) =>
        `<text x="140" y="${540 + idx * 66}" font-family="'Noto Serif SC', Georgia, serif" font-size="36" fill="${theme.accent}" opacity="0.92">${escapeXml(line)}</text>`,
    )
    .join('\n  ');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <rect width="1080" height="1350" fill="${theme.bg}" />
  <rect x="64" y="64" width="952" height="1222" rx="34" fill="${theme.paper}" />
  <rect x="92" y="92" width="896" height="1166" rx="22" fill="none" stroke="${theme.border}" stroke-width="2" stroke-dasharray="9 7" opacity="0.72" />
  <circle cx="888" cy="212" r="76" fill="${theme.border}" opacity="0.22" />
  <circle cx="840" cy="264" r="32" fill="${theme.border}" opacity="0.18" />
  <text x="140" y="182" font-family="'Cormorant Garamond', Georgia, serif" font-size="26" letter-spacing="6" fill="${theme.muted}">A PLACE FOR MEMORIES</text>
  <text x="140" y="266" font-family="'Noto Sans SC', sans-serif" font-size="30" fill="${theme.muted}">${escapeXml(entry.dateKey)}  ·  ${escapeXml(topEmotion)}</text>
  <text x="140" y="382" font-family="'Noto Serif SC', Georgia, serif" font-size="60" font-weight="700" fill="${theme.accent}">${escapeXml(entry.title)}</text>
  <line x1="140" y1="432" x2="340" y2="432" stroke="${theme.border}" stroke-width="4" stroke-linecap="round" />
  ${textElements}
  <line x1="140" y1="1095" x2="940" y2="1095" stroke="${theme.muted}" stroke-width="1.2" opacity="0.25" />
  <text x="140" y="1148" font-family="'Noto Sans SC', sans-serif" font-size="26" fill="${theme.muted}">${escapeXml(keywords)}</text>
  <text x="140" y="1212" font-family="'Noto Serif SC', Georgia, serif" font-size="28" fill="${theme.accent}">栖忆 · 把今天，轻轻放进花园里。</text>
</svg>`;
}

export function downloadShareCard(entry: DiaryEntry, themeIndex: number): boolean {
  const svg = generateShareCardSvg(entry, themeIndex);
  if (!svg) return false;

  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `栖忆-${entry.dateKey}.svg`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return true;
}
