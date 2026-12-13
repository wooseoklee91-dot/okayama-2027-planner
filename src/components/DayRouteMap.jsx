import { Component, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation, Layers, RotateCcw } from 'lucide-react';

class MapErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err) {
    console.error('Map render error:', err);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-center text-[13px] text-slate-600">
          지도를 불러오지 못했습니다. 아래 버튼으로 구글맵 동선을 바로 열어주세요.
        </div>
      );
    }
    return this.props.children;
  }
}

function LeafletCanvas({ day, activePins }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const pinsKey = activePins
    .map((p) => `${p.uid}-${p.kind}-${p.isSwapped ? 's' : 'n'}-${p.isCustomOption ? 'c' : 'b'}-${p.jpName}`)
    .join('|');

  useEffect(() => {
    const el = containerRef.current;
    if (!el || activePins.length === 0) return;

    try {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      if (el._leaflet_id) {
        el._leaflet_id = null;
      }

      const map = L.map(el, {
        zoomControl: true,
        scrollWheelZoom: false,
        attributionControl: false,
        fadeAnimation: false,
        zoomAnimation: false,
      });
      mapRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
      }).addTo(map);

      const allLatLngs = [];
      const mainLatLngs = [];
      let mainCounter = 0;

      activePins.forEach((pin) => {
        const [lat, lng] = pin.coords;
        allLatLngs.push([lat, lng]);
        if (pin.kind === 'main') {
          mainLatLngs.push([lat, lng]);
          mainCounter += 1;
        }

        const bg =
          pin.kind === 'main'
            ? pin.isSwapped
              ? '#D97706'
              : pin.isCustomOption
                ? '#059669'
                : '#2563EB'
            : pin.kind === 'restaurant'
            ? '#EA580C'
            : '#7C3AED';

        const badgeText =
          pin.kind === 'main' ? String(mainCounter) : pin.kind === 'restaurant' ? '🍽' : '★';

        const icon = L.divIcon({
          className: 'custom-numbered-pin',
          html: `<div style="
            width: 28px;
            height: 28px;
            border-radius: 9999px;
            background: ${bg};
            color: #FFFFFF;
            font-weight: 800;
            font-size: ${pin.kind === 'main' ? '13px' : '12px'};
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2.5px solid #FFFFFF;
            box-shadow: 0 2px 6px rgba(15,23,42,0.35);
          ">${badgeText}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const tagLabel =
          pin.kind === 'main'
            ? `#${mainCounter} · ${pin.subLabel}`
            : pin.kind === 'restaurant'
            ? `🍽️ 대체 맛집 · ${pin.subLabel}`
            : `★ 대체 볼거리 · ${pin.subLabel}`;

        L.marker([lat, lng], { icon })
          .addTo(map)
          .bindPopup(
            `<div style="font-family: Pretendard, sans-serif; line-height: 1.45;">
              <div style="font-size:11px; color:${bg}; font-weight:700;">${tagLabel}</div>
              <div style="font-size:13.5px; font-weight:800; color:#0F172A; margin-top:2px;">${pin.label}</div>
              <div style="font-size:11.5px; color:#64748B; margin-top:2px;">${pin.jpName}</div>
            </div>`
          );
      });

      if (mainLatLngs.length >= 2) {
        L.polyline(mainLatLngs, {
          color: '#2563EB',
          weight: 3,
          opacity: 0.7,
          dashArray: '6, 8',
        }).addTo(map);
      }

      if (allLatLngs.length >= 2) {
        map.fitBounds(L.latLngBounds(allLatLngs), { padding: [30, 30], maxZoom: 15, animate: false });
      } else if (allLatLngs.length === 1) {
        map.setView(allLatLngs[0], 14, { animate: false });
      }
    } catch (err) {
      console.error('Leaflet init error:', err);
    }

    return () => {
      try {
        if (mapRef.current) {
          mapRef.current.remove();
          mapRef.current = null;
        }
      } catch (err) {
        console.error('Leaflet cleanup error:', err);
      }
    };
  }, [day, pinsKey]);

  return (
    <div
      ref={containerRef}
      className="w-full h-[240px] rounded-xl overflow-hidden border border-slate-200 z-0 relative bg-slate-100"
    />
  );
}

