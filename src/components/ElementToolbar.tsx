import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowUpToLine,
  Copy,
  Highlighter,
  ImagePlus,
  Minus,
  Plus,
  Trash2,
  Type,
} from 'lucide-react';
import type { BoardElement, FontFamily, FrameStyle, ImageElementData, TextElementData } from '../types';

const TEXT_COLORS = ['#1f1f1f', '#ffffff', '#6b4f3a', '#c2416b', '#3d6fc4', '#2e7d4f', '#8a5cd6', '#e08a2e'];
const HIGHLIGHTS = ['transparent', '#fff3a8', '#ffd6e3', '#d4f0e2', '#dbe7ff', '#ffffff', '#1f1f1f'];
const FRAMES: { id: FrameStyle; label: string }[] = [
  { id: 'none', label: 'Clean' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'shadow', label: 'Shadow' },
  { id: 'polaroid', label: 'Polaroid' },
];
const FONTS: { id: FontFamily; label: string; cls: string }[] = [
  { id: 'sans', label: 'Sans', cls: 'font-sans' },
  { id: 'serif', label: 'Serif', cls: 'font-serif' },
  { id: 'hand', label: 'Hand', cls: 'font-hand text-[17px]' },
];

interface Props {
  el: BoardElement;
  onChange: (patch: Partial<BoardElement>) => void;
  onFront: () => void;
  onBack: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onPickPhoto: () => void;
}

const Btn = ({ active, title, onClick, children }: { active?: boolean; title: string; onClick: () => void; children: ReactNode }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    onClick={onClick}
    className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-1.5 text-sm transition-colors ${
      active ? 'bg-accent text-white' : 'text-ui-fg hover-soft'
    }`}
  >
    {children}
  </button>
);

const Divider = () => <div className="mx-1 h-5 w-px bg-ui-border" />;

function Swatches({ colors, value, onPick, allowNone }: { colors: string[]; value: string; onPick: (c: string) => void; allowNone?: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          title={c === 'transparent' ? 'None' : c}
          onClick={() => onPick(c)}
          className={`relative h-6 w-6 rounded-full border border-black/10 transition-transform hover:scale-110 ${
            value === c ? 'ring-2 ring-accent ring-offset-1' : ''
          }`}
          style={{ background: c === 'transparent' ? '#fff' : c }}
        >
          {c === 'transparent' && allowNone && <span className="absolute inset-0 m-auto block h-px w-5 rotate-45 bg-red-400" />}
        </button>
      ))}
      <label title="Custom color" className="relative h-6 w-6 cursor-pointer overflow-hidden rounded-full border border-black/10 bg-[conic-gradient(red,yellow,lime,aqua,blue,magenta,red)]">
        <input type="color" className="absolute inset-0 cursor-pointer opacity-0" value={value.startsWith('#') ? value : '#000000'} onChange={(e) => onPick(e.target.value)} />
      </label>
    </div>
  );
}

function TextControls({ el, onChange }: { el: TextElementData; onChange: (p: Partial<TextElementData>) => void }) {
  const [pop, setPop] = useState<'color' | 'highlight' | null>(null);
  const setSize = (s: number) => onChange({ fontSize: Math.max(8, Math.min(160, Math.round(s))) });
  return (
    <>
      <div className="flex rounded-lg bg-soft p-0.5">
        {FONTS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onChange({ fontFamily: f.id })}
            className={`h-7 rounded-md px-2.5 text-sm transition-colors ${f.cls} ${
              el.fontFamily === f.id ? 'bg-ui-bg text-ui-fg shadow-sm' : 'text-ui-muted hover:text-ui-fg'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <Divider />
      <Btn title="Smaller" onClick={() => setSize(el.fontSize - 2)}>
        <Minus size={14} />
      </Btn>
      <input
        type="number"
        value={Math.round(el.fontSize)}
        onChange={(e) => setSize(Number(e.target.value) || el.fontSize)}
        className="h-7 w-11 rounded-md bg-transparent text-center text-sm text-ui-fg outline-none [appearance:textfield] focus:bg-soft [&::-webkit-inner-spin-button]:appearance-none"
        aria-label="Font size"
      />
      <Btn title="Larger" onClick={() => setSize(el.fontSize + 2)}>
        <Plus size={14} />
      </Btn>
      <Divider />
      <div className="relative">
        <Btn title="Text color" active={pop === 'color'} onClick={() => setPop(pop === 'color' ? null : 'color')}>
          <span className="flex flex-col items-center leading-none">
            <Type size={14} />
            <span className="mt-0.5 h-1 w-4 rounded-full border border-black/10" style={{ background: el.color || 'currentColor' }} />
          </span>
        </Btn>
        <div className="relative">
          <Popover open={pop === 'color'}>
            <Swatches colors={TEXT_COLORS} value={el.color} onPick={(c) => onChange({ color: c })} />
          </Popover>
        </div>
      </div>
      <div className="relative">
        <Btn title="Highlight" active={pop === 'highlight'} onClick={() => setPop(pop === 'highlight' ? null : 'highlight')}>
          <span className="flex flex-col items-center leading-none">
            <Highlighter size={14} />
            <span className="mt-0.5 h-1 w-4 rounded-full border border-black/10" style={{ background: el.highlight === 'transparent' ? 'transparent' : el.highlight }} />
          </span>
        </Btn>
        <div className="relative">
          <Popover open={pop === 'highlight'}>
            <Swatches colors={HIGHLIGHTS} value={el.highlight} onPick={(c) => onChange({ highlight: c })} allowNone />
          </Popover>
        </div>
      </div>
      <Divider />
      <Btn title="Align left" active={el.align === 'left'} onClick={() => onChange({ align: 'left' })}>
        <AlignLeft size={15} />
      </Btn>
      <Btn title="Align center" active={el.align === 'center'} onClick={() => onChange({ align: 'center' })}>
        <AlignCenter size={15} />
      </Btn>
      <Btn title="Align right" active={el.align === 'right'} onClick={() => onChange({ align: 'right' })}>
        <AlignRight size={15} />
      </Btn>
    </>
  );
}

