import { useMemo, useState } from 'react';
import { useAppState } from '../context/AppState';
import { evaluateQuery } from '../lib/calculator';
import { rankCommands, type DexCommand } from '../lib/commands';
import { copyText } from '../lib/tauri';

export default function Home() {
  const { query, usage, snippets, rememberCommand, rememberClipboard, setTab, setAiMode, showToast } =
    useAppState();
  const [selected, setSelected] = useState(0);
  const calc = evaluateQuery(query);
  const commands = useMemo(() => rankCommands(calc ? '' : query, usage), [calc, query, usage]);
  const matchingSnippets = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return snippets.slice(0, 3);
    return snippets
      .filter(
        (snippet) =>
          snippet.title.toLowerCase().includes(needle) || snippet.body.toLowerCase().includes(needle),
      )
      .slice(0, 4);
  }, [query, snippets]);

  const runCommand = async (command: DexCommand) => {
    await rememberCommand(command.id);
    if (command.action === 'translate') setAiMode('translate');
    if (command.action === 'rewrite') setAiMode('rewrite');
    if (command.tab) setTab(command.tab);
  };

  const copyCalc = async () => {
    if (!calc) return;
    await copyText(calc.value);
    await rememberClipboard(calc.value);
    showToast('Resultado copiado');
  };

  return (
    <div className="flex h-full flex-col gap-4 overflow-auto p-4 md:p-5">
      {calc && (
        <button
          onClick={() => void copyCalc()}
          className="rounded-2xl border border-dex-cyan-400/50 bg-gradient-to-r from-dex-purple-600 to-dex-cyan-500 p-[1px] text-left"
        >
          <div className="rounded-2xl bg-white px-4 py-3 dark:bg-slate-900">
            <div className="text-xs uppercase tracking-[0.2em] text-dex-cyan-600 dark:text-dex-cyan-300">
              {calc.kind === 'convert' ? 'Conversor' : 'Calculadora'}
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold">{calc.value}</div>
            <div className="text-xs text-slate-500">Enter copia o resultado</div>
          </div>
        </button>
      )}

      <section>
        <div className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Comandos</div>
        <div className="space-y-2">
          {commands.map((command, index) => (
            <button
              key={command.id}
              onClick={() => void runCommand(command)}
              onMouseEnter={() => setSelected(index)}
              className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left ${
                selected === index
                  ? 'border-dex-purple-400 bg-dex-purple-50 dark:bg-slate-800'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <div>
                <div className="font-medium">{command.title}</div>
                <div className="text-sm text-slate-500">{command.subtitle}</div>
              </div>
              <kbd className="rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] dark:bg-slate-800">↵</kbd>
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Snippets</div>
        <div className="grid gap-2 md:grid-cols-2">
          {matchingSnippets.map((snippet) => (
            <button
              key={snippet.id}
              onClick={async () => {
                await copyText(snippet.body);
                showToast('Snippet copiado');
              }}
              className="rounded-2xl border border-slate-200 p-3 text-left dark:border-slate-700"
            >
              <div className="font-medium">{snippet.title}</div>
              <div className="mt-1 line-clamp-2 text-sm text-slate-500">{snippet.body}</div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
