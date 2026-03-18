import { useContext } from 'react';
import { ToastContext } from './ToastContext';

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    return { toast: () => {} };
  }
  return context;
}
