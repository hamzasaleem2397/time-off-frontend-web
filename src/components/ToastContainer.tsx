"use client";

import { useStore } from '@/store/useStore';

export const ToastContainer = () => {
  const toasts = useStore((state) => state.toasts);
  const removeToast = useStore((state) => state.removeToast);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`px-4 py-3 rounded-md shadow-lg flex items-center justify-between min-w-[250px] transition-all hover-lift ${
            toast.type === 'error' ? 'bg-red-500/90' : toast.type === 'success' ? 'bg-green-500/90' : 'bg-blue-500/90'
          } text-white`}
        >
          <span>{toast.message}</span>
          <button onClick={() => removeToast(toast.id)} className="ml-4 opacity-70 hover:opacity-100">
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};
