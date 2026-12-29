interface HotkeyConflictDialogProps {
  conflict: string;
  onClose: () => void;
  onChangeHotkey: () => void;
}

export default function HotkeyConflictDialog({
  conflict,
  onClose,
  onChangeHotkey,
}: HotkeyConflictDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white p-6 shadow-2xl dark:bg-slate-900">
        <h2 className="mb-3 text-xl font-semibold text-slate-900 dark:text-white">Conflito de atalho</h2>
        <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
          Este atalho já está a ser usado por outra aplicação. Escolha outra combinação nas definições.
        </p>
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3 font-mono text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          {conflict}
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            Fechar
          </button>
          <button
            onClick={() => {
              onClose();
              onChangeHotkey();
            }}
            className="rounded-lg bg-dex-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-dex-purple-700"
          >
            Alterar atalho
          </button>
        </div>
      </div>
    </div>
  );
}
