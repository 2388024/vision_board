import type { BoardState } from '../types';

const KEY = 'vision-board:v1';

export function loadBoard(): BoardState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as BoardState;
    if (data?.version !== 1 || !Array.isArray(data.elements)) return null;
    // Older boards used Unsplash placeholders; turn them into empty frames.
    data.elements = data.elements.map((e) =>
      e.type === 'image' && e.src.startsWith('https://images.unsplash.com') ? { ...e, src: '' } : e,
    );
    return data;
  } catch {
    return null;
  }
}

/** Returns false when storage is full or unavailable. */
export function saveBoard(state: BoardState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
