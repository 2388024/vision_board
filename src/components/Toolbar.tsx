import { useState, type ReactNode } from 'react';
import { Download, ImagePlus, Loader2, MoreHorizontal, Palette, RotateCcw, Smile, Trash, Type } from 'lucide-react';

interface Props {
  stickersOpen: boolean;
  themeOpen: boolean;
  exporting: boolean;
  onImages: (files: File[]) => void;
  onText: () => void;
  onStickers: () => void;
  onTheme: () => void;
  onExport: () => void;
  onReset: () => void;
  onClear: () => void;
}

const Tool = ({ active, onClick, label, children }: { active?: boolean; onClick?: () => void; label: string; children: ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-all active:scale-95 ${
      active ? 'bg-accent text-white shadow-sm' : 'hover-soft text-ui-fg'
    }`}
  >
    {children}
    <span className="hidden md:inline">{label}</span>
  </button>
);

export default function Toolbar(p: Props) {
  const [menu, setMenu] = useState(false);
  const [armed, setArmed] = useState<'reset' | 'clear' | null>(null);
  const closeMenu = () => {
    setMenu(false);
    setArmed(null);
  };
  return (
    <header data-ui className="pointer-events-none fixed inset-x-0 top-0 z-[1150] flex items-start justify-between gap-3 p-4" onPointerDown={(e) => e.stopPropagation()}>
      <div className="pointer-events-auto hidden items-center gap-2 rounded-2xl border border-ui-border bg-ui-bg px-4 py-2.5 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] backdrop-blur-xl sm:flex">
        <span className="font-serif text-lg italic leading-none text-ui-fg">vision</span>
        <span className="font-hand text-xl leading-none text-accent">board</span>
      </div>

      <nav className="pointer-events-auto flex items-center gap-0.5 rounded-2xl border border-ui-border bg-ui-bg p-1.5 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] backdrop-blur-xl">
        <label className="hover-soft flex h-9 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-medium text-ui-fg transition-all active:scale-95">
          <ImagePlus size={16} />
          <span className="hidden md:inline">Image</span>
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              if (files.length) p.onImages(files);
              e.target.value = '';
            }}
          />
        </label>
        <Tool label="Text" onClick={p.onText}>
          <Type size={16} />
        </Tool>
        <Tool label="Stickers" active={p.stickersOpen} onClick={p.onStickers}>
          <Smile size={16} />
        </Tool>
        <Tool label="Theme" active={p.themeOpen} onClick={p.onTheme}>
          <Palette size={16} />
        </Tool>
      </nav>

      <div className="pointer-events-auto relative flex items-center gap-1 rounded-2xl border border-ui-border bg-ui-bg p-1.5 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] backdrop-blur-xl">
        <button
          type="button"
          onClick={p.onExport}
          disabled={p.exporting}
          className="flex h-9 items-center gap-2 rounded-xl bg-accent px-3.5 text-sm font-medium text-white shadow-sm transition-all hover:brightness-110 active:scale-95 disabled:opacity-70"
        >
          {p.exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
          <span className="hidden md:inline">Export PNG</span>
        </button>
        <button type="button" aria-label="More" onClick={() => (menu ? closeMenu() : setMenu(true))} className="hover-soft flex h-9 w-9 items-center justify-center rounded-xl text-ui-fg">
          <MoreHorizontal size={16} />
        </button>
        {menu && (
          <div className="animate-pop absolute right-0 top-full mt-2 w-56 rounded-xl border border-ui-border bg-ui-bg p-1 shadow-xl backdrop-blur-xl" onMouseLeave={closeMenu}>
            <button
              type="button"
              className="hover-soft flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-ui-fg"
              onClick={() => {
                if (armed !== 'reset') return setArmed('reset');
                closeMenu();
                p.onReset();
              }}
            >
              <RotateCcw size={14} /> {armed === 'reset' ? 'Click again to replace board' : 'Restore example'}
            </button>
            <button
              type="button"
              className="hover-soft flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-500"
              onClick={() => {
                if (armed !== 'clear') return setArmed('clear');
                closeMenu();
                p.onClear();
              }}
            >
              <Trash size={14} /> {armed === 'clear' ? 'Click again to clear all' : 'Clear board'}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
