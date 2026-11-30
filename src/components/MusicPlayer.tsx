import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Music2, Pause, Play, SkipBack, SkipForward, Upload, Volume1, Volume2, VolumeX } from 'lucide-react';
import { AmbientEngine, SYNTH_TRACKS } from '../lib/ambient';

type Track = { kind: 'synth'; id: string; title: string; mood: string } | { kind: 'file'; id: string; title: string; mood: string; url: string };

const VOL_KEY = 'vision-board:volume';

export default function MusicPlayer() {
  const engine = useRef<AmbientEngine>();
  if (!engine.current) engine.current = new AmbientEngine();
  const audio = useRef<HTMLAudioElement>(null);

  const [tracks, setTracks] = useState<Track[]>(() => SYNTH_TRACKS.map((t) => ({ kind: 'synth', ...t })));
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const [volume, setVolume] = useState(() => {
    try {
      const v = Number(localStorage.getItem(VOL_KEY));
      return Number.isFinite(v) && v > 0 ? v : 0.6;
    } catch {
      return 0.6;
    }
  });

  useEffect(() => {
    engine.current!.setVolume(volume);
    try {
      localStorage.setItem(VOL_KEY, String(volume));
    } catch {
      /* ignore */
    }
  }, [volume]);

  const start = (i: number) => {
    const t = tracks[i];
    const el = audio.current!;
    el.pause();
    if (t.kind === 'synth') {
      engine.current!.playSynth(SYNTH_TRACKS.find((s) => s.id === t.id)!);
    } else {
      engine.current!.attachMedia(el);
      el.src = t.url;
      void el.play();
    }
    setIndex(i);
    setPlaying(true);
  };

  const stop = () => {
    engine.current!.stop();
    audio.current?.pause();
    setPlaying(false);
  };

  const toggle = () => (playing ? stop() : start(index));
  const step = (d: number) => {
    const i = (index + d + tracks.length) % tracks.length;
    if (playing) start(i);
    else setIndex(i);
  };

  useEffect(() => () => engine.current?.stop(), []);

  const onUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    const track: Track = { kind: 'file', id: url, title: file.name.replace(/\.[^.]+$/, ''), mood: 'your upload', url };
    setTracks((ts) => [...ts, track]);
    // play it immediately
    setTimeout(() => {
      const el = audio.current!;
      engine.current!.attachMedia(el);
      el.src = url;
      void el.play();
      setIndex(tracks.length);
      setPlaying(true);
    });
  };

  const cur = tracks[index];
  const VolIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div data-ui className="fixed bottom-4 right-4 z-[1200]" onPointerDown={(e) => e.stopPropagation()}>
      <audio ref={audio} loop crossOrigin="anonymous" />
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group flex h-11 items-center gap-2.5 rounded-full border border-ui-border bg-ui-bg pl-1.5 pr-4 text-ui-fg shadow-[0_8px_24px_-8px_rgba(0,0,0,0.3)] backdrop-blur-xl transition-all hover:shadow-lg"
          aria-label="Open music player"
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white"
            onClick={(e) => {
              e.stopPropagation();
              toggle();
            }}
          >
            {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}
          </span>
          <Bars playing={playing} />
          <span className="max-w-[120px] truncate text-xs font-medium">{cur.title}</span>
        </button>
      ) : (
        <div className="animate-pop w-[264px] rounded-2xl border border-ui-border bg-ui-bg p-3.5 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.35)] backdrop-blur-xl">
          <div className="flex items-start gap-3">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-accent text-white">
              <Music2 size={18} className={playing ? 'animate-[spin_6s_linear_infinite]' : ''} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ui-fg">{cur.title}</p>
              <p className="truncate text-xs text-ui-muted">{cur.mood}</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Minimize player" className="hover-soft rounded-lg p-1 text-ui-muted">
              <ChevronDown size={16} />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-center gap-3">
            <button type="button" onClick={() => step(-1)} aria-label="Previous track" className="hover-soft rounded-full p-2 text-ui-fg">
              <SkipBack size={16} fill="currentColor" />
            </button>
            <button
              type="button"
              onClick={toggle}
              aria-label={playing ? 'Pause' : 'Play'}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white shadow-md transition-transform hover:scale-105 active:scale-95"
            >
              {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next track" className="hover-soft rounded-full p-2 text-ui-fg">
              <SkipForward size={16} fill="currentColor" />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button type="button" onClick={() => setVolume(volume ? 0 : 0.6)} aria-label="Mute" className="text-ui-muted hover:text-ui-fg">
              <VolIcon size={15} />
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="range flex-1"
              style={{ ['--fill' as string]: `${volume * 100}%` }}
              aria-label="Volume"
            />
          </div>

          <div className="mt-3 space-y-0.5 border-t border-ui-border pt-2">
            {tracks.map((t, i) => (
              <button
                key={t.id}
                type="button"
                onClick={() => start(i)}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors ${
                  i === index ? 'bg-soft text-ui-fg' : 'hover-soft text-ui-muted'
                }`}
              >
                {i === index && playing ? <Bars playing small /> : <span className="w-3 text-center opacity-60">{i + 1}</span>}
                <span className="flex-1 truncate">{t.title}</span>
              </button>
            ))}
            <label className="hover-soft flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-ui-muted">
              <Upload size={12} />
              Upload your own .mp3
              <input
                type="file"
                accept="audio/*,.mp3"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUpload(f);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

function Bars({ playing, small }: { playing: boolean; small?: boolean }) {
  return (
    <span className={`flex items-end gap-[2px] ${small ? 'h-2.5 w-3' : 'h-3.5 w-4'}`}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full bg-accent ${playing ? 'animate-eq' : ''}`}
          style={{ height: playing ? undefined : '30%', animationDelay: `${i * 0.18}s` }}
        />
      ))}
    </span>
  );
}
