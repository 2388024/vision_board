export type FrameStyle = 'none' | 'rounded' | 'shadow' | 'polaroid';
export type FontFamily = 'sans' | 'serif' | 'hand';
export type TextAlign = 'left' | 'center' | 'right';

interface BaseElement {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  z: number;
}

export interface ImageElementData extends BaseElement {
  type: 'image';
  src: string;
  frame: FrameStyle;
  caption?: string;
}

export interface TextElementData extends BaseElement {
  type: 'text';
  text: string;
  fontFamily: FontFamily;
  fontSize: number;
  color: string;
  align: TextAlign;
  highlight: string; // 'transparent' for none
}

export interface StickerElementData extends BaseElement {
  type: 'sticker';
  stickerId: string;
}

export type BoardElement = ImageElementData | TextElementData | StickerElementData;

export interface CustomBackground {
  kind: 'color' | 'image';
  value: string;
}

export interface BoardState {
  version: 1;
  elements: BoardElement[];
  themeId: string;
  customBg: CustomBackground | null;
}

export interface Theme {
  id: string;
  name: string;
  background: string; // CSS background shorthand
  backgroundSize?: string;
  swatch: string; // CSS background for the preview swatch
  vars: {
    accent: string;
    uiBg: string;
    uiFg: string;
    uiMuted: string;
    uiBorder: string;
  };
  defaultText: string;
}
