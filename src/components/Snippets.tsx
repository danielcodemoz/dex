import { useMemo, useState } from 'react';
import { useAppState } from '../context/AppState';
import { copyText } from '../lib/tauri';

export default function Snippets() {
  const { snippets, upsertSnippet, removeSnippet, query, showToast, rememberClipboard } = useAppState();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [selected, setSelected] = useState(0);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return snippets;
    return snippets.filter(
      (snippet) =>
        snippet.title.toLowerCase().includes(needle) || snippet.body.toLowerCase().includes(needle),
    );
  }, [query, snippets]);

  const copySnippet = async (text: string) => {
    await copyText(text);
    await rememberClipboard(text);
    showToast('Snippet copiado');
  };

  return (
    <div className="grid h-full gap-4 p-4 md:grid-cols-[1.1fr_0.9fr] md:p-5">
      <div className="overflow-auto">
        {filtered.length === 0 && (
          <p className="text-sm text-slate-500">Nenhum snippet corresponde à pesquisa.</p>
        )}
        <div className="space-y-2">
          {filtered.map((snippet, index) => (
            <div
              key={snippet.id}
              className={`rounded-2xl border p-3 ${
                selected === index
                  ? 'border-dex-cyan-400 bg-dex-cyan-50/40 dark:bg-slate-800'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <button className="w-full text-left" onClick={() => setSelected(index)}>
                <div className="font-medium">{snippet.title}</div>
                <div className="mt-1 line-clamp-3 whitespace-pre-wrap text-sm text-slate-500">{snippet.body}</div>
              </button>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => void copySnippet(snippet.body)}
                  className="rounded-lg bg-dex-purple-600 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Copiar
                </button>
                <button
                  onClick={() => void removeSnippet(snippet.id)}
                  className="rounded-lg px-3 py-1.5 text-xs text-rose-600"
                >
                  Apagar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <form
        className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim() || !body.trim()) return;
          void upsertSnippet({
            id: `snippet-${Date.now()}`,
            title: title.trim(),
            body: body.trim(),
            updatedAt: Date.now(),
          });
          setTitle('');
          setBody('');
        }}
      >
        <h2 className="mb-3 font-semibold">Novo snippet</h2>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Título"
          className="mb-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
        />
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Texto do modelo"
          rows={8}
          className="mb-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
        />
        <button className="rounded-xl bg-dex-purple-600 px-4 py-2 text-sm font-semibold text-white">Guardar</button>
      </form>
    </div>
  );
}
