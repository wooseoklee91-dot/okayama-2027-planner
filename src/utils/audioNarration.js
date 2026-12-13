const CIRCLED_DIGITS = {
  '①': '첫째, ',
  '②': '둘째, ',
  '③': '셋째, ',
  '④': '넷째, ',
  '⑤': '다섯째, ',
  '⑥': '여섯째, ',
};

const WEEKDAY_MAP = {
  월: '월요일',
  화: '화요일',
  수: '수요일',
  목: '목요일',
  금: '금요일',
  토: '토요일',
  일: '일요일',
};

/**
 * Clean Korean text for natural spoken narration (keeps display text untouched).
 */
export function cleanKoreanForSpeech(text) {
  if (!text) return '';
  let out = String(text);

  // Remove emojis and pictographs
  out = out.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, ' ');

  // Remove decorative brackets
  out = out.replace(/[《》【】]/g, '');

  // Convert 漢字(한글) -> 한글
  out = out.replace(/[\u4E00-\u9FFF\u3040-\u30FF々〆ヶ]+(?:\s+[\u4E00-\u9FFF\u3040-\u30FF々〆ヶ]+)*\s*\(([^)]*[가-힣][^)]*)\)/g, '$1');

  // Convert (한글 · 漢字/가나) or (漢字/가나 · 한글) -> , 한글,
  out = out.replace(/\(([^)]*[가-힣][^)]*)\s*[·・/]\s*[\u4E00-\u9FFF\u3040-\u30FF々〆ヶ\s·・]+\)/g, ', $1, ');
  out = out.replace(/\([\u4E00-\u9FFF\u3040-\u30FF々〆ヶ\s·・]+\s*[·・/]\s*([^)]*[가-힣][^)]*)\)/g, ', $1, ');

  // Strip parentheses containing only CJK kanji/kana/punctuation
  out = out.replace(/\([\u4E00-\u9FFF\u3040-\u30FF々〆ヶ\s·・,、\-]+\)/g, '');

  // Circled digits -> spoken ordinals
  out = out.replace(/[①②③④⑤⑥]/g, (m) => CIRCLED_DIGITS[m] || '');

  // Day N -> 데이 N
  out = out.replace(/\bDay\s*(\d+)/gi, '데이 $1');

  // M/D (요일) -> M월 D일 요일
  out = out.replace(/(\d{1,2})\/(\d{1,2})\s*\(([월화수목금토일])\)/g, (_, m, d, w) => {
    return `${m}월 ${d}일 ${WEEKDAY_MAP[w] || w}`;
  });

  // HH:MM -> H시 M분 (or H시)
  out = out.replace(/\b(\d{1,2}):(\d{2})\b/g, (_, h, m) => {
    const hour = Number(h);
    const min = Number(m);
    return min === 0 ? `${hour}시` : `${hour}시 ${min}분`;
  });

  // Clean up remaining brackets and repeated punctuation/spaces
  out = out.replace(/[[\]]/g, '');
  out = out.replace(/\s*,\s*,\s*/g, ', ');
  out = out.replace(/\s+/g, ' ').trim();
  return out;
}

/**
 * Build full spoken narration script for a region guide chapter.
 */
export function buildStoryNarrationText(guide) {
  if (!guide) return '';
  const parts = [
    `${guide.dayLabel}, ${guide.region}. ${guide.subtitle}.`,
    guide.overview,
    ...(guide.historyStories || []).map((s) => `${s.title}. ${s.body}`),
    guide.funFacts && guide.funFacts.length > 0
      ? `알고 보면 재밌는 포인트. ${guide.funFacts.join(' ')}`
      : '',
  ].filter(Boolean);
  return cleanKoreanForSpeech(parts.join(' '));
}

/**
 * Clean Japanese phrase for TTS (replaces 〇〇 placeholder with 岡山).
 */
export function cleanJapaneseForSpeech(text) {
  if (!text) return '';
  return String(text).replace(/〇〇/g, '岡山').trim();
}

/**
 * Pick the best available browser speechSynthesis voice for a language prefix ('ko' or 'ja').
 */
export function pickBestBrowserVoice(langPrefix) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const matching = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(langPrefix.toLowerCase()));
  if (matching.length === 0) return null;
  const preferred = matching.find((v) => /SunHi|Nanami|Natural|Neural|Google|Online/i.test(v.name));
  return preferred || matching[0];
}

/**
 * Format seconds as MM:SS.
 */
export function formatAudioTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
