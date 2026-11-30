import { X } from 'lucide-react';
import { STICKERS, StickerSvg } from '../data/stickers';

export const STICKER_MIME = 'application/x-vision-sticker';

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (stickerId: string) => void;
}

export default function StickerDrawer({ open, onClose, onAdd }: Props) {
  return (
    <aside
      data-ui
      onPointerDown={(e) => e.stopPropagation()}
      className={`fixed left-4 top-20 z-[1100] w-[260px] rounded-2xl border border-ui-border bg-ui-bg p-4 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.3)] backdrop-blur-xl transition-all duration-300 ease-out ${
        open ? 'translate-x-0 opacity-100' : 'pointer-events-none -translate-x-6 opacity-0'
      }`}
      style={{ maxHeight: 'calc(100vh - 180px)' }}
    >
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-ui-fg">Stickers</h2>
          <p className="text-xs text-ui-muted">Click or drag onto the board</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close stickers" className="hover-soft rounded-lg p-1.5 text-ui-muted">
          <X size={16} />
        </button>
      </div>
      <div className="grid max-h-[calc(100vh-260px)] grid-cols-3 gap-2 overflow-y-auto pr-1">
        {STICKERS.map((s) => (
          <button
            key={s.id}
            type="button"
            title={s.name}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData(STICKER_MIME, s.id);
              e.dataTransfer.effectAllowed = 'copy';
            }}
            onClick={() => onAdd(s.id)}
            className="bg-soft group flex aspect-square items-center justify-center rounded-xl p-2.5 transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-95"
          >
            <div className={`transition-transform group-hover:scale-110 ${s.stretch && s.width / s.height > 2 ? 'h-5 w-full' : 'h-full w-full'}`}>
              <StickerSvg def={s} />
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
