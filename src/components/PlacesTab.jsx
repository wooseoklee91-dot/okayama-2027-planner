import { useEffect, useMemo, useState } from 'react';
import { Search, Utensils, X, ArrowLeft, Navigation, Clock, MapPin, Users, Wallet } from 'lucide-react';
import { PLACES } from '../data/tripData';
import { PlaceActions } from './PlaceActions';

const CATEGORIES = ['전체', '맛집·카페', '관광·체험', '쇼핑·장보기', '숙소·교통', '러닝·수영'];

const TAX_FREE_STYLES = {
  yes: 'bg-teal-50 text-teal-800 border border-teal-200',
  partial: 'bg-amber-50 text-amber-800 border border-amber-200',
  no: 'bg-slate-100 text-slate-500 border border-slate-200',
};

const CAT_BADGE = {
  '맛집·카페': 'bg-orange-50 text-orange-700',
  '관광·체험': 'bg-blue-50 text-blue-700',
  '쇼핑·장보기': 'bg-emerald-50 text-emerald-700',
  '숙소·교통': 'bg-slate-100 text-slate-700',
  '러닝·수영': 'bg-cyan-50 text-cyan-700',
};

export function PlacesTab({ onCopy, placeFocus, onReturnToDay }) {
  const [category, setCategory] = useState('전체');
  const [query, setQuery] = useState('');
  const [highlightedId, setHighlightedId] = useState(null);

  useEffect(() => {
    if (!placeFocus) {
      setHighlightedId(null);
      return;
    }

    if (placeFocus.placeId) {
      setCategory('전체');
      setQuery('');
      setHighlightedId(placeFocus.placeId);
      const timer = setTimeout(() => {
        const el = document.getElementById(`place-card-${placeFocus.placeId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 90);
      return () => clearTimeout(timer);
    }

    if (placeFocus.category) {
      setCategory(placeFocus.category);
      setQuery(placeFocus.searchText || '');
      setHighlightedId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [placeFocus]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLACES.filter((p) => {
      const catOk = category === '전체' || p.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.jpName.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q) ||
        p.dayTag.toLowerCase().includes(q) ||
        (p.walk && p.walk.toLowerCase().includes(q)) ||
        (p.seating && p.seating.toLowerCase().includes(q)) ||
        (p.budget && p.budget.toLowerCase().includes(q)) ||
        (p.hours && p.hours.toLowerCase().includes(q)) ||
        (p.recommendedMenus && p.recommendedMenus.some((m) => m.toLowerCase().includes(q))) ||
        (p.tips && p.tips.some((t) => t.toLowerCase().includes(q)))
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-4">
      {/* Return to Day Banner when navigated from DayTab */}
      {placeFocus?.fromDay && onReturnToDay && (
        <div className="sticky top-[116px] z-20">
          <button
            type="button"
            onClick={onReturnToDay}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-[14px] font-extrabold text-white shadow-lg hover:bg-slate-800 active:scale-[0.98] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-blue-300 shrink-0" />
            <span>Day {placeFocus.fromDay} 일정으로 돌아가기</span>
          </button>
        </div>
      )}

      {/* Golden Ratio Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-4 border border-amber-200/80 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Utensils className="w-4 h-4 text-amber-700 shrink-0" />
          <h2 className="text-[15.5px] font-extrabold text-amber-950">현지인 식사·장보기 황금비율</h2>
        </div>
        <ul className="space-y-1.5 text-[14px] text-amber-950/90 leading-[1.55]">
          <li>
            <strong>🌅 아침:</strong> 오카야마 기무라야(<strong>06:00~</strong> · 도보 2–3분)·이온 1F(<strong>07:00~</strong>)·호텔 1F 로손(24시)·마츠야/코메다 (※ 호텔 조식 뷔페 제외)
          </li>
          <li>
            <strong>☀️ 점심:</strong> 회전 빠른 현지 맛집 외식 (우동·스시마루 오픈런·노무라·아즈마즈시)
          </li>
          <li>
            <strong>🌙 저녁:</strong> <strong>이온 스타일 1층 식품관</strong>(도보 3분 · <strong>17시~ 할인 / 20시+ 반액 · ~23:00</strong>) 또는 <strong>도보권 7인 한상 가족식당 5선</strong>(벤베에·사치후쿠야·와코·미야마·아지노민게이)!
          </li>
        </ul>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="장소명, 일본어, 메뉴, 7인 한상, 러닝, 수영 검색..."
          className="w-full rounded-xl bg-white border border-slate-200 pl-10 pr-10 py-3 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="검색어 지우기"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => {
          const active = cat === category;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-[13.5px] font-bold transition cursor-pointer border ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <p className="text-[13px] font-semibold text-slate-500 px-1">
        총 {filtered.length}곳 표시 중
      </p>

      {/* Place Cards */}
      <div className="space-y-3">
        {filtered.map((place) => {
          const isFocused = highlightedId === place.id;
          return (
            <article
              key={place.id}
              id={`place-card-${place.id}`}
              className={`rounded-2xl p-4 shadow-sm border transition scroll-mt-44 ${
                isFocused
                  ? 'bg-blue-50/40 border-blue-500 ring-2 ring-blue-200'
                  : 'bg-white border-slate-200/70'
              }`}
            >
              {isFocused && (
                <div className="mb-2 inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11.5px] font-extrabold text-white">
                  📍 일정에서 바로 연결된 상세 정보
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span
                  className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[12px] font-bold ${
                    CAT_BADGE[place.category] || 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {place.category}
                </span>
                <span className="inline-flex items-center rounded-lg bg-slate-100 px-2 py-0.5 text-[12px] font-semibold text-slate-600">
                  {place.dayTag}
                </span>
                {place.taxFree && (
                  <span
                    className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[11.5px] font-bold ${
                      TAX_FREE_STYLES[place.taxFree.status] || TAX_FREE_STYLES.no
                    }`}
                  >
                    {place.taxFree.label}
                  </span>
                )}
              </div>

              <h3 className="text-[17px] font-bold text-slate-900 leading-snug break-words">
                {place.name}
              </h3>
              <p className="mt-0.5 text-[13px] font-medium text-slate-500 break-all">
                🇯🇵 {place.jpName}
              </p>

              {/* Structured Quick-Detail Specs (Walk / Seating / Budget / Hours) */}
              {(place.walk || place.seating || place.budget || place.hours) && (
                <div className="mt-2.5 rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2.5 space-y-1.5 text-[13px] text-slate-700">
                  {place.walk && (
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                      <span className="break-words">
                        <strong className="text-slate-900">위치·이동:</strong> {place.walk}
                      </span>
                    </div>
                  )}
                  {place.seating && (
                    <div className="flex items-start gap-1.5">
                      <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="break-words">
                        <strong className="text-slate-900">좌석:</strong> {place.seating}
                      </span>
                    </div>
                  )}
                  {place.budget && (
                    <div className="flex items-start gap-1.5">
                      <Wallet className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <span className="break-words">
                        <strong className="text-slate-900">예산·요금:</strong> {place.budget}
                      </span>
                    </div>
                  )}
                  {place.hours && (
                    <div className="flex items-start gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                      <span className="break-words">
                        <strong className="text-slate-900">영업시간:</strong> {place.hours}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <p className="mt-2.5 text-[14.5px] text-slate-700 leading-[1.6] break-words">
                {place.desc}
              </p>

              {place.recommendedMenus && place.recommendedMenus.length > 0 && (
                <div className="mt-2.5 rounded-xl bg-orange-50/80 border border-orange-200/70 px-3 py-2">
                  <div className="text-[12.5px] font-extrabold text-orange-900 mb-1">
                    🍽️ 추천 메뉴 (타베로그·야후재팬)
                  </div>
                  <ul className="space-y-0.5 text-[13px] text-orange-950/90 leading-[1.5]">
                    {place.recommendedMenus.map((m, idx) => (
                      <li key={idx}>★ {m}</li>
                    ))}
                  </ul>
                </div>
              )}

              {place.tips && place.tips.length > 0 && (
                <ul className="mt-2.5 space-y-1 rounded-xl bg-cyan-50/60 border border-cyan-200/70 px-3 py-2 text-[13px] text-slate-700 leading-[1.55]">
                  {place.tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-cyan-700 font-bold shrink-0">•</span>
                      <span className="break-words">{tip}</span>
                    </li>
                  ))}
                </ul>
              )}

              {place.routeUrl && (
                <a
                  href={place.routeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 w-full flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-3.5 py-2.5 text-[13.5px] font-bold text-white hover:bg-cyan-700 active:scale-[0.98] transition"
                >
                  <Navigation className="w-4 h-4 shrink-0" />
                  <span>구글맵 러닝 코스 경로 바로 열기</span>
                </a>
              )}

              <PlaceActions jpName={place.jpName} onCopy={onCopy} />
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-500 border border-slate-200/70">
            검색 조건에 맞는 장소가 없습니다.
          </div>
        )}
      </div>
    </div>
  );
}
