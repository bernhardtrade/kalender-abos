const calendar = document.querySelector('.public-calendar');

calendar?.addEventListener('click', event => {
  const trigger = event.target.closest('[data-event-details]');
  if (trigger) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const dialog = document.getElementById(trigger.hash.slice(1));
    if (typeof dialog?.showModal !== 'function') return;
    event.preventDefault();
    dialog.showModal();
    dialog.querySelector('[data-close-event]').focus();
    dialog.addEventListener('close', () => trigger.focus({ preventScroll: true }), { once: true });
    return;
  }

  const dialog = event.target.closest('.calendar-dialog');
  if (!dialog?.open) return;
  if (event.target === dialog || event.target.closest('[data-close-event]')) {
    event.preventDefault();
    dialog.close();
  }
});
