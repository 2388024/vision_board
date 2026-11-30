import { useEffect, useRef, type ReactNode, type PointerEvent as RPointerEvent } from 'react';
import { RotateCw } from 'lucide-react';
import type { BoardElement } from '../types';

type Corner = 'nw' | 'ne' | 'se' | 'sw';
type Side = 'e' | 'w';
type Handle = Corner | Side;

const SIGNS: Record<Handle, [number, number]> = {
  nw: [-1, -1],
  ne: [1, -1],
  se: [1, 1],
  sw: [-1, 1],
  e: [1, 0],
  w: [-1, 0],
};

const MIN = 24;
const rad = (d: number) => (d * Math.PI) / 180;
const rot = (x: number, y: number, a: number) => ({
  x: x * Math.cos(a) - y * Math.sin(a),
  y: x * Math.sin(a) + y * Math.cos(a),
});

interface Props {
  el: BoardElement;
  selected: boolean;
  editing?: boolean;
  lockAspect: boolean;
  onSelect: (id: string) => void;
  onChange: (id: string, patch: Partial<BoardElement>) => void;
  onDoubleClick?: () => void;
  children: ReactNode;
}

export default function Transformable({ el, selected, editing, lockAspect, onSelect, onChange, onDoubleClick, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const pending = useRef<Partial<BoardElement> | null>(null);
  const frame = useRef(0);
  const isText = el.type === 'text';

  // rAF-batched updates keep dragging buttery smooth
  const push = (patch: Partial<BoardElement>) => {
    pending.current = { ...pending.current, ...patch };
    if (!frame.current) {
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        if (pending.current) onChange(el.id, pending.current);
        pending.current = null;
      });
    }
  };

  // Text boxes are auto-height: keep the stored height in sync for resize math.
  useEffect(() => {
    if (!isText || !ref.current) return;
    const node = ref.current;
    const ro = new ResizeObserver(() => {
      const h = node.offsetHeight;
      if (Math.abs(h - el.height) > 1) onChange(el.id, { height: h });
    });
    ro.observe(node);
    return () => ro.disconnect();
  }, [isText, el.id, el.height, onChange]);

  const track = (e: RPointerEvent, move: (ev: PointerEvent) => void) => {
    e.preventDefault();
    e.stopPropagation();
    const onMove = (ev: PointerEvent) => move(ev);
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.body.classList.remove('is-transforming');
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    document.body.classList.add('is-transforming');
  };

  const center = () => {
    const r = ref.current!.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  const startDrag = (e: RPointerEvent) => {
    if (e.button !== 0 || editing) return;
    onSelect(el.id);
    const sx = e.clientX;
    const sy = e.clientY;
    const x0 = el.x;
    const y0 = el.y;
    track(e, (ev) => push({ x: x0 + ev.clientX - sx, y: y0 + ev.clientY - sy }));
  };

  const startResize = (e: RPointerEvent, h: Handle) => {
    const [sx, sy] = SIGNS[h];
    const a = rad(el.rotation);
    const c0 = center();
    const w0 = el.width;
    const h0 = el.height;
    const x0 = el.x;
    const y0 = el.y;
    const f0 = el.type === 'text' ? el.fontSize : 0;
    // the anchor (opposite corner / side) stays fixed in screen space
    const anchorLocal = { x: (-sx * w0) / 2, y: sy === 0 ? 0 : (-sy * h0) / 2 };
    const ar = rot(anchorLocal.x, anchorLocal.y, a);
    const anchor = { x: c0.x + ar.x, y: c0.y + ar.y };

    track(e, (ev) => {
      const d = rot(ev.clientX - anchor.x, ev.clientY - anchor.y, -a);
      let w: number;
      let hh: number;
      const keep = isText ? sy !== 0 : lockAspect !== ev.shiftKey;
      if (sy === 0) {
        w = Math.max(MIN * 2, d.x * sx);
        hh = h0;
      } else if (keep) {
        const s = Math.max(MIN / Math.min(w0, h0), (d.x * sx * w0 + d.y * sy * h0) / (w0 * w0 + h0 * h0));
        w = w0 * s;
        hh = h0 * s;
      } else {
        w = Math.max(MIN, d.x * sx);
        hh = Math.max(MIN, d.y * sy);
      }
      // new center = anchor + rotated half-diagonal toward the dragged handle
      const half = rot((sx * w) / 2, sy === 0 ? 0 : (sy * hh) / 2, a);
      const nc = { x: anchor.x + half.x, y: anchor.y + half.y };
      const patch: Partial<BoardElement> = {
        width: w,
        height: hh,
        x: x0 + (nc.x - c0.x) - (w - w0) / 2,
        y: y0 + (nc.y - c0.y) - (hh - h0) / 2,
      };
      if (isText && sy !== 0) (patch as { fontSize?: number }).fontSize = Math.max(8, Math.round(f0 * (w / w0) * 10) / 10);
      push(patch);
    });
  };

  const startRotate = (e: RPointerEvent) => {
    const c = center();
    const a0 = Math.atan2(e.clientY - c.y, e.clientX - c.x);
    const r0 = el.rotation;
    track(e, (ev) => {
      const a = Math.atan2(ev.clientY - c.y, ev.clientX - c.x);
      let r = r0 + ((a - a0) * 180) / Math.PI;
      r = ((r + 540) % 360) - 180;
      if (ev.shiftKey) r = Math.round(r / 15) * 15;
      else if (Math.abs(r) < 2) r = 0; // gentle snap to straight
      push({ rotation: r });
    });
  };

  const handles: Handle[] = isText ? ['nw', 'ne', 'se', 'sw', 'e', 'w'] : ['nw', 'ne', 'se', 'sw'];

  return (
    <div
      ref={ref}
      className={`absolute select-none ${editing ? 'cursor-text' : 'cursor-grab active:cursor-grabbing'}`}
      style={{
        left: el.x,
        top: el.y,
        width: el.width,
        height: isText ? 'auto' : el.height,
        minHeight: isText ? 40 : undefined,
        transform: `rotate(${el.rotation}deg)`,
        zIndex: el.z,
        touchAction: 'none',
      }}
      onPointerDown={startDrag}
      onDoubleClick={onDoubleClick}
      data-element={el.id}
    >
      {children}
      {selected && (
        <>
          <div data-ui className="pointer-events-none absolute -inset-[3px] rounded-[3px] border-[1.5px] border-accent" />
          {handles.map((h) => {
            const [sx, sy] = SIGNS[h];
            const side = sy === 0;
            return (
              <div
                key={h}
                data-ui
                onPointerDown={(e) => startResize(e, h)}
                className={`absolute z-10 border-[1.5px] border-accent bg-white shadow-sm transition-transform hover:scale-125 ${
                  side ? 'h-6 w-2.5 rounded-full' : 'h-3.5 w-3.5 rounded-full'
                }`}
                style={{
                  left: sx < 0 ? 0 : '100%',
                  top: side ? '50%' : sy < 0 ? 0 : '100%',
                  translate: '-50% -50%',
                  cursor: side ? 'ew-resize' : (sx === sy ? 'nwse-resize' : 'nesw-resize'),
                  touchAction: 'none',
                }}
              />
            );
          })}
          <div data-ui className="absolute bottom-full left-1/2 flex -translate-x-1/2 flex-col items-center" style={{ marginBottom: 3 }}>
            <button
              type="button"
              aria-label="Rotate"
              title="Rotate (Shift to snap)"
              onPointerDown={startRotate}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-ui-border bg-ui-bg text-ui-fg shadow-md backdrop-blur transition-colors hover:text-accent"
              style={{ cursor: 'grab', touchAction: 'none' }}
            >
              <RotateCw size={14} />
            </button>
            <div className="h-4 w-px bg-accent" />
          </div>
        </>
      )}
    </div>
  );
}
