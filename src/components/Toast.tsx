import { X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

interface Toast {
  id: number;
  text: string;
  undo?: () => void;
}

interface ToastApi {
  toast: Toast | null;
  show: (text: string, undo?: () => void) => void;
  close: () => void;
}

const ToastContext = createContext<ToastApi>({ toast: null, show: () => {}, close: () => {} });
export const useToast = () => useContext(ToastContext).show;

let nextId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const show = useCallback((text: string, undo?: () => void) => setToast({ id: ++nextId, text, undo }), []);
  const close = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(close, toast.undo ? 8000 : 5000);
    return () => clearTimeout(timer);
  }, [toast, close]);

  return <ToastContext value={{ toast, show, close }}>{children}</ToastContext>;
}

/** Va montato dentro il <dialog> quando è aperto: tutto ciò che sta fuori è inerte. */
export function ToastView() {
  const { toast, close } = useContext(ToastContext);
  return (
    <div role="status" className="fixed inset-x-4 bottom-safe z-50 mx-auto max-w-md">
      {toast && (
        <div
          key={toast.id}
          className="flex animate-rise rounded-xl border-4 border-black bg-black text-white shadow-[4px_4px_0_0_#ff90e8]"
        >
          <p className="flex-1 px-3 py-3 text-sm font-bold">{toast.text}</p>
          {toast.undo && (
            <button
              type="button"
              className="px-3 text-sm font-bold text-sun uppercase underline underline-offset-4"
              onClick={() => {
                toast.undo?.();
                close();
              }}
            >
              Annulla
            </button>
          )}
          <button type="button" aria-label="Chiudi avviso" className="px-3" onClick={close}>
            <X className="size-5" />
          </button>
        </div>
      )}
    </div>
  );
}
