import type { StickerElementData } from '../types';
import { getSticker, StickerSvg } from '../data/stickers';

export default function StickerElement({ el }: { el: StickerElementData }) {
  const def = getSticker(el.stickerId);
  if (!def) return null;
  return (
    <div className="pointer-events-none h-full w-full drop-shadow-[0_2px_3px_rgba(0,0,0,0.12)]">
      <StickerSvg def={def} />
    </div>
  );
}
