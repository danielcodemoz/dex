interface HotkeyConflictDialogProps {
  conflict: string;
  onClose: () => void;
  onChangeHotkey: () => void;
}

export default function HotkeyConflictDialog({ 
  conflict, 
  onClose, 
  onChangeHotkey 
}: HotkeyConflictDialogProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
          Conflito de Atalho
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          O atalho está em uso por outro aplicativo. Por favor, escolha um atalho diferente nas configurações.
        </p>
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded p-3 mb-6">
          <p className="text-sm text-red-800 dark:text-red-200 font-mono">
            {conflict}
          </p>
        </div>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors"
          >
            Fechar
          </button>
          <button
            onClick={() => {
              onClose();
              onChangeHotkey();
            }}
            className="px-4 py-2 text-sm font-medium bg-dex-purple-600 text-white rounded hover:bg-dex-purple-700 transition-colors"
          >
            Alterar Atalho
          </button>
        </div>
      </div>
    </div>
  );
}
