import type { Theme } from '../types';

const light = {
  uiBg: 'rgba(255,255,255,0.86)',
  uiFg: '#1f1f1f',
  uiMuted: '#7a7a7a',
  uiBorder: 'rgba(0,0,0,0.08)',
};

export const THEMES: Theme[] = [
  {
    id: 'minimal',
    name: 'Clean Minimal',
    background: '#fafaf8',
    swatch: '#fafaf8',
    vars: { ...light, accent: '#1f1f1f' },
    defaultText: '#1f1f1f',
  },
  {
    id: 'cork',
    name: 'Warm Corkboard',
    background:
      'radial-gradient(rgba(90,55,20,0.18) 1px, transparent 1.4px) 0 0 / 9px 9px, radial-gradient(rgba(255,240,210,0.25) 1px, transparent 1.6px) 4px 5px / 13px 13px, linear-gradient(135deg, #c99a66, #b8834f)',
    swatch: 'linear-gradient(135deg, #c99a66, #b8834f)',
    vars: { ...light, accent: '#a0582a', uiBg: 'rgba(255,250,243,0.9)' },
    defaultText: '#3b2414',
  },
  {
    id: 'grid',
    name: 'Grid Paper',
    background:
      'linear-gradient(rgba(70,120,200,0.13) 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, rgba(70,120,200,0.13) 1px, transparent 1px) 0 0 / 24px 24px, #fdfdfb',
    swatch:
      'linear-gradient(rgba(70,120,200,0.25) 1px, transparent 1px) 0 0 / 8px 8px, linear-gradient(90deg, rgba(70,120,200,0.25) 1px, transparent 1px) 0 0 / 8px 8px, #fdfdfb',
    vars: { ...light, accent: '#3d6fc4' },
    defaultText: '#22304a',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    background:
      'radial-gradient(ellipse at 20% 0%, rgba(110,90,200,0.22), transparent 55%), radial-gradient(ellipse at 90% 100%, rgba(60,120,200,0.18), transparent 50%), #121218',
    swatch: 'linear-gradient(135deg, #2a2440, #121218)',
    vars: {
      accent: '#b3a4ff',
      uiBg: 'rgba(30,30,40,0.88)',
      uiFg: '#ececf3',
      uiMuted: '#9a9ab0',
      uiBorder: 'rgba(255,255,255,0.1)',
    },
    defaultText: '#f1eefc',
  },
  {
    id: 'pastel',
    name: 'Soft Pastel',
    background: 'linear-gradient(135deg, #fde2e4 0%, #e2ece9 35%, #dfe7fd 70%, #f6e7ff 100%)',
    swatch: 'linear-gradient(135deg, #fde2e4, #dfe7fd, #f6e7ff)',
    vars: { ...light, accent: '#c86b98', uiBg: 'rgba(255,255,255,0.75)' },
    defaultText: '#4a3a4f',
  },
];

export const getTheme = (id: string): Theme => THEMES.find((t) => t.id === id) ?? THEMES[0];
