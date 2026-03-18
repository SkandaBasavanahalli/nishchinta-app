import { useState, useCallback, type ReactNode } from 'react';
import { cn } from '../lib/utils';
import { ToastContext, type ToastType, type Toast } from './ToastContext';

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "px-4 py-3 rounded-md shadow-lg font-medium text-sm animate-fade-in text-white min-w-[300px]",
              t.type === 'success' && "bg-gold text-primary shadow-gold/20",
              t.type === 'error' && "bg-urgent shadow-urgent/20",
              t.type === 'info' && "bg-teal shadow-teal/20",
              t.type === 'warning' && "bg-amber shadow-amber/20"
            )}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
