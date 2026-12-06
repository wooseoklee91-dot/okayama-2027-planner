import { Copy, MapPin } from 'lucide-react';

export function PlaceActions({ jpName, onCopy, compact = false }) {
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(jpName)}`;

  return (
    <div className={`grid grid-cols-2 gap-2.5 ${compact ? 'mt-2.5' : 'mt-3.5 pt-3 border-t border-slate-100'}`}>
      <button
        type="button"
        onClick={() => onCopy(jpName)}
        className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2.5 text-[14px] font-semibold text-slate-800 active:scale-[0.98] hover:bg-slate-200 transition cursor-pointer"
      >
        <Copy className="w-4 h-4 shrink-0 text-slate-600" />
        <span className="truncate">일본어 복사</span>
      </button>
      <a
        href={mapUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2.5 text-[14px] font-semibold text-white active:scale-[0.98] hover:bg-blue-700 transition"
      >
        <MapPin className="w-4 h-4 shrink-0" />
        <span className="truncate">구글맵 열기</span>
      </a>
    </div>
  );
}
