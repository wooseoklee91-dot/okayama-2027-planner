import { Component, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation } from 'lucide-react';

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

function LeafletCanvas({ day, validStops }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const stopsKey = validStops.map((s) => `${s.id}-${s.jpName}`).join('|');

  useEffect(() => {
    const el = containerRef.current;
    if (!el || validStops.length === 0) return;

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

      const latlngs = [];

      validStops.forEach((stop, idx) => {
        const [lat, lng] = stop.coords;
        latlngs.push([lat, lng]);

        const icon = L.divIcon({
          className: 'custom-numbered-pin',
          html: `<div style="
            width: 28px;
            height: 28px;
            border-radius: 9999px;
            background: ${stop.isNonShoppingAlt ? '#059669' : '#2563EB'};
            color: #FFFFFF;
            font-weight: 800;
            font-size: 13px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2.5px solid #FFFFFF;
            box-shadow: 0 2px 6px rgba(15,23,42,0.35);
          ">${idx + 1}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        L.marker([lat, lng], { icon })
          .addTo(map)
          .bindPopup(
            `<div style="font-family: Pretendard, sans-serif; line-height: 1.45;">
              <div style="font-size:11px; color:#2563EB; font-weight:700;">#${idx + 1} · ${stop.time}</div>
              <div style="font-size:13.5px; font-weight:800; color:#0F172A; margin-top:2px;">${stop.title}</div>
              <div style="font-size:11.5px; color:#64748B; margin-top:2px;">${stop.jpName}</div>
            </div>`
          );
      });

      if (latlngs.length >= 2) {
        L.polyline(latlngs, {
          color: '#2563EB',
          weight: 3,
          opacity: 0.75,
          dashArray: '6, 8',
        }).addTo(map);
        map.fitBounds(L.latLngBounds(latlngs), { padding: [28, 28], maxZoom: 15, animate: false });
      } else if (latlngs.length === 1) {
        map.setView(latlngs[0], 14, { animate: false });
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
  }, [day, stopsKey]);

  return (
    <div
      ref={containerRef}
      className="w-full h-[215px] rounded-xl overflow-hidden border border-slate-200 z-0 relative bg-slate-100"
    />
  );
}

export function DayRouteMap({ day, stops }) {
  const validStops = stops.filter((s) => Array.isArray(s.coords) && s.coords.length === 2);

  const googleRouteUrl =
    validStops.length >= 2
      ? `https://www.google.com/maps/dir/${validStops
          .map((s) => encodeURIComponent(s.jpName))
          .join('/')}`
      : validStops.length === 1
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(validStops[0].jpName)}`
      : 'https://www.google.com/maps/';

  return (
    <div className="rounded-2xl bg-white p-3.5 shadow-sm border border-slate-200/70 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[14px] font-extrabold text-slate-900">
          🗺️ Day {day} 동선 핀 지도 ({validStops.length}개 스폿)
        </span>
        <span className="text-[11.5px] font-semibold text-slate-500">핀 터치 시 장소 확인</span>
      </div>

      <MapErrorBoundary>
        <LeafletCanvas day={day} validStops={validStops} />
      </MapErrorBoundary>

      <a
        href={googleRouteUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2.5 text-[14px] font-bold text-white hover:bg-slate-800 active:scale-[0.98] transition"
      >
        <Navigation className="w-4 h-4 shrink-0 text-blue-300" />
        <span>Day {day} 전체 동선 구글맵에서 열기</span>
      </a>
    </div>
  );
}