export function DayRouteMap({ day, stops }) {
  // Collect main pins + all alternative restaurants & alternative places with coordinates
  const allOptions = useMemo(() => {
    const seen = new Set();
    const list = [];

    const pushUnique = (item) => {
      if (!Array.isArray(item.coords) || item.coords.length !== 2) return;
      if (seen.has(item.jpName)) return;
      seen.add(item.jpName);
      list.push(item);
    };

    stops.forEach((s) => {
      pushUnique({
        uid: `main-${s.id}-${s.activeOptionId || 'base'}`,
        kind: 'main',
        isCustomOption: s.isCustomOption,
        isSwapped: Boolean(s.isSwapped),
        label: s.title.split('(')[0].trim(),
        jpName: s.jpName,
        subLabel: s.time,
        coords: s.coords,
      });
    });

    stops.forEach((s) => {
      (s.altList || s.altRestaurants || []).forEach((r, idx) => {
        pushUnique({
          uid: `rest-${s.id}-${idx}`,
          kind: 'restaurant',
          label: r.name.split('(')[0].trim(),
          jpName: r.jpName,
          subLabel: r.walk || '대체 맛집',
          coords: r.coords,
        });
      });

      (s.altPlaces || []).forEach((ap, idx) => {
        pushUnique({
          uid: `alt-${s.id}-${idx}`,
          kind: 'altPlace',
          label: ap.label.split('(')[0].trim(),
          jpName: ap.jpName,
          subLabel: '대체·연계 스폿',
          coords: ap.coords,
        });
      });
    });

    return list;
  }, [stops]);

  const defaultIds = useMemo(
    () => allOptions.filter((o) => o.kind === 'main').map((o) => o.uid),
    [allOptions]
  );

  const [selectedIds, setSelectedIds] = useState(defaultIds);

  // Reset to main spots whenever day or mode changes
  useEffect(() => {
    setSelectedIds(defaultIds);
  }, [day, defaultIds.join('|')]);

  const altOptions = useMemo(() => allOptions.filter((o) => o.kind !== 'main'), [allOptions]);
  const allSelected = selectedIds.length === allOptions.length && allOptions.length > 0;

  const toggleId = (uid) => {
    setSelectedIds((prev) => {
      if (prev.includes(uid)) {
        if (prev.length <= 1) return prev; // Keep at least 1 pin
        return prev.filter((id) => id !== uid);
      }
      return [...prev, uid];
    });
  };

  const activePins = useMemo(
    () => allOptions.filter((o) => selectedIds.includes(o.uid)),
    [allOptions, selectedIds]
  );

  // Google Maps multi-pin directions URL (Google Maps cleanly supports up to 10 waypoints)
  const gmapsPins = activePins.slice(0, 10);
  const googleRouteUrl =
    gmapsPins.length >= 2
      ? `https://www.google.com/maps/dir/${gmapsPins
          .map((s) => encodeURIComponent(s.jpName))
          .join('/')}`
      : gmapsPins.length === 1
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(gmapsPins[0].jpName)}`
      : 'https://www.google.com/maps/';

  return (
    <div className="rounded-2xl bg-white p-3.5 shadow-sm border border-slate-200/70 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[14.5px] font-extrabold text-slate-900">
          🗺️ Day {day} 통합 동선 핀 지도 ({activePins.length}곳 표시 중)
        </span>
        {altOptions.length > 0 && (
          <button
            type="button"
            onClick={() =>
              setSelectedIds(allSelected ? defaultIds : allOptions.map((o) => o.uid))
            }
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] font-bold transition cursor-pointer ${
              allSelected
                ? 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                : 'bg-orange-100 text-orange-800 hover:bg-orange-200'
            }`}
          >
            {allSelected ? <RotateCcw className="w-3.5 h-3.5" /> : <Layers className="w-3.5 h-3.5" />}
            <span>{allSelected ? '기본 일정만 보기' : `대안 ${altOptions.length}곳 한꺼번에 보기`}</span>
          </button>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-2.5 text-[11.5px] font-semibold text-slate-600">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" /> 기본 일정
        </span>
        {stops.some((s) => s.isCustomOption) && (
          <span className="inline-flex items-center gap-1 text-emerald-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" /> 변경한 옵션
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-600 inline-block" /> 🍽 대체 맛집
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-violet-600 inline-block" /> ★ 대체 볼거리
        </span>
      </div>

      <MapErrorBoundary>
        <LeafletCanvas day={day} activePins={activePins} />
      </MapErrorBoundary>

      {/* Multi-select Chip Picker for Comparing Distance on One Map */}
      {altOptions.length > 0 && (
        <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-200/70 space-y-2">
          <div className="text-[12px] font-bold text-slate-700">
            📍 지도·구글맵에 함께 띄울 대체 옵션 선택 (터치해서 비교):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {altOptions.map((opt) => {
              const checked = selectedIds.includes(opt.uid);
              const activeClass =
                opt.kind === 'restaurant'
                  ? 'bg-orange-600 text-white border-orange-600'
                  : 'bg-violet-600 text-white border-violet-600';
              return (
                <button
                  key={opt.uid}
                  type="button"
                  onClick={() => toggleId(opt.uid)}
                  className={`rounded-lg px-2.5 py-1.5 text-[12px] font-bold border transition cursor-pointer ${
                    checked
                      ? activeClass
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {opt.kind === 'restaurant' ? '🍽 ' : '★ '}
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <a
        href={googleRouteUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2.5 text-[14px] font-bold text-white hover:bg-slate-800 active:scale-[0.98] transition"
      >
        <Navigation className="w-4 h-4 shrink-0 text-blue-300" />
        <span>
          선택한 {gmapsPins.length}곳 한꺼번에 구글맵에서 열기
          {activePins.length > 10 ? ' (최대 10곳)' : ''}
        </span>
      </a>
    </div>
  );
}
