import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ToastContainer() {
  const { toasts } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          {t.type === 'success' && <CheckCircle2 size={17} color="var(--emerald)" />}
          {t.type === 'error' && <AlertCircle size={17} color="var(--accent)" />}
          {t.type === 'info' && <Info size={17} color="var(--blue)" />}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
