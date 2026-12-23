import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef();

  const showToast = useCallback((message, action) => {
    clearTimeout(timer.current);
    setToast({ message, action, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const close = () => {
    clearTimeout(timer.current);
    setToast(null);
  };

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <div className="toast-region" aria-live="polite">
        {toast && (
          <div className="toast" key={toast.id}>
            <CircleCheck size={18} />
            <span>{toast.message}</span>
            {toast.action && (
              <Link to={toast.action.to} className="toast-action" onClick={close}>
                {toast.action.label}
              </Link>
            )}
            <button className="icon-btn toast-close" onClick={close} aria-label="Dismiss">
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
