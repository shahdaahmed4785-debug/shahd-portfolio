(function () {
  var dialog = document.querySelector('.evidence-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  var image = document.createElement('img');
  var trigger;
  dialog.appendChild(image);
  document.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || !event.target.closest) return;
    var link = event.target.closest('a[data-evidence]');
    if (!link) return;
    image.src = link.href;
    image.alt = link.getAttribute('aria-label') || link.querySelector('img').alt;
    dialog.showModal();
    trigger = link;
    event.preventDefault();
  });
  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', function () {
    image.removeAttribute('src');
    if (trigger) trigger.focus();
    trigger = null;
  });
})();
