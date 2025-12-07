import type { ModalState } from './types';

export default function Modal({ modal, onCancel, onConfirm }: { modal: ModalState; onCancel: () => void; onConfirm: () => void }) {
  if (!modal.isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white text-slate-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in zoom-in-95 duration-200">
        <h3 className="text-xl font-bold mb-2">{modal.title}</h3>
        <p className="text-slate-600 mb-6">{modal.message}</p>

        <div className="flex gap-3 justify-end">
          {!modal.isAlertOnly && (
            <button onClick={onCancel} className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-lg font-medium transition-colors">
              Avbryt
            </button>
          )}
          <button onClick={onConfirm} className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold shadow-lg shadow-red-200 transition-colors">
            {modal.isAlertOnly ? 'Lukk' : modal.confirmLabel || 'Bekreft'}
          </button>
        </div>
      </div>
    </div>
  );
}

