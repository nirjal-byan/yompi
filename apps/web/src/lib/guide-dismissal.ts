const STORAGE_KEY = "yompi-guide-closed";
const listeners = new Set<() => void>();

export function subscribeToGuideDismissal(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isGuideDismissed() {
  return window.sessionStorage.getItem(STORAGE_KEY) === "true";
}

export function dismissGuide() {
  window.sessionStorage.setItem(STORAGE_KEY, "true");
  listeners.forEach((listener) => listener());
}
