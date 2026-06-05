import { create } from 'zustand';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppState {
  currentEmployeeId: string;
  currentLocationId: string;
  toasts: Toast[];
  
  // Actions
  setEmployee: (id: string, locationId: string) => void;
  addToast: (message: string, type: Toast['type']) => void;
  removeToast: (id: string) => void;
}

export const useStore = create<AppState>((set) => ({
  currentEmployeeId: 'emp_1', // Default mock user
  currentLocationId: 'loc_sf',
  toasts: [],
  
  setEmployee: (id, locationId) => set({ currentEmployeeId: id, currentLocationId: locationId }),
  
  addToast: (message, type) => {
    const id = Math.random().toString(36).substring(7);
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    // Auto-remove toast after 4s
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },
  
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
