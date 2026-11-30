import type { ReactNode } from 'react';

export interface StickerDef {
  id: string;
  name: string;
  viewBox: string;
  width: number; // default size on board
  height: number;
  stretch?: boolean; // allow non-uniform scaling (tapes, notes)
  svg: ReactNode;
}

const tape = (id: string, name: string, base: string, pattern: ReactNode): StickerDef => ({
  id,
  name,
  viewBox: '0 0 200 44',
  width: 180,
  height: 40,
  stretch: true,
  svg: (
    <>
      <defs>
        <clipPath id={`clip-${id}`}>
          <path d="M4 2 L12 6 L6 10 L12 15 L5 20 L12 25 L5 30 L12 35 L4 42 L196 42 L190 36 L197 31 L190 26 L197 21 L190 16 L197 11 L190 6 L196 2 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#clip-${id})`} opacity={0.85}>
        <rect width="200" height="44" fill={base} />
        {pattern}
      </g>
    </>
  ),
});

const stripes = Array.from({ length: 14 }, (_, i) => (
  <rect key={i} x={i * 16 - 10} y={-10} width={6} height={70} fill="#ffffff" opacity={0.55} transform={`rotate(25 ${i * 16} 22)`} />
));
const dots = Array.from({ length: 30 }, (_, i) => (
  <circle key={i} cx={10 + (i % 15) * 13} cy={i < 15 ? 13 : 31} r={3.2} fill="#ffffff" opacity={0.7} />
));
const grid = (
  <>
    {Array.from({ length: 20 }, (_, i) => (
      <line key={`v${i}`} x1={i * 11} y1={0} x2={i * 11} y2={44} stroke="#fff" strokeWidth={1.2} opacity={0.5} />
    ))}
    {Array.from({ length: 5 }, (_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 11} x2={200} y2={i * 11} stroke="#fff" strokeWidth={1.2} opacity={0.5} />
    ))}
  </>
);

