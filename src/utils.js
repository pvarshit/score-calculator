import { useState, useCallback } from 'react';

let toastId = 0;
export function useToast() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = ++toastId;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  }, []);

  return { toasts, addToast };
}

export function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

export function createPlayer(name = '', role = 'BAT') {
  return { id: generateId(), name, role, isCaptain: false };
}

export function createTeam(name, colorClass) {
  return {
    id: generateId(),
    name,
    colorClass,
    players: [],
  };
}
