import { useEffect, useRef, useState } from 'react';
import { Headphones, Pause, Play, RotateCcw, RotateCw, Sparkles, Square } from 'lucide-react';
import {
  buildStoryNarrationText,
  formatAudioTime,
  pickBestBrowserVoice,
} from '../utils/audioNarration';

const RATE_STORAGE_KEY = 'okayama2027_story_audio_rate';
const RATES = [
  { value: 0.85, label: '0.85x 천천히' },
  { value: 1.0, label: '1.0x' },
  { value: 1.15, label: '1.15x' },
  { value: 1.3, label: '1.3x' },
];

export function StoryAudioPlayer({ guide, isActive, onActivate, onDeactivate }) {
  const [rate, setRate] = useState(() => {
    try {
      const saved = parseFloat(localStorage.getItem(RATE_STORAGE_KEY));
      if (RATES.some((r) => r.value === saved)) return saved;
    } catch {
      // ignore
    }
    return 1.0;
  });
  const [mode, setMode] = useState('mp3'); // 'mp3' | 'fallback'
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(RATE_STORAGE_KEY, String(rate));
    } catch {
      // ignore
    }
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  const stopAll = () => {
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
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  };

  const startFallbackSpeech = (speechRate) => {
    setMode('fallback');
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setPlaying(false);
        return;
      }
      window.speechSynthesis.cancel();
      const text = buildStoryNarrationText(guide);
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ko-KR';
      utter.rate = speechRate;
      const voice = pickBestBrowserVoice('ko');
      if (voice) utter.voice = voice;
      utter.onstart = () => setPlaying(true);
      utter.onend = () => setPlaying(false);
      utter.onerror = () => setPlaying(false);
      window.speechSynthesis.speak(utter);
    } catch {
      setPlaying(false);
    }
  };

  useEffect(() => {
    if (!isActive) {
      stopAll();
      return;
    }

    let cancelled = false;
    setMode('mp3');
    setCurrentTime(0);
    setDuration(0);

    const audio = new Audio(`./audio/stories/${guide.id}.mp3`);
    audio.playbackRate = rate;
    audioRef.current = audio;

    audio.addEventListener('loadedmetadata', () => {
      if (!cancelled) setDuration(audio.duration || 0);
    });
    audio.addEventListener('timeupdate', () => {
      if (!cancelled) setCurrentTime(audio.currentTime || 0);
    });
    audio.addEventListener('ended', () => {
      if (!cancelled) setPlaying(false);
    });
    audio.addEventListener('error', () => {
      if (!cancelled) {
        audioRef.current = null;
        startFallbackSpeech(rate);
      }
    });

    audio
      .play()
      .then(() => {
        if (!cancelled) setPlaying(true);
      })
      .catch(() => {
        if (!cancelled) {
          audioRef.current = null;
          startFallbackSpeech(rate);
        }
      });

    return () => {
      cancelled = true;
      stopAll();
    };
  }, [isActive, guide.id]);

  const togglePlayPause = () => {
    if (mode === 'mp3' && audioRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        audioRef.current
          .play()
          .then(() => setPlaying(true))
          .catch(() => startFallbackSpeech(rate));
      }
      return;
    }
    if (mode === 'fallback' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (playing) {
        window.speechSynthesis.cancel();
        setPlaying(false);
      } else {
        startFallbackSpeech(rate);
      }
    }
  };

  const seekBy = (delta) => {
    if (mode !== 'mp3' || !audioRef.current) return;
    const next = Math.max(0, Math.min(duration || 0, (audioRef.current.currentTime || 0) + delta));
    audioRef.current.currentTime = next;
    setCurrentTime(next);
  };

  const handleSliderChange = (e) => {
    if (mode !== 'mp3' || !audioRef.current) return;
    const next = Number(e.target.value);
    audioRef.current.currentTime = next;
    setCurrentTime(next);
  };

  if (!isActive) {
    return (
      <button
        type="button"
        onClick={() => onActivate(guide.id)}
        className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100 px-3 py-2 text-[12.5px] font-extrabold transition cursor-pointer"
      >
        <Headphones className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
        <span>🎧 오디오 가이드 듣기</span>
        <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10.5px] font-bold text-white">
          <Sparkles className="w-2.5 h-2.5" />
          Gemini AI
        </span>
      </button>
    );
  }

  return (
    <div className="w-full rounded-2xl bg-slate-900 text-white p-3.5 space-y-2.5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-[11.5px] font-bold text-emerald-300">
          {mode === 'mp3' ? '✨ Gemini AI 성우 (Aoede) 재생 중' : '기기 기본 음성 (정제 대본)'}
        </span>
        <button
          type="button"
          onClick={() => {
            stopAll();
            onDeactivate();
          }}
          className="inline-flex items-center gap-1 rounded-lg bg-rose-600 hover:bg-rose-700 px-2.5 py-1 text-[11.5px] font-bold text-white cursor-pointer"
        >
          <Square className="w-3 h-3 fill-current" />
          <span>정지</span>
        </button>
      </div>

      {mode === 'mp3' && (
        <div className="space-y-1">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.5}
            value={Math.min(currentTime, duration || 100)}
            onChange={handleSliderChange}
            aria-label="오디오 진행률"
            className="w-full accent-emerald-400 cursor-pointer h-1.5"
          />
          <div className="flex justify-between text-[11px] font-semibold text-slate-300 tabular-nums">
            <span>{formatAudioTime(currentTime)}</span>
            <span>{formatAudioTime(duration)}</span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {mode === 'mp3' && (
            <button
              type="button"
              onClick={() => seekBy(-10)}
              className="inline-flex items-center gap-0.5 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-[11.5px] font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>-10초</span>
            </button>
          )}
          <button
            type="button"
            onClick={togglePlayPause}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-1.5 text-[12px] font-extrabold cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{playing ? '일시정지' : '재생'}</span>
          </button>
          {mode === 'mp3' && (
            <button
              type="button"
              onClick={() => seekBy(10)}
              className="inline-flex items-center gap-0.5 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-[11.5px] font-bold cursor-pointer"
            >
              <span>+10초</span>
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          {RATES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRate(r.value)}
              className={`rounded-lg px-2 py-1 text-[11px] font-bold transition cursor-pointer ${
                rate === r.value
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-white/10 text-slate-200 hover:bg-white/20'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
