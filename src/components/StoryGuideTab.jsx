import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, ExternalLink, HelpCircle, Sparkles, Square, Volume2 } from 'lucide-react';
import { REGION_GUIDES } from '../data/regionGuides';

export function StoryGuideTab({ focusDay, onReturnToDay }) {
  const [selectedId, setSelectedId] = useState(() => {
    if (focusDay) {
      const match = REGION_GUIDES.find((g) => g.day === focusDay);
      if (match) return match.id;
    }
    return 'all';
  });
  const [largeText, setLargeText] = useState(false);
  const [revealedQuizzes, setRevealedQuizzes] = useState({});
  const [speakingId, setSpeakingId] = useState(null);

  useEffect(() => {
    if (focusDay) {
      const match = REGION_GUIDES.find((g) => g.day === focusDay);
      if (match) setSelectedId(match.id);
    }
  }, [focusDay]);

  useEffect(() => {
    return () => {
      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // ignore
      }
    };
  }, []);

  const visibleGuides =
    selectedId === 'all' ? REGION_GUIDES : REGION_GUIDES.filter((g) => g.id === selectedId);

  const toggleSpeak = (guide) => {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (speakingId === guide.id) {
        window.speechSynthesis.cancel();
        setSpeakingId(null);
        return;
      }
      window.speechSynthesis.cancel();
      const fullText = [
        `${guide.dayLabel}, ${guide.region}. ${guide.subtitle}.`,
        guide.overview,
        ...guide.historyStories.map((s) => `${s.title}. ${s.body}`),
        `알고 보면 재밌는 포인트. ${guide.funFacts.join(' ')}`,
      ].join(' ');
      const utter = new SpeechSynthesisUtterance(fullText);
      utter.lang = 'ko-KR';
      utter.rate = 0.95;
      utter.onstart = () => setSpeakingId(guide.id);
      utter.onend = () => setSpeakingId(null);
      utter.onerror = () => setSpeakingId(null);
      window.speechSynthesis.speak(utter);
    } catch {
      setSpeakingId(null);
    }
  };

  const toggleQuiz = (id) => {
    setRevealedQuizzes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const bodySize = largeText ? 'text-[15.5px] leading-[1.75]' : 'text-[13.5px] leading-[1.65]';
  const subTitleSize = largeText ? 'text-[16px]' : 'text-[14.5px]';

  return (
    <div className="space-y-4">
      {focusDay && onReturnToDay && (
        <button
          type="button"
          onClick={onReturnToDay}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-[13px] font-bold text-white shadow-xs hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Day {focusDay} 일정으로 돌아가기</span>
        </button>
      )}

      {/* Family Welcome Banner + Large Font Toggle for Grandma */}
      <div className="rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 p-4 text-white shadow-sm space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-extrabold tracking-tight flex items-center gap-1.5">
              <BookOpen className="w-5 h-5 shrink-0" />
              <span>우리 가족 여행 이야기 · 역사 도감</span>
            </h2>
            <p className="mt-1 text-[13px] text-amber-50 leading-relaxed">
              할머니·부모님·4남매가 여행 전 미리 읽어보고, 기차나 차 안에서는{' '}
              <strong className="text-white">🔊 읽어주기</strong>로 오디오 가이드처럼 함께 들어요!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLargeText((v) => !v)}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-[12px] font-extrabold border transition cursor-pointer ${
              largeText
                ? 'bg-white text-orange-700 border-white shadow-xs'
                : 'bg-white/20 text-white border-white/40 hover:bg-white/30'
            }`}
          >
            {largeText ? '가+ 큰글자 ON' : '가+ 크게보기'}
          </button>
        </div>
      </div>

      {/* Chapter Selector Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <button
          type="button"
          onClick={() => setSelectedId('all')}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12.5px] font-bold transition cursor-pointer ${
            selectedId === 'all'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          전체 6편
        </button>
        {REGION_GUIDES.map((g) => {
          const active = selectedId === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedId(g.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[12.5px] font-bold transition cursor-pointer ${
                active
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              Day {g.day} {g.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Story Cards */}
      <div className="space-y-5">
        {visibleGuides.map((guide) => {
          const isSpeaking = speakingId === guide.id;
          const isRevealed = !!revealedQuizzes[guide.id];

          return (
            <article
              key={guide.id}
              className="rounded-2xl bg-white p-4 sm:p-5 shadow-sm border border-slate-200/80 space-y-4"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-flex items-center rounded-lg bg-orange-50 px-2.5 py-0.5 text-[12px] font-extrabold text-orange-700">
                    {guide.dayLabel}
                  </span>
                  <h3 className="mt-1.5 text-[18px] font-extrabold text-slate-900 leading-snug">
                    {guide.emoji} {guide.region}
                  </h3>
                  <p className="mt-0.5 text-[13px] font-semibold text-slate-500 leading-snug">
                    {guide.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSpeak(guide)}
                  className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-3 py-2 text-[12.5px] font-extrabold border transition cursor-pointer ${
                    isSpeaking
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  {isSpeaking ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>멈추기</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>읽어주기</span>
                    </>
                  )}
                </button>
              </div>

              {/* 1. Regional Overview */}
              <section className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 space-y-1.5">
                <h4 className="text-[13px] font-extrabold text-slate-800">🗺️ 한눈에 보는 지역 개관</h4>
                <p className={`${bodySize} text-slate-700`}>{guide.overview}</p>
              </section>

              {/* 2. History Stories */}
              <section className="space-y-2.5">
                <h4 className="text-[13.5px] font-extrabold text-slate-900">
                  🏛️ 알고 가면 10배 재밌는 역사 이야기
                </h4>
                <div className="space-y-2.5">
                  {guide.historyStories.map((story, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-amber-50/60 border border-amber-200/70 p-3.5 space-y-1.5"
                    >
                      <h5 className={`${subTitleSize} font-extrabold text-amber-950 leading-snug`}>
                        {story.title}
                      </h5>
                      <p className={`${bodySize} text-slate-800`}>{story.body}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* 3. Fun Facts */}
              <section className="rounded-xl bg-sky-50/70 border border-sky-200/70 p-3.5 space-y-2">
                <h4 className="text-[13px] font-extrabold text-sky-900 flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-sky-600" />
                  <span>현장에서 눈으로 찾아볼 흥미로운 포인트</span>
                </h4>
                <ul className="space-y-1.5">
                  {guide.funFacts.map((fact, idx) => (
                    <li key={idx} className={`${bodySize} text-slate-800 flex items-start gap-2`}>
                      <span className="text-sky-600 font-extrabold shrink-0">•</span>
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 4. Interactive Family Quiz */}
              <section className="rounded-xl bg-indigo-50/80 border border-indigo-200 p-3.5 space-y-2.5">
                <div className="flex items-center gap-1.5 text-[13px] font-extrabold text-indigo-900">
                  <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>🎯 4남매 & 할머니 미니 퀴즈!</span>
                </div>
                <p className={`${subTitleSize} font-bold text-slate-900 leading-snug`}>
                  Q. {guide.quiz.question}
                </p>
                <p className="text-[12.5px] text-indigo-700 font-medium">{guide.quiz.hint}</p>

                <button
                  type="button"
                  onClick={() => toggleQuiz(guide.id)}
                  className="w-full rounded-xl bg-indigo-600 py-2.5 px-3 text-[13px] font-extrabold text-white hover:bg-indigo-700 transition cursor-pointer"
                >
                  {isRevealed ? '정답 숨기기' : '👀 정답 확인하기!'}
                </button>

                {isRevealed && (
                  <div className="rounded-xl bg-white border border-indigo-200 p-3 space-y-1">
                    <p className="text-[15px] font-extrabold text-indigo-700">
                      ✅ 정답: {guide.quiz.answer}
                    </p>
                    <p className={`${bodySize} text-slate-700`}>{guide.quiz.explanation}</p>
                  </div>
                )}
              </section>

              {/* 5. Korean Wikipedia & Official Korean Study Links */}
              <section className="space-y-2 pt-1">
                <h4 className="text-[12.5px] font-extrabold text-slate-600">
                  🔗 한글로 더 공부하기 (위키백과 · 공식 한국어 가이드)
                </h4>
                <div className="flex flex-wrap gap-2">
                  {guide.studyLinks.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 px-3 py-2 text-[12.5px] font-bold text-slate-800 hover:text-blue-800 transition"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70" />
                    </a>
                  ))}
                </div>
              </section>
            </article>
          );
        })}
      </div>
    </div>
  );
}
