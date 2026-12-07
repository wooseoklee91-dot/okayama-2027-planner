import { useEffect, useMemo, useState } from 'react';
import { Clock, Sparkles, Copy, ExternalLink, Utensils, Award, ChevronRight, Footprints, TrainFront, BookOpen } from 'lucide-react';
import { DAYS, findPlaceByJpName } from '../data/tripData';
import { REGION_GUIDES } from '../data/regionGuides';
import { PlaceActions } from './PlaceActions';
import { DayRouteMap } from './DayRouteMap';

const SLOT_CHOICES_KEY = 'okayama_2027_slot_choices_v1';

const TAX_FREE_STYLES = {
  yes: 'bg-teal-50 text-teal-800 border border-teal-200',
  partial: 'bg-amber-50 text-amber-800 border border-amber-200',
  no: 'bg-slate-100 text-slate-500 border border-slate-200',
};

const CATEGORY_STYLES = {
  '숙소·교통': 'bg-slate-100 text-slate-700',
  '맛집·카페': 'bg-orange-50 text-orange-700',
  '쇼핑·장보기': 'bg-emerald-50 text-emerald-700',
  '관광·체험': 'bg-blue-50 text-blue-700',
};

export function DayTab({ selectedDay, setSelectedDay, onCopy, onOpenPlace, onOpenCategory, onOpenStory }) {
  const [slotChoices, setSlotChoices] = useState(() => {
    try {
      const saved = localStorage.getItem(SLOT_CHOICES_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(SLOT_CHOICES_KEY, JSON.stringify(slotChoices));
    } catch {
      // ignore
    }
  }, [slotChoices]);

  const current = DAYS.find((d) => d.day === selectedDay) || DAYS[0];

  const selectSlotOption = (stopId, optionId) => {
    setSlotChoices((prev) => ({ ...prev, [stopId]: optionId }));
  };

  const resolvedStops = useMemo(() => {
    return current.stops.map((stop) => {
      if (!stop.slotOptions || stop.slotOptions.length === 0) {
        return { ...stop, activeOptionId: null, isCustomOption: false };
      }
      const chosenId = slotChoices[stop.id] || stop.slotOptions[0].id;
      const chosenOpt = stop.slotOptions.find((o) => o.id === chosenId) || stop.slotOptions[0];
      const isCustom = chosenOpt.id !== stop.slotOptions[0].id;
      return {
        ...stop,
        ...chosenOpt,
        id: stop.id,
        time: chosenOpt.time || stop.time,
        slotOptions: stop.slotOptions,
        activeOptionId: chosenOpt.id,
        isCustomOption: isCustom,
      };
    });
  }, [current, slotChoices]);

  return (
    <div className="space-y-4">
      {/* Day 1-7 Filter Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {DAYS.map((d) => {
          const active = d.day === selectedDay;
          return (
            <button
              key={d.day}
              type="button"
              onClick={() => setSelectedDay(d.day)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-left transition cursor-pointer border ${
                active
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className={`text-[11px] font-semibold ${active ? 'text-blue-100' : 'text-slate-400'}`}>
                Day {d.day}
              </div>
              <div className="text-[13.5px] font-bold leading-tight mt-0.5">{d.shortDate}</div>
            </button>
          );
        })}
      </div>

      {/* Day Summary Header Card */}
      <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-200/70">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-0.5 text-[12.5px] font-bold text-blue-700">
            Day {current.day} · {current.date}
          </span>
          {current.badge && (
            <span className="inline-flex items-center rounded-lg bg-amber-50 px-2.5 py-0.5 text-[12px] font-semibold text-amber-800">
              {current.badge}
            </span>
          )}
        </div>
        <h2 className="text-[18px] font-extrabold text-slate-900 leading-snug">{current.theme}</h2>
        {onOpenStory && REGION_GUIDES.some((g) => g.day === current.day) && (
          <button
            type="button"
            onClick={() => onOpenStory(current.day)}
            className="mt-3 w-full flex items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-orange-200 px-3.5 py-2.5 text-left transition cursor-pointer"
          >
            <span className="flex items-center gap-2 text-[13px] font-extrabold text-orange-900">
              <BookOpen className="w-4 h-4 text-orange-600 shrink-0" />
              <span>📖 Day {current.day} 지역 역사 · 이야기 · 퀴즈 미리보기</span>
            </span>
            <ChevronRight className="w-4 h-4 text-orange-600 shrink-0" />
          </button>
        )}
      </div>

      {/* Concrete Transit, Platforms & Timetable Card */}
      {current.transits && current.transits.length > 0 && (
        <section className="rounded-2xl bg-white p-4 shadow-sm border border-sky-200/80 space-y-3">
          <div className="flex items-center gap-2">
            <TrainFront className="w-4.5 h-4.5 text-sky-600 shrink-0" />
            <h3 className="text-[15px] font-extrabold text-slate-900">
              Day {current.day} 이동수단 · 승강장 · 시간표
            </h3>
          </div>
          <div className="space-y-2.5">
            {current.transits.map((tr, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-sky-50/60 border border-sky-200/70 p-3 space-y-1.5"
              >
                <div className="text-[13.5px] font-extrabold text-slate-900 leading-snug">
                  {tr.route}
                </div>
                <div className="inline-flex items-center rounded-md bg-sky-600 px-2 py-0.5 text-[11.5px] font-bold text-white">
                  {tr.mode}
                </div>
                <div className="space-y-1 pt-0.5 text-[12.5px] text-slate-700 leading-[1.5]">
                  <div>
                    <strong className="text-slate-900">📍 타는 곳:</strong> {tr.boardAt}
                  </div>
                  <div>
                    <strong className="text-slate-900">⏰ 시간표:</strong> {tr.timetable}
                  </div>
                  <div>
                    <strong className="text-slate-900">💴 요금·팁:</strong> {tr.fare}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Day Route Map with Numbered Pins & Multi-Select Alternatives */}
      <DayRouteMap day={current.day} stops={resolvedStops} />

      {/* Timeline Stop Cards */}
      <div className="space-y-3.5">
        {resolvedStops.map((stop, index) => {
          const matchedMain = findPlaceByJpName(stop.jpName);
          return (
            <article
              key={`${stop.id}-${stop.activeOptionId || 'base'}`}
              className={`rounded-2xl bg-white p-4 shadow-sm border ${
                stop.isCustomOption ? 'border-emerald-300 ring-1 ring-emerald-100' : 'border-slate-200/70'
              }`}
            >
              {/* Per-Timeslot Option Switcher right inside the card! */}
              {stop.slotOptions && stop.slotOptions.length > 1 && (
                <div className="mb-3 rounded-xl bg-slate-50 p-2 border border-slate-200/70">
                  <div className="text-[11.5px] font-extrabold text-slate-500 mb-1.5 px-0.5">
                    🔀 이 시간대 옵션 선택 (선택 시 상단 지도 핀 자동 연동):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {stop.slotOptions.map((opt) => {
                      const active = opt.id === stop.activeOptionId;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => selectSlotOption(stop.id, opt.id)}
                          className={`rounded-lg px-2.5 py-1.5 text-[12.5px] font-bold transition cursor-pointer border ${
                            active
                              ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {opt.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 mb-2">
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[12px] font-extrabold text-white shrink-0 ${
                    stop.isCustomOption ? 'bg-emerald-600' : 'bg-blue-600'
                  }`}
                >
                  {index + 1}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-0.5 text-[12.5px] font-bold text-white">
                  <Clock className="w-3.5 h-3.5" />
                  {stop.time}
                </span>
                <span
                  className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[12px] font-semibold ${
                    CATEGORY_STYLES[stop.category] || 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {stop.category}
                </span>
                {stop.verifiedTag && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-0.5 text-[11.5px] font-bold text-indigo-700">
                    <Award className="w-3 h-3" />
                    {stop.verifiedTag}
                  </span>
                )}
                {stop.highlight && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-0.5 text-[12px] font-bold text-rose-700">
                    <Sparkles className="w-3 h-3" />
                    {stop.highlight}
                  </span>
                )}
                {matchedMain?.taxFree && (
                  <span
                    className={`inline-flex items-center rounded-lg px-2 py-0.5 text-[11.5px] font-bold ${
                      TAX_FREE_STYLES[matchedMain.taxFree.status] || TAX_FREE_STYLES.no
                    }`}
                  >
                    {matchedMain.taxFree.label}
                  </span>
                )}
              </div>

              <h3 className="text-[17px] font-bold text-slate-900 leading-snug break-words">
                {stop.title}
              </h3>

              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] font-medium text-slate-500 break-all">🇯🇵 {stop.jpName}</p>
                {matchedMain && onOpenPlace && (
                  <button
                    type="button"
                    onClick={() => onOpenPlace(stop.jpName, current.day)}
                    className="inline-flex items-center gap-0.5 rounded-lg bg-blue-50 px-2 py-1 text-[11.5px] font-bold text-blue-700 hover:bg-blue-100 cursor-pointer shrink-0"
                  >
                    <span>장소·맛집 상세</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <p className="mt-2 text-[14.5px] text-slate-700 leading-[1.6] break-words">
                {stop.summary}
              </p>

              {/* Yahoo! JAPAN + Google KR Verified Recommended Menus */}
              {stop.recommendedMenus && stop.recommendedMenus.length > 0 && (
                <div className="mt-2.5 rounded-xl bg-orange-50/80 border border-orange-200/70 px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-[13px] font-extrabold text-orange-900 mb-1.5">
                    <Utensils className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                    <span>야후재팬·구글 추천 메뉴</span>
                  </div>
                  <ul className="space-y-1 text-[13.5px] text-orange-950/90 leading-[1.55]">
                    {stop.recommendedMenus.map((m, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-orange-600 font-bold shrink-0">★</span>
                        <span className="break-words">{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {stop.tips && stop.tips.length > 0 && (
                <ul className="mt-2.5 space-y-1 rounded-xl bg-slate-50 px-3.5 py-2.5 text-[13.5px] text-slate-700 leading-[1.55]">
                  {stop.tips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-blue-600 font-bold shrink-0">•</span>
                      <span className="break-words">{tip}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Morning Running & Swimming Guide Quick Button on Hotel Card */}
              {stop.showMorningRunBtn && onOpenCategory && (
                <button
                  type="button"
                  onClick={() => onOpenCategory('러닝·수영', current.day)}
                  className="mt-2.5 w-full flex items-center justify-center gap-1.5 rounded-xl bg-cyan-600 px-3.5 py-2.5 text-[13.5px] font-bold text-white hover:bg-cyan-700 active:scale-[0.98] transition cursor-pointer"
                >
                  <Footprints className="w-4 h-4 shrink-0" />
                  <span>🏃 아베스트 그란데 새벽 러닝 코스 & 🏊 수영장 안내 보기</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              )}

              {/* Quick Action Links (Calendar reminder / Official WEB booking) */}
              {stop.quickLinks && stop.quickLinks.length > 0 && (
                <div className="mt-2.5 space-y-2">
                  {stop.quickLinks.map((ql) => (
                    <a
                      key={ql.url}
                      href={ql.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-[13.5px] font-bold text-white transition active:scale-[0.98] ${
                        ql.style === 'emerald'
                          ? 'bg-emerald-600 hover:bg-emerald-700'
                          : 'bg-indigo-600 hover:bg-indigo-700'
                      }`}
                    >
                      <ExternalLink className="w-4 h-4 shrink-0" />
                      <span className="truncate">{ql.label}</span>
                    </a>
                  ))}
                </div>
              )}

              {/* Main 2 Action Buttons */}
              <PlaceActions jpName={stop.jpName} onCopy={onCopy} />

              {/* Walking-Distance Alternative Restaurants (Click to open full details in 장소·맛집!) */}
              {stop.altRestaurants && stop.altRestaurants.length > 0 && (
                <div className="mt-3 pt-3 border-t border-dashed border-orange-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-extrabold text-orange-900">
                      🔄 도보권 대체 맛집 선택지 (터치하면 상세 정보로 이동)
                    </span>
                  </div>
                  {stop.altRestaurants.map((rest) => (
                    <div
                      key={rest.jpName}
                      className="rounded-xl bg-orange-50/50 border border-orange-200/60 p-3 space-y-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenPlace && onOpenPlace(rest.jpName, current.day)}
                        className="w-full text-left group cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center rounded-md bg-orange-600 px-2 py-0.5 text-[11px] font-bold text-white">
                              🚶 {rest.walk}
                            </span>
                            <span className="inline-flex items-center rounded-md bg-white border border-orange-200 px-2 py-0.5 text-[11px] font-bold text-orange-800">
                              {rest.tag}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-0.5 rounded-md bg-orange-100 px-2 py-0.5 text-[11.5px] font-extrabold text-orange-800 group-hover:bg-orange-200">
                            상세 보기
                            <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                        <div className="text-[14.5px] font-bold text-slate-900 leading-snug group-hover:text-blue-700 transition">
                          {rest.name}
                        </div>
                        <div className="text-[12px] text-slate-500 break-all">🇯🇵 {rest.jpName}</div>
                        <div className="text-[13px] text-slate-700 leading-[1.5] mt-1">
                          ★ {rest.menu}
                        </div>
                      </button>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onCopy(rest.jpName)}
                          className="inline-flex items-center justify-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-2 text-[12.5px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          일본어 복사
                        </button>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(rest.jpName)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-2.5 py-2 text-[12.5px] font-bold text-white hover:bg-blue-700"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          구글맵 열기
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Alternate / Linked Places Quick Actions (Click to jump to 장소·맛집 detail!) */}
              {stop.altPlaces && stop.altPlaces.length > 0 && (
                <div className="mt-2.5 pt-2.5 border-t border-dashed border-slate-200 space-y-2">
                  <div className="text-[12px] font-bold text-slate-500">
                    🔗 연계·대체 장소 (항목 터치 시 장소·맛집 상세로 이동)
                  </div>
                  {stop.altPlaces.map((alt) => {
                    const matchedAlt = findPlaceByJpName(alt.jpName);
                    return (
                      <div
                        key={alt.jpName}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 border border-slate-200/60"
                      >
                        <button
                          type="button"
                          onClick={() => onOpenPlace && onOpenPlace(alt.jpName, current.day)}
                          className="min-w-0 flex-1 text-left group cursor-pointer"
                        >
                          <div className="text-[13px] font-bold text-slate-800 group-hover:text-blue-700 flex flex-wrap items-center gap-1.5">
                            <span className="truncate">{alt.label}</span>
                            {matchedAlt?.taxFree && (
                              <span
                                className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10.5px] font-bold shrink-0 ${
                                  TAX_FREE_STYLES[matchedAlt.taxFree.status] || TAX_FREE_STYLES.no
                                }`}
                              >
                                {matchedAlt.taxFree.label}
                              </span>
                            )}
                            <ChevronRight className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          </div>
                          <div className="text-[12px] text-slate-500 break-all">{alt.jpName}</div>
                        </button>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onOpenPlace && onOpenPlace(alt.jpName, current.day)}
                            className="inline-flex items-center gap-0.5 rounded-lg bg-blue-50 border border-blue-200 px-2 py-1.5 text-[12px] font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
                          >
                            상세
                          </button>
                          <button
                            type="button"
                            onClick={() => onCopy(alt.jpName)}
                            className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2 py-1.5 text-[12px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            복사
                          </button>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(alt.jpName)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2 py-1.5 text-[12px] font-semibold text-white hover:bg-blue-700"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            지도
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
