// After a deploy, a browser holding the previous index.html can request
// JS chunks that no longer exist ("Failed to fetch dynamically imported
// module"). One automatic reload fetches the fresh index and chunks, so
// members never see the error screen. A sessionStorage timestamp guards
// against reload loops if the failure is not deploy-related.
const RELOAD_FLAG = 'archicopro:chunk-reload-at';
const RELOAD_WINDOW_MS = 60_000;

const CHUNK_ERROR_PATTERN =
  /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|loading chunk [\w-]+ failed|chunkloaderror/i;

export function isChunkLoadError(error: unknown): boolean {
  const message =
    error instanceof Error ? `${error.name} ${error.message}` : String(error ?? '');
  return CHUNK_ERROR_PATTERN.test(message);
}

// Reloads once per window. Returns true when a reload was triggered.
export function reloadOnceForChunkError(error: unknown): boolean {
  if (!isChunkLoadError(error)) return false;
  try {
    const last = Number(sessionStorage.getItem(RELOAD_FLAG) ?? 0);
    if (Date.now() - last < RELOAD_WINDOW_MS) return false;
    sessionStorage.setItem(RELOAD_FLAG, String(Date.now()));
  } catch {
    // sessionStorage unavailable: still reload, the error screen is worse.
  }
  window.location.reload();
  return true;
}

export function installChunkReloadHandler(): void {
  // Vite fires this when a preloaded chunk fails after a deploy.
  window.addEventListener('vite:preloadError', (event) => {
    if (reloadOnceForChunkError((event as { payload?: unknown }).payload ?? event)) {
      event.preventDefault();
    }
  });
  window.addEventListener('unhandledrejection', (event) => {
    reloadOnceForChunkError(event.reason);
  });
}
