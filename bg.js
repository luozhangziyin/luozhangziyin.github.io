/* Subtle cursor-following light.
   The drifting aurora is pure CSS (see body::before in styles.css); this script
   only feeds the pointer position into the --mx/--my CSS variables used by the
   body::after cursor glow. Skipped for reduced-motion and touch devices. */
(function () {
  if (window.matchMedia) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover)').matches) return;
  }
  var root = document.documentElement;
  window.addEventListener('mousemove', function (e) {
    root.style.setProperty('--mx', e.clientX + 'px');
    root.style.setProperty('--my', e.clientY + 'px');
  }, { passive: true });
})();
