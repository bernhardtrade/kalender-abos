(() => {
  const { endpoint } = document.currentScript.dataset;

  function count(action) {
    fetch(endpoint, {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      keepalive: true,
      body: new URLSearchParams({ action })
    }).catch(() => {});
  }

  count('view');
  for (const link of document.querySelectorAll('[data-abo]')) {
    link.addEventListener('click', () => count(link.dataset.abo));
    link.addEventListener('auxclick', event => {
      if (event.button === 1) count(link.dataset.abo);
    });
  }
})();
