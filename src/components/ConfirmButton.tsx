import { useEffect, useState, type ReactNode } from 'react';

/** Pulsante distruttivo: il primo tocco chiede conferma, il secondo esegue. */
export function ConfirmButton({ children, confirm, onConfirm }: { children: ReactNode; confirm: string; onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 5000);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      onBlur={() => setArmed(false)}
      className={`btn w-full ${armed ? 'bg-black text-white' : 'bg-red-400'}`}
    >
      {armed ? confirm : children}
    </button>
  );
}
