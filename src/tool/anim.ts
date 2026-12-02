// Replaying one-shot CSS animations (.bubble.pop, .live.tick, .card.changed, .out.flash, .fred.hop).
// The class is taken off and put back after a forced reflow, exactly as the old page did. These classes
// are left out of the element's React className (or, for .card.changed, kept in it once set), so a
// re-render never strips them mid-animation.

export const reduced = (() => {
  try {
    return matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
})();

export function restartClass(el: HTMLElement | null, cls: string): void {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}