function Popover({ open, children }: { open: boolean; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="animate-pop absolute left-1/2 top-2 z-50 -translate-x-1/2 rounded-xl border border-ui-border bg-ui-bg p-2.5 shadow-xl backdrop-blur-xl">
      {children}
    </div>
  );
}

function ImageControls({ el, onChange, onPickPhoto }: { el: ImageElementData; onChange: (p: Partial<ImageElementData>) => void; onPickPhoto: () => void }) {
  return (
    <>
      <Btn title={el.src ? 'Replace photo' : 'Add photo'} onClick={onPickPhoto}>
        <span className="flex items-center gap-1.5 px-1 text-xs font-medium">
          <ImagePlus size={15} /> {el.src ? 'Replace' : 'Add photo'}
        </span>
      </Btn>
      <Divider />
      <div className="flex rounded-lg bg-soft p-0.5">
        {FRAMES.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onChange({ frame: f.id })}
            className={`h-7 rounded-md px-2.5 text-xs font-medium transition-colors ${
              el.frame === f.id ? 'bg-ui-bg text-ui-fg shadow-sm' : 'text-ui-muted hover:text-ui-fg'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {el.frame === 'polaroid' && (
        <input
          value={el.caption ?? ''}
          onChange={(e) => onChange({ caption: e.target.value })}
          onKeyDown={(e) => e.stopPropagation()}
          placeholder="caption…"
          className="ml-1 h-7 w-28 rounded-md bg-soft px-2 font-hand text-[16px] text-ui-fg outline-none placeholder:text-ui-muted "
        />
      )}
    </>
  );
}

export default function ElementToolbar({ el, onChange, onFront, onBack, onDuplicate, onDelete, onPickPhoto }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const node = document.querySelector(`[data-element="${el.id}"]`);
    const bar = ref.current;
    if (!node || !bar) return;
    const r = node.getBoundingClientRect();
    const bw = bar.offsetWidth;
    const bh = bar.offsetHeight;
    let top = r.top - bh - 52; // clear the rotate handle
    if (top < 68) top = Math.min(window.innerHeight - bh - 90, r.bottom + 18);
    const left = Math.max(12, Math.min(window.innerWidth - bw - 12, r.left + r.width / 2 - bw / 2));
    setPos((p) => (p && Math.abs(p.left - left) < 0.5 && Math.abs(p.top - top) < 0.5 ? p : { left, top }));
  });

  return (
    <div
      ref={ref}
      data-ui
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed z-[1000] flex items-center gap-0.5 rounded-2xl border border-ui-border bg-ui-bg p-1.5 shadow-[0_10px_30px_-8px_rgba(0,0,0,0.25)] backdrop-blur-xl transition-opacity"
      style={{ left: pos?.left ?? -9999, top: pos?.top ?? -9999, opacity: pos ? 1 : 0 }}
    >
      {el.type === 'text' && <TextControls el={el} onChange={onChange} />}
      {el.type === 'image' && <ImageControls el={el} onChange={onChange} onPickPhoto={onPickPhoto} />}
      {el.type !== 'sticker' && <Divider />}
      <Btn title="Bring to front" onClick={onFront}>
        <ArrowUpToLine size={15} />
      </Btn>
      <Btn title="Send to back" onClick={onBack}>
        <ArrowDownToLine size={15} />
      </Btn>
      <Btn title="Duplicate" onClick={onDuplicate}>
        <Copy size={15} />
      </Btn>
      <Btn title="Delete" onClick={onDelete}>
        <Trash2 size={15} className="text-rose-500" />
      </Btn>
    </div>
  );
}
