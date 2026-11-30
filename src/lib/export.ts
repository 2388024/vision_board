import { toPng } from 'html-to-image';

export async function exportNodeAsPng(node: HTMLElement, filename = 'vision-board.png') {
  const dataUrl = await toPng(node, {
    pixelRatio: 2,
    cacheBust: true,
    filter: (n) => !(n instanceof HTMLElement && n.dataset.ui !== undefined),
  });
  try {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    a.click();
  } catch {
    /* some sandboxed viewers block downloads; the preview modal covers that */
  }
  return dataUrl;
}
