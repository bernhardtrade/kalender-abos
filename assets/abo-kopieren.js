const address = document.getElementById('kalenderadresse');
const template = document.getElementById('kopieren-vorlage');
template.replaceWith(template.content);
const copyButton = document.getElementById('kalenderadresse-kopieren');
const copyStatus = document.getElementById('kalenderadresse-status');

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(address.value);
    copyStatus.textContent = 'Kalenderadresse kopiert.';
  } catch {
    address.focus();
    address.select();
    copyStatus.textContent = 'Die Adresse ist markiert. Wähle „Kopieren“.';
  }
});
