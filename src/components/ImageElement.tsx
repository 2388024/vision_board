import { useState } from 'react';
import { ImageOff, ImagePlus } from 'lucide-react';
import type { ImageElementData } from '../types';

export default function ImageElement({ el }: { el: ImageElementData }) {
  const [failed, setFailed] = useState(false);
  const isRemote = /^https?:/.test(el.src);

  const img = !el.src ? (
    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 border-2 border-dashed border-black/15 bg-gradient-to-br from-rose-50 via-amber-50 to-sky-50 p-2 text-center text-xs text-neutral-400">
      <ImagePlus size={22} strokeWidth={1.6} />
      <span>Double-click to add a photo</span>
    </div>
  ) : failed ? (
    <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-rose-100 via-amber-50 to-sky-100 text-xs text-neutral-400">
      <ImageOff size={20} />
      image unavailable
    </div>
  ) : (
    <img
      src={el.src}
      alt=""
      draggable={false}
      crossOrigin={isRemote ? 'anonymous' : undefined}
      onError={() => setFailed(true)}
      className="pointer-events-none h-full w-full object-cover"
    />
  );

  switch (el.frame) {
    case 'polaroid':
      return (
        <div className="flex h-full w-full flex-col bg-white p-[5%] pb-0 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.28)]">
          <div className="min-h-0 flex-1 overflow-hidden bg-neutral-100">{img}</div>
          <div
            className="flex shrink-0 items-center justify-center truncate font-hand text-neutral-600"
            style={{ height: '18%', fontSize: Math.max(12, el.width * 0.075) }}
          >
            {el.caption}
          </div>
        </div>
      );
    case 'rounded':
      return <div className="h-full w-full overflow-hidden rounded-[18px] shadow-[0_4px_14px_-4px_rgba(0,0,0,0.2)]">{img}</div>;
    case 'shadow':
      return (
        <div className="h-full w-full overflow-hidden rounded-sm shadow-[0_18px_40px_-10px_rgba(0,0,0,0.45),0_4px_10px_-2px_rgba(0,0,0,0.15)]">
          {img}
        </div>
      );
    default:
      return <div className="h-full w-full overflow-hidden">{img}</div>;
  }
}
