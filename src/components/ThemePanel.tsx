import { Check, ImagePlus, X } from 'lucide-react';
import { THEMES } from '../data/themes';
import type { CustomBackground } from '../types';

interface Props {
  open: boolean;
  themeId: string;
  customBg: CustomBackground | null;
  onClose: () => void;
  onTheme: (id: string) => void;
  onCustomBg: (bg: CustomBackground | null) => void;
  onBgImage: (file: File) => void;
}

export default function ThemePanel({ open, themeId, customBg, onClose, onTheme, onCustomBg, onBgImage }: Props) {
  return (
    <aside
      data-ui
      onPointerDown={(e) => e.stopPropagation()}
      className={`fixed right-4 top-20 z-[1100] w-[280px] rounded-2xl border border-ui-border bg-ui-bg p-4 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.3)] backdrop-blur-xl transition-all duration-300 ease-out ${
        open ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-6 opacity-0'
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ui-fg">Background & theme</h2>
        <button type="button" onClick={onClose} aria-label="Close themes" className="hover-soft rounded-lg p-1.5 text-ui-muted">
          <X size={16} />
        </button>
      </div>
      <div className="space-y-1.5">
        {THEMES.map((t) => {
          const active = t.id === themeId && !customBg;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onTheme(t.id)}
              className={`flex w-full items-center gap-3 rounded-xl p-1.5 pr-3 text-left transition-colors ${active ? 'bg-soft' : 'hover-soft'}`}
            >
              <span className="h-9 w-12 shrink-0 rounded-lg border border-black/10 shadow-inner" style={{ background: t.swatch }} />
              <span className="flex-1 text-sm text-ui-fg">{t.name}</span>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.vars.accent }} />
              {active && <Check size={14} className="text-accent" />}
            </button>
          );
        })}
      </div>
      <div className="mt-4 border-t border-ui-border pt-3">
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-ui-muted">Custom</p>
        <div className="flex gap-2">
          <label className={`hover-soft flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-ui-border px-3 py-2 text-sm text-ui-fg ${customBg?.kind === 'color' ? 'ring-2 ring-accent' : ''}`}>
            <span className="relative h-5 w-5 overflow-hidden rounded-full border border-black/10" style={{ background: customBg?.kind === 'color' ? customBg.value : 'conic-gradient(#fde2e4,#dfe7fd,#e2ece9,#fff3a8,#fde2e4)' }}>
              <input
                type="color"
                className="absolute inset-0 cursor-pointer opacity-0"
                value={customBg?.kind === 'color' ? customBg.value : '#f4efe6'}
                onChange={(e) => onCustomBg({ kind: 'color', value: e.target.value })}
              />
            </span>
            Color
          </label>
          <label className={`hover-soft flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-ui-border px-3 py-2 text-sm text-ui-fg ${customBg?.kind === 'image' ? 'ring-2 ring-accent' : ''}`}>
            <ImagePlus size={16} className="text-ui-muted" />
            Image
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onBgImage(f);
                e.target.value = '';
              }}
            />
          </label>
        </div>
        {customBg && (
          <button type="button" onClick={() => onCustomBg(null)} className="mt-2 text-xs text-ui-muted underline-offset-2 hover:text-ui-fg hover:underline">
            Remove custom background
          </button>
        )}
      </div>
    </aside>
  );
}
