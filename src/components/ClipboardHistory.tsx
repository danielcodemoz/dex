import { useAppState } from '../context/AppState';
import { copyText } from '../lib/tauri';

export default function ClipboardHistory() {
  const { clipboard, captureClipboard, query, showToast } = useAppState();
  const needle = query.trim().toLowerCase();
  const items = needle
    ? clipboard.filter((item) => item.text.toLowerCase().includes(needle))
    : clipboard;

  return (
    <div className="flex h-full flex-col p-4 md:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          O Dex lê o clipboard quando a janela ganha foco. Nada é enviado para servidores.
        </p>
        <button
          onClick={() => void captureClipboard()}
          className="rounded-xl bg-dex-purple-600 px-3 py-2 text-sm font-semibold text-white"
        >
          Capturar agora
        </button>
      </div>
      {items.length === 0 ? (
        <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
          Ainda não há textos no histórico. Copie algo e volte ao Dex.
        </div>
      ) : (
        <div className="space-y-2 overflow-auto">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={async () => {
                await copyText(item.text);
                showToast('Texto copiado');
              }}
              className="w-full rounded-2xl border border-slate-200 p-3 text-left hover:border-dex-cyan-400 dark:border-slate-700"
            >
              <div className="line-clamp-3 whitespace-pre-wrap text-sm">{item.text}</div>
              <div className="mt-2 text-[11px] text-slate-400">
                {new Date(item.capturedAt).toLocaleString('pt-PT')}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
