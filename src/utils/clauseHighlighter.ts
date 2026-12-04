export interface HighlightClauseQuery {
  title: string;
  clauseReference: string;
  explanation: string;
}

export interface ContractTextSegment {
  text: string;
  highlight: 'primary' | 'secondary' | 'none';
}

export type HighlightMatchMode = 'exact' | 'clause' | 'keyword' | 'none';

export interface HighlightedContractResult {
  segments: ContractTextSegment[];
  matchedCount: number;
  matchMode: HighlightMatchMode;
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'into', 'your', 'will',
  'shall', 'may', 'not', 'are', 'any', 'all', 'has', 'have', 'been', 'such',
  'clause', 'section', 'article', 'agreement', 'contract', 'party', 'parties',
  'artist', 'company', 'label', 'rights', 'term', 'terms', 'upon', 'under',
  'สัญญา', 'ข้อ', 'การ', 'ที่', 'และ', 'ใน', 'ของ', 'ได้', 'ไม่', 'เป็น',
  'หรือ', 'ให้', 'แก่', 'ผู้', 'ศิลปิน', 'บริษัท', 'ค่าย', 'สิทธิ์', 'ตาม',
  '条款', '合同', '协议', '规定', '以及', '任何', '应当', '可以', '权利',
]);

interface MatchRange {
  start: number;
  end: number;
}

function mergeRanges(ranges: MatchRange[]): MatchRange[] {
  if (ranges.length === 0) return [];
  const sorted = [...ranges].sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: MatchRange[] = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const prev = merged[merged.length - 1];
    const cur = sorted[i];
    if (cur.start <= prev.end) {
      prev.end = Math.max(prev.end, cur.end);
    } else {
      merged.push({ ...cur });
    }
  }
  return merged;
}

function buildSegmentsFromRanges(
  text: string,
  ranges: MatchRange[],
  matchMode: HighlightMatchMode
): HighlightedContractResult {
  const merged = mergeRanges(ranges);
  if (merged.length === 0) {
    return {
      segments: [{ text, highlight: 'none' }],
      matchedCount: 0,
      matchMode: 'none',
    };
  }

  const segments: ContractTextSegment[] = [];
  let cursor = 0;

  merged.forEach((range, index) => {
    if (range.start > cursor) {
      segments.push({ text: text.slice(cursor, range.start), highlight: 'none' });
    }
    if (range.end > range.start) {
      segments.push({
        text: text.slice(range.start, range.end),
        highlight: index === 0 ? 'primary' : 'secondary',
      });
    }
    cursor = Math.max(cursor, range.end);
  });

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlight: 'none' });
  }

  return {
    segments,
    matchedCount: merged.length,
    matchMode,
  };
}

function findSubstringRanges(haystackLower: string, needleRaw: string, maxHits = 4): MatchRange[] {
  const needle = needleRaw.trim().toLowerCase();
  if (needle.length < 3) return [];
  const hits: MatchRange[] = [];
  let pos = 0;
  while (pos < haystackLower.length && hits.length < maxHits) {
    const idx = haystackLower.indexOf(needle, pos);
    if (idx === -1) break;
    hits.push({ start: idx, end: idx + needle.length });
    pos = idx + needle.length;
  }
  return hits;
}

function extractQuotedPhrases(input: string): string[] {
  const out: string[] = [];
  const quotePairs: Array<[string, string]> = [
    ['"', '"'],
    ['“', '”'],
    ['‘', '’'],
    ['「', '」'],
    ['『', '』'],
    ["'", "'"],
  ];

  for (const [open, close] of quotePairs) {
    let cursor = 0;
    while (cursor < input.length && out.length < 12) {
      const start = input.indexOf(open, cursor);
      if (start === -1) break;
      const end = input.indexOf(close, start + open.length);
      if (end === -1) break;
      const inner = input.slice(start + open.length, end).trim();
      if (inner.length >= 4 && inner.length <= 120) {
        out.push(inner);
      }
      cursor = end + close.length;
    }
  }
  return out;
}

