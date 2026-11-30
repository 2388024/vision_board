import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { nanoid } from 'nanoid';
import type { BoardElement, BoardState, CustomBackground } from '../types';
import { loadBoard, saveBoard } from '../lib/storage';
import { createInitialBoard } from '../data/initialBoard';

type NewElement = BoardElement extends infer E ? (E extends BoardElement ? Omit<E, 'id' | 'z'> : never) : never;

type Action =
  | { type: 'add'; el: BoardElement }
  | { type: 'update'; id: string; patch: Partial<BoardElement> }
  | { type: 'remove'; id: string }
  | { type: 'front'; id: string }
  | { type: 'back'; id: string }
  | { type: 'theme'; themeId: string }
  | { type: 'customBg'; bg: CustomBackground | null }
  | { type: 'replace'; state: BoardState };

const maxZ = (els: BoardElement[]) => els.reduce((m, e) => Math.max(m, e.z), 0);
const minZ = (els: BoardElement[]) => els.reduce((m, e) => Math.min(m, e.z), Infinity);

function reducer(state: BoardState, a: Action): BoardState {
  switch (a.type) {
    case 'add':
      return { ...state, elements: [...state.elements, { ...a.el, z: maxZ(state.elements) + 1 }] };
    case 'update':
      return {
        ...state,
        elements: state.elements.map((e) => (e.id === a.id ? ({ ...e, ...a.patch } as BoardElement) : e)),
      };
    case 'remove':
      return { ...state, elements: state.elements.filter((e) => e.id !== a.id) };
    case 'front': {
      const z = maxZ(state.elements) + 1;
      return { ...state, elements: state.elements.map((e) => (e.id === a.id ? { ...e, z } : e)) };
    }
    case 'back': {
      const z = minZ(state.elements) - 1;
      return { ...state, elements: state.elements.map((e) => (e.id === a.id ? { ...e, z } : e)) };
    }
    case 'theme':
      return { ...state, themeId: a.themeId, customBg: null };
    case 'customBg':
      return { ...state, customBg: a.bg };
    case 'replace':
      return a.state;
  }
}

export function useBoard() {
  const [state, dispatch] = useReducer(reducer, undefined, () => loadBoard() ?? createInitialBoard());
  const [saveError, setSaveError] = useState(false);
  const timer = useRef<number>();

  // Debounced autosave
  useEffect(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaveError(!saveBoard(state)), 400);
    return () => window.clearTimeout(timer.current);
  }, [state]);

  // Flush on unload so the last drag is never lost
  const latest = useRef(state);
  latest.current = state;
  useEffect(() => {
    const flush = () => saveBoard(latest.current);
    window.addEventListener('beforeunload', flush);
    return () => window.removeEventListener('beforeunload', flush);
  }, []);

  const add = useCallback((el: NewElement) => {
    const id = nanoid(8);
    dispatch({ type: 'add', el: { ...el, id, z: 0 } as BoardElement });
    return id;
  }, []);

  const actions = useMemo(
    () => ({
      add,
      update: (id: string, patch: Partial<BoardElement>) => dispatch({ type: 'update', id, patch }),
      remove: (id: string) => dispatch({ type: 'remove', id }),
      bringToFront: (id: string) => dispatch({ type: 'front', id }),
      sendToBack: (id: string) => dispatch({ type: 'back', id }),
      setTheme: (themeId: string) => dispatch({ type: 'theme', themeId }),
      setCustomBg: (bg: CustomBackground | null) => dispatch({ type: 'customBg', bg }),
      reset: () => dispatch({ type: 'replace', state: createInitialBoard() }),
      clear: () => dispatch({ type: 'replace', state: { ...latest.current, elements: [] } }),
      duplicate: (id: string) => {
        const el = latest.current.elements.find((e) => e.id === id);
        if (!el) return undefined;
        const { id: _omit, z: _z, ...rest } = el;
        return add({ ...rest, x: el.x + 24, y: el.y + 24 } as NewElement);
      },
    }),
    [add],
  );

  return { state, saveError, ...actions };
}

export type BoardApi = ReturnType<typeof useBoard>;
export type { NewElement };
