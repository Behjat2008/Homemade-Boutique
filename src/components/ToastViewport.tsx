import {X} from 'lucide-react';
import {useStore} from '../context/StoreContext';

export function ToastViewport() {
  const {toasts, dismissToast} = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-[60] flex flex-col gap-2 max-w-xs w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto bg-white border border-[#EADBD3] rounded-xl px-4 py-3 shadow-lg flex items-start justify-between gap-3 text-xs font-medium text-[#261717]"
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-[#7A6161] hover:text-[#261717] shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
