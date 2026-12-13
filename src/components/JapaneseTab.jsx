import { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Maximize2, Search, Volume2, X } from 'lucide-react';
import { JAPANESE_PHRASES, PHRASE_CATEGORIES } from '../data/japanesePhrases';
import { cleanJapaneseForSpeech, pickBestBrowserVoice } from '../utils/audioNarration';

export function JapaneseTab({ onCopy }) {
  const [category, setCategory] = useState('전체');
  const [query, setQuery] = useState('');
  const [showcard, setShowcard] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);
  const [slowMode, setSlowMode] = useState(false);
  const audioRef = useRef(null);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => () => stopAudio(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return JAPANESE_PHRASES.filter((item) => {
      if (category !== '전체' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.ko.toLowerCase().includes(q) ||
        item.jp.toLowerCase().includes(q) ||
        item.pron.toLowerCase().includes(q) ||
        item.tip.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const speakFallback = (item, rate) => {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        onCopy(item.jp);
        setSpeakingId(null);
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleanJapaneseForSpeech(item.jp));
      utter.lang = 'ja-JP';
      utter.rate = rate;
      const voice = pickBestBrowserVoice('ja');
      if (voice) utter.voice = voice;
      utter.onstart = () => setSpeakingId(item.id);
      utter.onend = () => setSpeakingId(null);
      utter.onerror = () => setSpeakingId(null);
      window.speechSynthesis.speak(utter);
    } catch {
      setSpeakingId(null);
    }
  };

  const handleSpeak = (item) => {
    stopAudio();
    const rate = slowMode ? 0.75 : 1.0;
    const audio = new Audio(`./audio/phrases/${item.id}.mp3`);
    audio.playbackRate = rate;
    audioRef.current = audio;
    setSpeakingId(item.id);

    audio.addEventListener('ended', () => {
      if (audioRef.current === audio) audioRef.current = null;
      setSpeakingId(null);
    });
    audio.addEventListener('error', () => {
      if (audioRef.current === audio) audioRef.current = null;
      speakFallback(item, rate);
    });
    audio.play().catch(() => {
      if (audioRef.current === audio) audioRef.current = null;
      speakFallback(item, rate);
    });
  };

  return (
    <div className="space-y-4">
      {/* Intro Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-700 p-4 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-[17px] font-extrabold tracking-tight">🇯🇵 실전 필수 일본어 30선</h2>
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11.5px] font-bold">
              숫자 제외 · 7인 맞춤
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSlowMode((v) => !v)}
            aria-pressed={slowMode}
            className={`rounded-xl px-3 py-1.5 text-[12px] font-extrabold border transition cursor-pointer ${
              slowMode
                ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-xs'
                : 'bg-white/20 text-white border-white/40 hover:bg-white/30'
            }`}
          >
            {slowMode ? '🐢 천천히 (0.75x)' : '🗣️ 보통 속도 (1.0x)'}
          </button>
        </div>
        <p className="mt-1.5 text-[13px] text-blue-50 leading-relaxed">
          숫자 표현은 과감히 빼고, 식당·신면세·렌트카·주유소·수영장·긴급상황에서 바로 꺼내 쓰는 딱 30문장만 모았습니다.{' '}
          <strong className="text-white">🔊 발음 듣기</strong>나{' '}
          <strong className="text-white">👀 직원 보여주기</strong>를 바로 눌러 쓰세요!
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="상황·뜻·발음 검색 (예: 면세, 주유, 튜브, 좌식)"
          className="w-full rounded-xl bg-white border border-slate-200 pl-10 pr-9 py-2.5 text-[14px] text-slate-800 placeholder:text-slate-400 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="검색어 지우기"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {PHRASE_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[12.5px] font-bold transition cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Phrase Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center border border-slate-200 text-slate-500 text-[14px]">
            검색 결과가 없습니다. 다른 키워드로 찾아보세요.
          </div>
        ) : (
          filtered.map((item) => {
            const isSpeaking = speakingId === item.id;
            return (
              <article
                key={item.id}
                className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-slate-900 text-white text-[11.5px] font-extrabold shrink-0">
                      {String(item.no).padStart(2, '0')}
                    </span>
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11.5px] font-bold text-blue-700 shrink-0">
                      {item.category}
                    </span>
                  </div>
                </div>

                <h3 className="text-[15.5px] font-extrabold text-slate-900 leading-snug">
                  {item.ko}
                </h3>

                <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3 space-y-1.5">
                  <p className="text-[17px] font-bold text-slate-950 leading-snug break-words">
                    {item.jp}
                  </p>
                  <p className="text-[13.5px] font-bold text-emerald-700 leading-snug">
                    🗣️ {item.pron}
                  </p>
                </div>

                {item.tip && (
                  <p className="text-[12.5px] text-slate-600 leading-relaxed">💡 {item.tip}</p>
                )}

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSpeak(item)}
                    className={`flex items-center justify-center gap-1 rounded-xl py-2 px-2 text-[12.5px] font-bold border transition cursor-pointer ${
                      isSpeaking
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{isSpeaking ? '재생 중' : '발음 듣기'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowcard(item)}
                    className="flex items-center justify-center gap-1 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 py-2 px-2 text-[12.5px] font-bold hover:bg-blue-100 transition cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                    <span>보여주기</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopy(item.jp)}
                    className="flex items-center justify-center gap-1 rounded-xl bg-white text-slate-700 border border-slate-200 py-2 px-2 text-[12.5px] font-bold hover:bg-slate-50 transition cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    <span>복사</span>
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Fullscreen Staff Showcard Modal */}
      {showcard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
          onClick={() => setShowcard(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-blue-100 px-3 py-1 text-[12px] font-extrabold text-blue-800">
                직원에게 그대로 보여주세요
              </span>
              <button
                type="button"
                onClick={() => setShowcard(null)}
                aria-label="닫기"
                className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border-2 border-slate-200 p-5 text-center space-y-3">
              <p className="text-[26px] font-extrabold text-slate-950 leading-snug break-words">
                {showcard.jp}
              </p>
              <p className="text-[14px] font-bold text-emerald-700">🗣️ {showcard.pron}</p>
            </div>

            <p className="text-center text-[15px] font-bold text-slate-700">{showcard.ko}</p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleSpeak(showcard)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-3 text-[14px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>일본어 재생</span>
              </button>
              <button
                type="button"
                onClick={() => setShowcard(null)}
                className="rounded-xl bg-slate-900 py-3 text-[14px] font-bold text-white hover:bg-slate-800 cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
