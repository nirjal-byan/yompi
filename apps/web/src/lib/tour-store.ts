const STORAGE_KEY = "yompi-tour-done";
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribeToTour(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isTourDone() {
  return window.localStorage.getItem(STORAGE_KEY) === "true";
}

export function finishTour() {
  window.localStorage.setItem(STORAGE_KEY, "true");
  notify();
}

export function replayTour() {
  window.localStorage.removeItem(STORAGE_KEY);
  notify();
}
