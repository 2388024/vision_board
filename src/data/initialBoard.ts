import type { BoardElement, BoardState } from '../types';

/** Seed layout, scaled to the current viewport so it looks balanced on first load. */
export function createInitialBoard(vw = window.innerWidth, vh = window.innerHeight): BoardState {
  const s = Math.max(0.55, Math.min(1.25, Math.min(vw / 1280, vh / 820)));
  const cx = vw / 2;
  const cy = vh / 2 + 10;
  const P = (dx: number, dy: number) => ({ x: cx + dx * s, y: cy + dy * s });

  const elements: BoardElement[] = [
    {
      id: 'seed-img-1',
      type: 'image',
      src: '',
      frame: 'polaroid',
      caption: 'climb higher',
      ...P(-520, -270),
      width: 280 * s,
      height: 300 * s,
      rotation: -6,
      z: 1,
    },
    {
      id: 'seed-img-2',
      type: 'image',
      src: '',
      frame: 'shadow',
      ...P(210, -300),
      width: 320 * s,
      height: 220 * s,
      rotation: 4,
      z: 2,
    },
    {
      id: 'seed-img-3',
      type: 'image',
      src: '',
      frame: 'rounded',
      ...P(180, 40),
      width: 300 * s,
      height: 210 * s,
      rotation: -3,
      z: 3,
    },
    {
      id: 'seed-quote',
      type: 'text',
      text: '“She believed she could,\nso she did.”',
      fontFamily: 'serif',
      fontSize: 34 * s,
      color: '',
      align: 'center',
      highlight: 'transparent',
      ...P(-220, -110),
      width: 400 * s,
      height: 120 * s,
      rotation: 0,
      z: 4,
    },
    {
      id: 'seed-goal',
      type: 'text',
      text: '2027 goals ✿\nrun a half marathon\nlearn to paint\nsee the northern lights',
      fontFamily: 'hand',
      fontSize: 30 * s,
      color: '#3b3b3b',
      align: 'left',
      highlight: '#fff3a8',
      ...P(-470, 90),
      width: 300 * s,
      height: 170 * s,
      rotation: 2,
      z: 5,
    },
    { id: 'seed-tape', type: 'sticker', stickerId: 'tape-pink', ...P(-430, -290), width: 150 * s, height: 34 * s, rotation: -18, z: 6 },
    { id: 'seed-sparkle', type: 'sticker', stickerId: 'sparkle', ...P(150, -100), width: 70 * s, height: 70 * s, rotation: 0, z: 7 },
    { id: 'seed-star', type: 'sticker', stickerId: 'star', ...P(-140, 40), width: 60 * s, height: 60 * s, rotation: 12, z: 8 },
    { id: 'seed-heart', type: 'sticker', stickerId: 'heart', ...P(440, 190), width: 56 * s, height: 56 * s, rotation: -10, z: 9 },
  ];

  return { version: 1, elements, themeId: 'pastel', customBg: null };
}