function extractClauseNumbers(input: string): string[] {
  const candidates = new Set<string>();
  const matches = input.match(/\b\d+(?:\.\d+){0,2}\b/g) || [];
  for (const m of matches) {
    if (m.length >= 1 && m.length <= 10) {
      candidates.add(m);
    }
  }
  return Array.from(candidates);
}

function extractParentheticalPhrases(input: string): string[] {
  const out: string[] = [];
  let cursor = 0;
  while (cursor < input.length && out.length < 8) {
    const start = input.indexOf('(', cursor);
    if (start === -1) break;
    const end = input.indexOf(')', start + 1);
    if (end === -1) break;
    const inner = input.slice(start + 1, end).trim();
    if (inner.length >= 4 && inner.length <= 80) {
      out.push(inner);
    }
    cursor = end + 1;
  }
  return out;
}

function extractKeywords(input: string): string[] {
  const cleaned = input
    .toLowerCase()
    .replace(/["'“”‘’「」『』()[\]{}:;,.!?/\\|<>@#$%^&*+=~`]/g, ' ');
  const rawTokens = cleaned.split(/\s+/).filter(Boolean);
  const tokens: string[] = [];
  const seen = new Set<string>();

  for (const tok of rawTokens) {
    const isCjk = /[\u4e00-\u9fff]/.test(tok);
    const minLen = isCjk ? 2 : 3;
    if (tok.length < minLen) continue;
    if (/^\d+$/.test(tok)) continue;
    if (STOPWORDS.has(tok)) continue;
    if (!seen.has(tok)) {
      seen.add(tok);
      tokens.push(tok);
    }
  }

  return tokens.slice(0, 24);
}

function expandToLineRange(text: string, startIndex: number, endIndex: number): MatchRange {
  const prevNewline = text.lastIndexOf('\n', Math.max(0, startIndex - 1));
  const nextNewline = text.indexOf('\n', endIndex);
  const lineStart = prevNewline === -1 ? 0 : prevNewline + 1;
  const lineEnd = nextNewline === -1 ? text.length : nextNewline;
  // Trim trailing/leading whitespace on the line
  let trimmedStart = lineStart;
  while (trimmedStart < lineEnd && /\s/.test(text[trimmedStart])) trimmedStart++;
  let trimmedEnd = lineEnd;
  while (trimmedEnd > trimmedStart && /\s/.test(text[trimmedEnd - 1])) trimmedEnd--;
  if (trimmedEnd <= trimmedStart) {
    return { start: startIndex, end: endIndex };
  }
  return { start: trimmedStart, end: trimmedEnd };
}

export function findHighlightedContractSegments(
  contractText: string,
  clause: HighlightClauseQuery | null
): HighlightedContractResult {
  if (!contractText || !clause) {
    return {
      segments: contractText ? [{ text: contractText, highlight: 'none' }] : [],
      matchedCount: 0,
      matchMode: 'none',
    };
  }

  const textLower = contractText.toLowerCase();
  const ref = (clause.clauseReference || '').trim();
  const title = (clause.title || '').trim();
  const explanation = (clause.explanation || '').trim();

  // Tier 1: Exact / quoted / parenthetical phrases inside contract text
  const phraseCandidates: string[] = [];
  if (ref.length >= 4) {
    phraseCandidates.push(ref);
    const cleanedRef = ref
      .replace(/^(?:ข้อ(?:ที่)?|section|clause|article|part|第)\s*/i, '')
      .replace(/[：:]\s*$/, '')
      .trim();
    if (cleanedRef.length >= 4) {
      phraseCandidates.push(cleanedRef);
    }
    const splitParts = ref.split(/[-–—:|/]/).map((s) => s.trim());
    for (const part of splitParts) {
      if (part.length >= 4) phraseCandidates.push(part);
    }
  }

  phraseCandidates.push(...extractParentheticalPhrases(ref));
  phraseCandidates.push(...extractQuotedPhrases(ref));
  phraseCandidates.push(...extractQuotedPhrases(explanation));
  phraseCandidates.push(...extractQuotedPhrases(title));

  const exactRanges: MatchRange[] = [];
  for (const phrase of phraseCandidates) {
    const hits = findSubstringRanges(textLower, phrase, 3);
    if (hits.length > 0) {
      // Expand short hits like "4.2" or "Section 3" to their full line so user sees full context
      for (const hit of hits) {
        if (hit.end - hit.start < 18) {
          exactRanges.push(expandToLineRange(contractText, hit.start, hit.end));
        } else {
          exactRanges.push(hit);
        }
      }
      if (exactRanges.length >= 3) break;
    }
  }

  if (exactRanges.length > 0) {
    return buildSegmentsFromRanges(contractText, exactRanges, 'exact');
  }

  // Tier 2: Clause number matching across lines
  const numbers = extractClauseNumbers(ref);
  if (numbers.length > 0) {
    const lines = contractText.split('\n');
    const lineRanges: MatchRange[] = [];
    let offset = 0;

    for (const line of lines) {
      const trimmed = line.trim();
      const lineLen = line.length;
      if (trimmed.length > 0) {
        const lowerLine = trimmed.toLowerCase();
        const hitNum = numbers.find((num) => {
          return (
            lowerLine.startsWith(`${num}.`) ||
            lowerLine.startsWith(`${num})`) ||
            lowerLine.startsWith(`${num} `) ||
            lowerLine.includes(`ข้อ ${num}`) ||
            lowerLine.includes(`ข้อ${num}`) ||
            lowerLine.includes(`section ${num}`) ||
            lowerLine.includes(`clause ${num}`) ||
            lowerLine.includes(`article ${num}`) ||
            lowerLine.includes(`第${num}条`) ||
            lowerLine.includes(`第 ${num} 条`)
          );
        });
        if (hitNum) {
          lineRanges.push(expandToLineRange(contractText, offset, offset + lineLen));
          if (lineRanges.length >= 3) break;
        }
      }
      offset += lineLen + 1;
    }

    if (lineRanges.length > 0) {
      return buildSegmentsFromRanges(contractText, lineRanges, 'clause');
    }
  }

  // Tier 3: Keyword density scoring across contract lines
  const refTokens = extractKeywords(`${ref} ${title}`);
  const expTokens = extractKeywords(explanation);
  if (refTokens.length === 0 && expTokens.length === 0) {
    return {
      segments: [{ text: contractText, highlight: 'none' }],
      matchedCount: 0,
      matchMode: 'none',
    };
  }

  interface ScoredLine {
    start: number;
    end: number;
    score: number;
  }

  const scoredLines: ScoredLine[] = [];
  const lines = contractText.split('\n');
  let offset = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    const lineLen = line.length;
    if (trimmed.length >= 6) {
      const lower = trimmed.toLowerCase();
      let score = 0;
      for (const tok of refTokens) {
        if (lower.includes(tok)) score += 3;
      }
      for (const tok of expTokens) {
        if (lower.includes(tok)) score += 1.5;
      }
      if (score >= 3) {
        const range = expandToLineRange(contractText, offset, offset + lineLen);
        scoredLines.push({ start: range.start, end: range.end, score });
      }
    }
    offset += lineLen + 1;
  }

  if (scoredLines.length > 0) {
    scoredLines.sort((a, b) => b.score - a.score || a.start - b.start);
    const bestScore = scoredLines[0].score;
    const topMatches = scoredLines
      .filter((item, idx) => idx === 0 || (idx < 3 && item.score >= bestScore * 0.7))
      .map(({ start, end }) => ({ start, end }));

    return buildSegmentsFromRanges(contractText, topMatches, 'keyword');
  }

  return {
    segments: [{ text: contractText, highlight: 'none' }],
    matchedCount: 0,
    matchMode: 'none',
  };
}
