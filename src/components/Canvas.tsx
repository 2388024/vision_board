import { forwardRef, useState, type CSSProperties, type DragEvent, type ReactNode } from 'react';
import { ImagePlus } from 'lucide-react';

interface Props {
  background: CSSProperties;
  onBackgroundPointerDown: () => void;
  onDropFiles: (files: File[], x: number, y: number) => void;
  onDropSticker: (id: string, x: number, y: number) => void;
  stickerMime: string;
  children: ReactNode;
}

const Canvas = forwardRef<HTMLDivElement, Props>(function Canvas(
  { background, onBackgroundPointerDown, onDropFiles, onDropSticker, stickerMime, children },
  ref,
) {
  const [dragging, setDragging] = useState(false);

  const onDragOver = (e: DragEvent) => {
    const types = Array.from(e.dataTransfer.types);
    if (types.includes('Files') || types.includes(stickerMime)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      if (types.includes('Files')) setDragging(true);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const sticker = e.dataTransfer.getData(stickerMime);
    if (sticker) return onDropSticker(sticker, e.clientX, e.clientY);
    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
    if (files.length) onDropFiles(files, e.clientX, e.clientY);
  };

  return (
    <div
      ref={ref}
      className="fixed inset-0 overflow-hidden transition-[background] duration-500"
      style={background}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onBackgroundPointerDown();
      }}
      onDragOver={onDragOver}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragging(false);
      }}
      onDrop={onDrop}
    >
      {children}
      {dragging && (
        <div data-ui className="pointer-events-none absolute inset-3 z-[5000] flex items-center justify-center rounded-3xl border-2 border-dashed border-accent drop-tint backdrop-blur-[1px]">
          <div className="flex items-center gap-2 rounded-full bg-ui-bg px-5 py-3 text-sm font-medium text-ui-fg shadow-lg">
            <ImagePlus size={18} className="text-accent" /> Drop images to pin them
          </div>
        </div>
      )}
    </div>
  );
});

export default Canvas;
