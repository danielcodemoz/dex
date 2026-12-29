import { useEffect, useMemo, useState } from 'react';
import { save } from '@tauri-apps/plugin-dialog';
import { writeFile } from '@tauri-apps/plugin-fs';
import { useAppState } from '../context/AppState';
import { availableProviderHint, searchFederatedImages, type ProviderReport } from '../lib/imageSearch';
import { fileExtensionFromUrl } from '../lib/ranking';
import { copyText, invokeSafe, isTauri, openExternal } from '../lib/tauri';
import { bytesToBlob, requestBytes } from '../lib/http';
import type { ImageResult, ProviderFilter } from '../types';
import ImageLightbox from './ImageLightbox';

const FILTERS: Array<{ id: ProviderFilter; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'commons', label: 'Commons' },
  { id: 'stock', label: 'Stock' },
  { id: 'google', label: 'Google CSE' },
];

export default function ImageSearch() {
  const { settings, query, setQuery, showToast, rememberClipboard } = useAppState();
  const [results, setResults] = useState<ImageResult[]>([]);
  const [allResults, setAllResults] = useState<ImageResult[]>([]);
  const [reports, setReports] = useState<ProviderReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ProviderFilter>('all');
  const [selected, setSelected] = useState(0);
  const [lightbox, setLightbox] = useState<ImageResult | null>(null);

  const hints = useMemo(() => availableProviderHint(settings), [settings]);

  const applyFilter = (next: ProviderFilter, source = allResults) => {
    setFilter(next);
    const filtered =
      next === 'all'
        ? source
        : next === 'stock'
          ? source.filter((item) => ['pexels', 'unsplash', 'pixabay'].includes(item.source))
          : next === 'commons'
            ? source.filter((item) => ['openverse', 'wikimedia'].includes(item.source))
            : source.filter((item) => item.source === 'google');
    setResults(filtered);
    setSelected(0);
  };

  const runSearch = async (term = query) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const outcome = await searchFederatedImages(trimmed, settings, 'all');
      setAllResults(outcome.results);
      setReports(outcome.reports);
      applyFilter(filter, outcome.results);
      if (outcome.results.length === 0) {
        const failed = outcome.reports.filter((report) => !report.ok);
        setError(
          failed.length
            ? `Nenhum resultado. Falhas: ${failed.map((item) => item.source).join(', ')}.`
            : 'Nenhum resultado encontrado.',
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao pesquisar imagens');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (lightbox) return;
      if (!results.length) return;
      const columns = window.innerWidth < 768 ? 2 : 3;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setSelected((value) => Math.min(results.length - 1, value + 1));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setSelected((value) => Math.max(0, value - 1));
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setSelected((value) => Math.min(results.length - 1, value + columns));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setSelected((value) => Math.max(0, value - columns));
      } else if (event.key === 'Enter' && document.activeElement?.tagName !== 'INPUT') {
        event.preventDefault();
        setLightbox(results[selected] ?? null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [results, selected, lightbox]);

  const copyImage = async (image: ImageResult) => {
    try {
      if (isTauri()) {
        await invokeSafe('copy_image_to_clipboard', { url: image.downloadUrl || image.url });
      } else {
        const bytes = await requestBytes(image.downloadUrl || image.url);
        const blob = bytesToBlob(bytes, 'image/png');
        await navigator.clipboard.write([new ClipboardItem({ [blob.type || 'image/png']: blob })]);
      }
      showToast('Imagem copiada');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao copiar imagem');
    }
  };

  const saveImage = async (image: ImageResult) => {
    try {
      const ext = fileExtensionFromUrl(image.downloadUrl || image.url);
      if (isTauri()) {
        const filePath = await save({
          defaultPath: `dex-${Date.now()}.${ext}`,
          filters: [{ name: 'Imagem', extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif'] }],
        });
        if (!filePath) return;
        const bytes = await requestBytes(image.downloadUrl || image.url);
        await writeFile(filePath, bytes);
      } else {
        const bytes = await requestBytes(image.downloadUrl || image.url);
        const blob = bytesToBlob(bytes);
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `dex-${Date.now()}.${ext}`;
        link.click();
        URL.revokeObjectURL(link.href);
      }
      showToast('Imagem guardada');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao guardar imagem');
    }
  };

  const copyAttribution = async (image: ImageResult) => {
    await copyText(image.attribution);
    await rememberClipboard(image.attribution);
    showToast('Atribuição copiada');
  };

  return (
    <div className="flex h-full flex-col p-4 md:p-5">
      <div className="mb-4 flex gap-2">
        <input
          data-search-input="images"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') void runSearch();
          }}
          placeholder="Pesquisar imagens legais: Lisboa, retrato, mapa…"
          className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none ring-dex-purple-500 placeholder:text-slate-400 focus:ring-2 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
        <button
          onClick={() => void runSearch()}
          disabled={loading}
          className="rounded-2xl bg-dex-purple-600 px-5 py-3 text-sm font-semibold text-white hover:bg-dex-purple-700 disabled:opacity-50"
        >
          {loading ? 'A pesquisar…' : 'Pesquisar'}
        </button>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            onClick={() => applyFilter(item.id)}
            className={`rounded-full px-3 py-1 text-sm ${
              filter === item.id
                ? 'bg-dex-purple-600 text-white'
                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {hints.length > 0 && (
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
          Openverse e Wikimedia funcionam sem chave. {hints.filter((hint) => hint.includes('falta')).join(' · ')}
        </p>
      )}

      {reports.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2 text-xs">
          {reports.map((report) => (
            <span
              key={report.source}
              className={`rounded-full px-2 py-1 ${
                report.ok
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
              }`}
            >
              {report.source}: {report.ok ? report.count : report.error}
            </span>
          ))}
        </div>
      )}

      {error && (
        <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
          {error}
        </div>
      )}

      {results.length === 0 && !loading && !error && (
        <div className="flex flex-1 flex-col items-center justify-center text-center text-slate-500">
          <p className="text-base">Pesquise em 6 bancos oficiais, com licença visível em cada resultado.</p>
          <p className="mt-2 text-xs">Setas para navegar · Enter para pré-visualizar · C copia a atribuição no lightbox</p>
        </div>
      )}

      <div className="grid flex-1 auto-rows-max grid-cols-2 content-start gap-3 overflow-auto md:grid-cols-3">
        {results.map((image, index) => (
          <article
            key={image.id}
            role="button"
            tabIndex={0}
            onClick={() => {
              setSelected(index);
              setLightbox(image);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setLightbox(image);
              }
            }}
            className={`cursor-pointer overflow-hidden rounded-2xl border text-left transition ${
              selected === index
                ? 'border-dex-cyan-400 ring-2 ring-dex-cyan-400/40'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            <div className="relative aspect-[4/3] bg-slate-200 dark:bg-slate-800">
              <img src={image.thumbnail} alt={image.title || ''} className="h-full w-full object-cover" />
              <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] uppercase tracking-wide text-white">
                {image.source}
              </span>
              <span className="absolute bottom-2 left-2 right-2 truncate rounded-md bg-black/75 px-2 py-1 text-[11px] text-emerald-300">
                {image.license}
              </span>
            </div>
            <div className="space-y-1 p-2">
              <div className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                {image.title || 'Sem título'}
              </div>
              <div className="truncate text-xs text-emerald-700 dark:text-emerald-300">{image.license}</div>
              <div className="truncate text-xs text-slate-500">{image.photographer || image.attribution}</div>
            </div>
          </article>
        ))}
      </div>

      {lightbox && (
        <ImageLightbox
          image={lightbox}
          onClose={() => setLightbox(null)}
          onCopy={() => void copyImage(lightbox)}
          onSave={() => void saveImage(lightbox)}
          onCopyAttribution={() => void copyAttribution(lightbox)}
          onOpenSource={() => void openExternal(lightbox.sourceUrl || lightbox.url)}
        />
      )}
    </div>
  );
}
