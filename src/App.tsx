import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useBoard } from './store/useBoard';
import { getTheme } from './data/themes';
import { getSticker } from './data/stickers';
import { fileToDataUrl } from './lib/image';
import { exportNodeAsPng } from './lib/export';
import Canvas from './components/Canvas';
import Transformable from './components/Transformable';
import ImageElement from './components/ImageElement';
import TextElement from './components/TextElement';
import StickerElement from './components/StickerElement';
import ElementToolbar from './components/ElementToolbar';
import Toolbar from './components/Toolbar';
import StickerDrawer, { STICKER_MIME } from './components/StickerDrawer';
import ThemePanel from './components/ThemePanel';
import MusicPlayer from './components/MusicPlayer';
import type { BoardElement } from './types';

const jitter = (n: number) => (Math.random() - 0.5) * n;

export default function App() {
  const board = useBoard();
  const { state } = board;
  const theme = getTheme(state.themeId);
  const canvasRef = useRef<HTMLDivElement>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [panel, setPanel] = useState<'stickers' | 'theme' | null>(null);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const photoTarget = useRef<string | null>(null);

  const selected = state.elements.find((e) => e.id === selectedId) ?? null;

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 2600);
  }, []);

  useEffect(() => {
    if (board.saveError) notify('Storage is full — try removing a few large images.');
  }, [board.saveError, notify]);

  // ---------------------------------------------------------------- adders
  const center = () => ({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

  const addImages = async (files: File[], at?: { x: number; y: number }) => {
    const origin = at ?? center();
    for (const [i, file] of files.entries()) {
      try {
        const { src, w, h } = await fileToDataUrl(file);
        const scale = 280 / Math.max(w, h);
        const width = w * scale;
        const height = h * scale;
        const offset = i * 28;
        const id = board.add({
          type: 'image',
          src,
          frame: 'shadow',
          x: origin.x - width / 2 + offset + (at ? 0 : jitter(80)),
          y: origin.y - height / 2 + offset + (at ? 0 : jitter(60)),
          width,
          height,
          rotation: jitter(8),
        });
        setSelectedId(id);
      } catch {
        notify(`Couldn't read ${file.name}`);
      }
    }
  };

  const addSticker = (stickerId: string, at?: { x: number; y: number }) => {
    const def = getSticker(stickerId);
    if (!def) return;
    const p = at ?? { x: center().x + jitter(240), y: center().y + jitter(160) };
    const id = board.add({
      type: 'sticker',
      stickerId,
      x: p.x - def.width / 2,
      y: p.y - def.height / 2,
      width: def.width,
      height: def.height,
      rotation: def.id.startsWith('tape') ? jitter(30) : jitter(16),
    });
    setSelectedId(id);
  };

  const addText = () => {
    const c = center();
    const id = board.add({
      type: 'text',
      text: 'Write your goal…',
      fontFamily: 'hand',
      fontSize: 36,
      color: '',
      align: 'center',
      highlight: 'transparent',
      x: c.x - 150 + jitter(60),
      y: c.y - 30 + jitter(60),
      width: 300,
      height: 60,
      rotation: 0,
    });
    setSelectedId(id);
    setEditingId(id);
  };

  const fillFrame = async (id: string, file: File) => {
    try {
      const { src } = await fileToDataUrl(file);
      board.update(id, { src });
    } catch {
      notify(`Couldn't read ${file.name}`);
    }
  };

  const pickPhoto = (id: string) => {
    photoTarget.current = id;
    photoInput.current?.click();
  };

  const setBgImage = async (file: File) => {
    try {
      const { src } = await fileToDataUrl(file, 2200, 0.82);
      board.setCustomBg({ kind: 'image', value: src });
    } catch {
      notify("Couldn't load that image");
    }
  };

  // ---------------------------------------------------------------- export
  const doExport = async () => {
    if (!canvasRef.current) return;
    setSelectedId(null);
    setEditingId(null);
    setPanel(null);
    setExporting(true);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    try {
      const url = await exportNodeAsPng(canvasRef.current, `vision-board-${new Date().toISOString().slice(0, 10)}.png`);
      setPreview(url);
    } catch (err) {
      console.error(err);
      notify('Export failed — some remote images may block capture.');
    } finally {
      setExporting(false);
    }
  };

  // ---------------------------------------------------------------- keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (editingId || t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
      if (e.key === 'Escape') {
        setSelectedId(null);
        setPanel(null);
      }
      if (!selectedId) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        board.remove(selectedId);
        setSelectedId(null);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        const id = board.duplicate(selectedId);
        if (id) setSelectedId(id);
      } else if (e.key.startsWith('Arrow') && selected) {
        e.preventDefault();
        const d = e.shiftKey ? 10 : 1;
        const dx = e.key === 'ArrowLeft' ? -d : e.key === 'ArrowRight' ? d : 0;
        const dy = e.key === 'ArrowUp' ? -d : e.key === 'ArrowDown' ? d : 0;
        board.update(selectedId, { x: selected.x + dx, y: selected.y + dy });
      } else if (e.key === 'Enter' && selected?.type === 'text') {
        e.preventDefault();
        setEditingId(selectedId);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, editingId, selected, board]);

  // ---------------------------------------------------------------- styles
  const rootVars = {
    '--accent': theme.vars.accent,
    '--ui-bg': theme.vars.uiBg,
    '--ui-fg': theme.vars.uiFg,
    '--ui-muted': theme.vars.uiMuted,
    '--ui-border': theme.vars.uiBorder,
  } as CSSProperties;

  const background: CSSProperties = useMemo(() => {
    if (state.customBg?.kind === 'color') return { background: state.customBg.value };
    if (state.customBg?.kind === 'image')
      return { backgroundImage: `url(${state.customBg.value})`, backgroundSize: 'cover', backgroundPosition: 'center' };
    return { background: theme.background };
  }, [state.customBg, theme]);

  const select = useCallback((id: string) => {
    setSelectedId(id);
    setEditingId((cur) => (cur === id ? cur : null));
  }, []);

  const renderElement = (el: BoardElement) => {
    switch (el.type) {
      case 'image':
        return <ImageElement el={el} />;
      case 'sticker':
        return <StickerElement el={el} />;
      case 'text':
        return (
          <TextElement
            el={el}
            editing={editingId === el.id}
            defaultColor={theme.defaultText}
            onCommit={(text) => board.update(el.id, { text })}
            onDone={() => {
              setEditingId(null);
              if (!el.text.trim()) board.update(el.id, { text: 'Write your goal…' });
            }}
          />
        );
    }
  };

  return (
    <div style={rootVars} className={`font-sans ${theme.id === 'midnight' ? 'theme-dark' : ''}`}>
      <Canvas
        ref={canvasRef}
        background={background}
        stickerMime={STICKER_MIME}
        onBackgroundPointerDown={() => {
          setSelectedId(null);
          setEditingId(null);
        }}
        onDropFiles={(files, x, y) => {
          // Dropping onto an empty frame fills it instead of adding a new photo.
          const hit = document.elementsFromPoint(x, y).map((n) => n.closest('[data-element]')).find(Boolean);
          const target = state.elements.find((e) => e.id === hit?.getAttribute('data-element'));
          if (target?.type === 'image' && !target.src) {
            void fillFrame(target.id, files[0]);
            if (files.length > 1) void addImages(files.slice(1), { x: x + 40, y: y + 40 });
            return;
          }
          void addImages(files, { x, y });
        }}
        onDropSticker={(id, x, y) => addSticker(id, { x, y })}
      >
        {state.elements.map((el) => (
          <Transformable
            key={el.id}
            el={el}
            selected={selectedId === el.id}
            editing={editingId === el.id}
            lockAspect={el.type === 'image' || (el.type === 'sticker' && !getSticker(el.stickerId)?.stretch)}
            onSelect={select}
            onChange={board.update}
            onDoubleClick={el.type === 'text' ? () => setEditingId(el.id) : el.type === 'image' ? () => pickPhoto(el.id) : undefined}
          >
            {renderElement(el)}
          </Transformable>
        ))}

        {state.elements.length === 0 && (
          <div data-ui className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="font-serif text-3xl italic text-ui-muted">Your board is a blank page.</p>
              <p className="mt-2 font-hand text-2xl text-ui-muted">drop photos here, add words, sprinkle stickers ✿</p>
            </div>
          </div>
        )}
      </Canvas>

      <Toolbar
        stickersOpen={panel === 'stickers'}
        themeOpen={panel === 'theme'}
        exporting={exporting}
        onImages={(f) => void addImages(f)}
        onText={addText}
        onStickers={() => setPanel((p) => (p === 'stickers' ? null : 'stickers'))}
        onTheme={() => setPanel((p) => (p === 'theme' ? null : 'theme'))}
        onExport={() => void doExport()}
        onReset={() => {
          board.reset();
          setSelectedId(null);
        }}
        onClear={() => {
          board.clear();
          setSelectedId(null);
        }}
      />

      <StickerDrawer open={panel === 'stickers'} onClose={() => setPanel(null)} onAdd={(id) => addSticker(id)} />
      <ThemePanel
        open={panel === 'theme'}
        themeId={state.themeId}
        customBg={state.customBg}
        onClose={() => setPanel(null)}
        onTheme={board.setTheme}
        onCustomBg={board.setCustomBg}
        onBgImage={(f) => void setBgImage(f)}
      />

      {selected && !exporting && (
        <ElementToolbar
          el={selected}
          onChange={(patch) => board.update(selected.id, patch)}
          onFront={() => board.bringToFront(selected.id)}
          onBack={() => board.sendToBack(selected.id)}
          onDuplicate={() => {
            const id = board.duplicate(selected.id);
            if (id) setSelectedId(id);
          }}
          onDelete={() => {
            board.remove(selected.id);
            setSelectedId(null);
          }}
          onPickPhoto={() => pickPhoto(selected.id)}
        />
      )}

      <input
        ref={photoInput}
        id="frame-photo-input"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f && photoTarget.current) void fillFrame(photoTarget.current, f);
          e.target.value = '';
        }}
      />

      <MusicPlayer />

      {preview && (
        <div
          data-ui
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 p-6 backdrop-blur-sm"
          onPointerDown={() => setPreview(null)}
        >
          <div className="animate-pop max-h-full max-w-4xl rounded-2xl border border-ui-border bg-ui-bg p-4 shadow-2xl" onPointerDown={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="text-sm text-ui-fg">
                <span className="font-semibold">Your board is ready.</span>{' '}
                <span className="text-ui-muted">If the download didn't start, right-click (or long-press) the image and choose Save image.</span>
              </p>
              <button type="button" onClick={() => setPreview(null)} className="hover-soft shrink-0 rounded-lg px-3 py-1.5 text-sm text-ui-fg">
                Close
              </button>
            </div>
            <img src={preview} alt="Exported vision board" className="max-h-[70vh] w-auto rounded-lg border border-ui-border" />
          </div>
        </div>
      )}

      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[1300] -translate-x-1/2">
        {toast && (
          <div className="animate-pop rounded-full border border-ui-border bg-ui-bg px-4 py-2 text-sm text-ui-fg shadow-lg backdrop-blur-xl">{toast}</div>
        )}
      </div>

      <p className="pointer-events-none fixed bottom-5 left-5 z-[1100] hidden text-[11px] text-ui-muted opacity-70 lg:block" style={{ color: theme.vars.uiMuted }}>
        double-click text to edit or a frame to add a photo · shift to snap rotation · ⌫ to delete · autosaved
      </p>
    </div>
  );
}
