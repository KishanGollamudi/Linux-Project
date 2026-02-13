const AUTOSAVE_INTERVAL_MS = 30000;

export const startAutosave = (callback) => {
  const timer = setInterval(callback, AUTOSAVE_INTERVAL_MS);
  return () => clearInterval(timer);
};

export const saveCrashRecovery = (payload) => {
  localStorage.setItem('manjaword-crash-recovery', JSON.stringify(payload));
};

export const loadCrashRecovery = () => {
  const raw = localStorage.getItem('manjaword-crash-recovery');
  if (!raw) return null;

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const clearCrashRecovery = () => {
  localStorage.removeItem('manjaword-crash-recovery');
};
