/* Optional enhancement: native HTML remains usable if this script never loads. */
(function () {
  'use strict';
  var root = document.querySelector('.signature-v4');
  if (!root) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window && typeof Element.prototype.animate === 'function') {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        try { entry.target.animate([{transform:'translateY(9px)'},{transform:'translateY(0)'}], {duration:480,easing:'ease-out'}); } catch (_) {}
      });
    }, {threshold:0.12});
    root.querySelectorAll('.section h2, .project-cover, .writing-grid blockquote').forEach(function (el) { observer.observe(el); });
  }
  if (!reduce && 'IntersectionObserver' in window && window.requestAnimationFrame) {
    var counts = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        counts.unobserve(entry.target);
        var el = entry.target, end = Number(el.getAttribute('data-counter'));
        if (!isFinite(end) || end < 0) return;
        var original = el.textContent, start = null;
        function tick(now) {
          if (start === null) start = now;
          var ratio = Math.min(1, (now - start) / 550);
          el.textContent = ratio === 1 ? original : Math.round(end * (.75 + .25 * ratio)).toLocaleString('en-US');
          if (ratio < 1) window.requestAnimationFrame(tick);
        }
        window.requestAnimationFrame(tick);
      });
    }, {threshold:0.5});
    root.querySelectorAll('[data-counter]').forEach(function (el) { counts.observe(el); });
  }
  // Native link fallback on browsers without dialog support; no content is hidden.
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  var dialog = document.createElement('dialog');
  dialog.className = 'editorial-dialog';
  dialog.setAttribute('aria-label', root.lang === 'ar' ? 'عرض الصورة' : 'Image preview');
  var close = document.createElement('button');
  close.type = 'button'; close.className = 'editorial-close'; close.textContent = '×';
  close.setAttribute('aria-label',root.lang === 'ar' ? 'إغلاق' : 'Close');
  var img = document.createElement('img');
  dialog.appendChild(close); dialog.appendChild(img); document.body.appendChild(dialog);
  var opener;
  root.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[data-lightbox]');
    if (!a) return;
    var source = a.querySelector('img');
    if (!source) return;
    try {
      img.src = a.href; img.alt = source.alt || '';
      dialog.showModal(); opener = a; e.preventDefault(); close.focus();
    } catch (_) { img.removeAttribute('src'); }
  });
  close.addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', function () { img.removeAttribute('src'); if (opener) opener.focus(); });
})();
