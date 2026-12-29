import { useEffect } from 'react';
import type { ImageResult } from '../types';

interface ImageLightboxProps {
  image: ImageResult;
  onClose: () => void;
  onCopy: () => void;
  onSave: () => void;
  onCopyAttribution: () => void;
  onOpenSource: () => void;
}

export default function ImageLightbox({
  image,
  onClose,
  onCopy,
  onSave,
  onCopyAttribution,
  onOpenSource,
}: ImageLightboxProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4" onClick={onClose}>
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl dark:bg-slate-900"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-700">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {image.title || 'Pré-visualização'}
            </div>
            <div className="text-xs uppercase tracking-wide text-dex-cyan-600 dark:text-dex-cyan-300">
              {image.source}
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg px-3 py-1 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Esc
          </button>
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center bg-slate-100 p-4 dark:bg-slate-950">
          <img
            src={image.url}
            alt={image.title || ''}
            className="max-h-[58vh] max-w-full rounded-xl object-contain"
          />
        </div>
        <div className="space-y-3 px-5 py-4">
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-emerald-100 px-2 py-1 font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
              {image.license}
            </span>
            {image.photographer && (
              <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {image.photographer}
              </span>
            )}
            {image.width > 0 && (
              <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {image.width}×{image.height}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">{image.attribution}</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={onCopy} className="rounded-lg bg-dex-purple-600 px-3 py-2 text-sm font-medium text-white">
              Copiar imagem
            </button>
            <button onClick={onSave} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white dark:bg-white dark:text-slate-900">
              Guardar ficheiro
            </button>
            <button
              onClick={onCopyAttribution}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600"
            >
              Copiar atribuição
            </button>
            {image.sourceUrl && (
              <button
                onClick={onOpenSource}
                className="rounded-lg border border-dex-cyan-400 px-3 py-2 text-sm text-dex-cyan-700 dark:text-dex-cyan-300"
              >
                Ver fonte
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