export const STICKERS: StickerDef[] = [
  tape('tape-pink', 'Pink washi', '#f5b5c8', stripes),
  tape('tape-mint', 'Mint washi', '#a8dcc6', dots),
  tape('tape-butter', 'Butter washi', '#f6dc8d', grid),
  {
    id: 'star',
    name: 'Star',
    viewBox: '0 0 100 100',
    width: 80,
    height: 80,
    svg: (
      <path
        d="M50 6 L61.5 37 L94 38 L68 58 L77.5 90 L50 71 L22.5 90 L32 58 L6 38 L38.5 37 Z"
        fill="#ffd66b"
        stroke="#e8b33a"
        strokeWidth={3}
        strokeLinejoin="round"
      />
    ),
  },
  {
    id: 'sparkle',
    name: 'Sparkle',
    viewBox: '0 0 100 100',
    width: 70,
    height: 70,
    svg: (
      <>
        <path d="M50 4 C54 36 64 46 96 50 C64 54 54 64 50 96 C46 64 36 54 4 50 C36 46 46 36 50 4 Z" fill="#c9b6ff" />
        <path d="M82 8 C83 16 86 19 94 20 C86 21 83 24 82 32 C81 24 78 21 70 20 C78 19 81 16 82 8 Z" fill="#ffc8dd" />
      </>
    ),
  },
  {
    id: 'heart',
    name: 'Heart',
    viewBox: '0 0 100 100',
    width: 70,
    height: 70,
    svg: (
      <path
        d="M50 88 C20 66 6 50 6 32 C6 18 17 8 30 8 C39 8 46 13 50 21 C54 13 61 8 70 8 C83 8 94 18 94 32 C94 50 80 66 50 88 Z"
        fill="#ff8fab"
        stroke="#f06292"
        strokeWidth={3}
      />
    ),
  },
  {
    id: 'arrow',
    name: 'Arrow',
    viewBox: '0 0 140 60',
    width: 120,
    height: 52,
    svg: (
      <g fill="none" stroke="#2b2b2b" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 40 C40 10 80 10 128 30" />
        <path d="M108 16 L129 30 L106 42" />
      </g>
    ),
  },
  {
    id: 'curly-arrow',
    name: 'Curly arrow',
    viewBox: '0 0 140 80',
    width: 120,
    height: 70,
    svg: (
      <g fill="none" stroke="#2b2b2b" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 60 C30 60 40 20 60 24 C78 28 64 54 52 46 C40 38 70 10 128 26" />
        <path d="M110 12 L129 26 L108 38" />
      </g>
    ),
  },
  {
    id: 'note-yellow',
    name: 'Sticky note',
    viewBox: '0 0 100 100',
    width: 150,
    height: 150,
    stretch: true,
    svg: (
      <>
        <path d="M4 4 H96 V80 L80 96 H4 Z" fill="#fff3a8" />
        <path d="M80 96 L80 80 L96 80 Z" fill="#e8d670" />
        <rect x="4" y="4" width="92" height="10" fill="#f7e27a" opacity={0.6} />
      </>
    ),
  },
  {
    id: 'note-pink',
    name: 'Pink note',
    viewBox: '0 0 100 100',
    width: 150,
    height: 150,
    stretch: true,
    svg: (
      <>
        <path d="M4 4 H96 V96 H4 Z" fill="#ffd6e3" />
        {[30, 46, 62, 78].map((y) => (
          <line key={y} x1="12" y1={y} x2="88" y2={y} stroke="#f2a7bf" strokeWidth={1.2} />
        ))}
        <line x1="20" y1="4" x2="20" y2="96" stroke="#f59ab5" strokeWidth={1} />
      </>
    ),
  },
  {
    id: 'check',
    name: 'Checkmark',
    viewBox: '0 0 100 100',
    width: 64,
    height: 64,
    svg: (
      <>
        <circle cx="50" cy="50" r="44" fill="#b9e4c9" />
        <path d="M28 52 L44 67 L73 35" fill="none" stroke="#2e7d4f" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  {
    id: 'flower',
    name: 'Flower',
    viewBox: '0 0 100 100',
    width: 76,
    height: 76,
    svg: (
      <>
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx="50" cy="26" rx="14" ry="22" fill="#ffc6d9" transform={`rotate(${a} 50 50)`} />
        ))}
        <circle cx="50" cy="50" r="13" fill="#ffd66b" />
      </>
    ),
  },
  {
    id: 'sun',
    name: 'Sun',
    viewBox: '0 0 100 100',
    width: 76,
    height: 76,
    svg: (
      <>
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            x1="50"
            y1="8"
            x2="50"
            y2="20"
            stroke="#f6a94a"
            strokeWidth={5}
            strokeLinecap="round"
            transform={`rotate(${i * 30} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="22" fill="#ffcf5c" />
      </>
    ),
  },
  {
    id: 'paperclip',
    name: 'Paperclip',
    viewBox: '0 0 40 100',
    width: 30,
    height: 76,
    svg: (
      <path
        d="M26 30 V76 C26 86 14 86 14 76 V20 C14 6 34 6 34 20 V80 C34 98 6 98 6 80 V34"
        fill="none"
        stroke="#9aa3ad"
        strokeWidth={4}
        strokeLinecap="round"
      />
    ),
  },
  {
    id: 'moon',
    name: 'Moon',
    viewBox: '0 0 100 100',
    width: 64,
    height: 64,
    svg: <path d="M66 10 A42 42 0 1 0 90 66 A34 34 0 1 1 66 10 Z" fill="#ffe7a3" stroke="#e8c45a" strokeWidth={3} />,
  },
];

export const getSticker = (id: string) => STICKERS.find((s) => s.id === id);

export function StickerSvg({ def, className }: { def: StickerDef; className?: string }) {
  return (
    <svg
      viewBox={def.viewBox}
      className={className}
      width="100%"
      height="100%"
      preserveAspectRatio={def.stretch ? 'none' : 'xMidYMid meet'}
      xmlns="http://www.w3.org/2000/svg"
    >
      {def.svg}
    </svg>
  );
}
