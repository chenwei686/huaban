let timer = null;

export function setupAutoSave(getCurrentDrawing, saveFn, delay = 500) {
  function trigger() {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const data = getCurrentDrawing();
      if (data) {
        try { await saveFn(data); } catch (e) { console.warn('Auto-save failed:', e); }
      }
    }, delay);
  }

  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'hidden') {
      clearTimeout(timer);
      const data = getCurrentDrawing();
      if (data) {
        try { await saveFn(data); } catch (e) { console.warn('Auto-save on hide failed:', e); }
      }
    }
  });

  return trigger;
}
