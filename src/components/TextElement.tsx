import { useEffect, useRef } from 'react';
import type { TextElementData } from '../types';

export const FONT_CLASS = { sans: 'font-sans', serif: 'font-serif', hand: 'font-hand' } as const;

interface Props {
  el: TextElementData;
  editing: boolean;
  defaultColor: string;
  onCommit: (text: string) => void;
  onDone: () => void;
}

export default function TextElement({ el, editing, defaultColor, onCommit, onDone }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  // Sync text into the DOM only when not editing, so the caret never jumps.
  useEffect(() => {
    if (ref.current && !editing && ref.current.innerText !== el.text) ref.current.innerText = el.text;
  }, [el.text, editing]);

  useEffect(() => {
    if (!editing || !ref.current) return;
    const node = ref.current;
    node.focus();
    const range = document.createRange();
    range.selectNodeContents(node);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  }, [editing]);

  const hasHighlight = el.highlight && el.highlight !== 'transparent';

  return (
    <div
      ref={ref}
      contentEditable={editing}
      suppressContentEditableWarning
      spellCheck={false}
      onPointerDown={(e) => editing && e.stopPropagation()}
      onInput={(e) => onCommit((e.target as HTMLDivElement).innerText)}
      onBlur={onDone}
      onKeyDown={(e) => {
        if (e.key === 'Escape') (e.target as HTMLDivElement).blur();
        e.stopPropagation();
      }}
      className={`${FONT_CLASS[el.fontFamily]} whitespace-pre-wrap break-words outline-none ${
        hasHighlight ? 'rounded-md px-3 py-2 shadow-sm' : 'px-1 py-1'
      } ${editing ? 'cursor-text select-text' : ''}`}
      style={{
        fontSize: el.fontSize,
        lineHeight: el.fontFamily === 'hand' ? 1.15 : 1.3,
        color: el.color || (hasHighlight ? (el.highlight === '#1f1f1f' ? '#ffffff' : '#2b2b2b') : defaultColor),
        textAlign: el.align,
        background: hasHighlight ? el.highlight : 'transparent',
        minHeight: 40,
      }}
    />
  );
}
