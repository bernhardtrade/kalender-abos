import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const render = 'https://ortskalender-abnahme.onrender.com';
const renderBase = render + '/abos';
const pagesUrl = new URL(process.env.PAGES_BASE || 'https://bernhardtrade.github.io/kalender-abos');
if (!['http:', 'https:'].includes(pagesUrl.protocol)) throw new Error('Ungültige Adresse für GitHub Pages.');
// Pages may report an HTTP URL before automatic HTTPS redirects are enabled.
pagesUrl.protocol = 'https:';
const staticBase = pagesUrl.href.replace(/\/$/, '');
const town = 'o/pettensiedel';
const calendarUrl = `${staticBase}/${town}/calendar.ics`;
const copyScript = 'assets/abo-kopieren.js';
const subscriptionStyles = 'assets/abo-seite.css';
const edelrostLogo = 'assets/logos/edelrost.png';
const site = process.argv[2] || '_site';
const sources = [
  [town + '/index.html', '/abos/' + town + '/', 'text/html', /Veröffentlichte Termine/],
  [town + '/calendar.ics', '/abos/' + town + '/calendar.ics', 'text/calendar', /^BEGIN:VCALENDAR\r?\n[\s\S]*\r?\nEND:VCALENDAR\r?\n$/],
  ['assets/style.css', '/abos/assets/style.css', 'text/css', /font-family:\s*"Roboto Condensed"/],
  ['assets/abo-termine.js', '/abos/assets/abo-termine.js', 'text/javascript', /showModal/],
  ['impressum/index.html', '/legal', 'text/html', /<h1>Impressum<\/h1>/],
  ['datenschutz/index.html', '/datenschutz', 'text/html', /<h1>Datenschutzerklärung<\/h1>/]
];
async function sourceText([,path,mime,pattern]) {
  const response = await fetch(render + path, {
    redirect: 'error',
    signal: AbortSignal.timeout(85_000),
    headers: { 'Cache-Control': 'no-cache' }
  });
  if (!response.ok || !response.headers.get('content-type')?.startsWith(mime)) {
    throw new Error('Quelle vorübergehend nicht abrufbar ' + path + ' (' + response.status + ')');
  }
  const text = await response.text();
  if (!pattern.test(text)) throw new Error('Unerwarteter Inhalt ' + path);
  return text;
}

function legalPaths(html) {
  return html.replaceAll('href="' + render + '/legal"', 'href="' + staticBase + '/impressum/"')
    .replaceAll('href="' + render + '/datenschutz"', 'href="' + staticBase + '/datenschutz/"');
}

function subscriptionHtml(html) {
  const appleUrl = calendarUrl.replace(/^https:/, 'webcal:');
  return legalPaths(html.replaceAll(renderBase, staticBase)
    .replace(/<section class="panel"><h2>Kalender abonnieren<\/h2>[\s\S]*?<\/section>/, () => `<section class="panel"><h2>Kalender abonnieren</h2>
      <p>Abonniere die öffentlichen Termine aus Etlaswind und Pettensiedel kostenlos. Deine Kalender-App ruft neue Termine und Änderungen automatisch ab.</p>
      <section class="google-abo" aria-labelledby="google-abo-titel">
        <h3 id="google-abo-titel">Google Kalender</h3>
        <p>Für Android und Samsung mit Google-Konto. Kopiere die Kalenderadresse, füge sie unter „Per URL“ ein und bestätige mit „Kalender hinzufügen“.</p>
        <label>Kalenderadresse<input id="kalenderadresse" readonly value="${calendarUrl}"></label>
        <div class="subscribe-links">
          <template id="kopieren-vorlage"><button class="button secondary" id="kalenderadresse-kopieren" type="button">Kalenderadresse kopieren</button></template>
          <a class="button" href="https://calendar.google.com/calendar/u/0/r/settings/addbyurl" target="_blank" rel="noopener">Per URL in Google Kalender öffnen</a>
        </div>
        <span id="kalenderadresse-status" role="status"></span>
        <p>Falls sich am Handy die Google-Kalender-App öffnet, richte das Abo einmal am Computer im Browser ein.</p>
        <details>
          <summary>Termine fehlen am Handy?</summary>
          <p>Prüfe zuerst in Google Kalender im Browser, ob „Eventlaswind und Partysiedel“ unter „Weitere Kalender“ vorhanden und eingeblendet ist. Verwende am Handy dasselbe Google-Konto und blende den Kalender in der Kalender-App ein.</p>
          <p>In Samsung Kalender findest du ihn unter „Kalender verwalten“ beim Google-Konto. Falls er dort fehlt, prüfe die Kalender-Synchronisierung für dieses Konto.</p>
        </details>
      </section>
      <div class="subscribe-links">
        <a class="button secondary" href="${appleUrl}">Apple Kalender</a>
        <a class="button secondary" href="https://outlook.live.com/calendar/0/addcalendar">Outlook</a>
      </div>
      <p>Wähle in Outlook „Aus dem Internet abonnieren“ und füge die Kalenderadresse ein.</p>
    </section>`))
    .replace(/<script src="[^"]+\/assets\/abo-statistik\.js"[^>]*><\/script>/g, '')
    .replace('</head>', `<link rel="stylesheet" href="${staticBase}/${subscriptionStyles}"></head>`)
    .replace('</body>', `<script src="${staticBase}/${copyScript}" defer></script></body>`);
}

function legalHtml(html) {
  return legalPaths(html
    .replaceAll('href="/legal"', 'href="' + staticBase + '/impressum/"')
    .replaceAll('href="/datenschutz"', 'href="' + staticBase + '/datenschutz/"')
    .replaceAll('href="/style.css"', 'href="' + staticBase + '/assets/style.css"')
    .replaceAll('href="/"', 'href="' + staticBase + '/"')
    .replace(/<nav class="site-nav"[^>]*>[\s\S]*?<\/nav>/,
      '<nav class="site-nav" aria-label="Hauptnavigation"><a href="' + staticBase + '/' + town + '/">Ortskalender</a></nav>'));
}

const pagesPrivacy = `<h2>GitHub Pages</h2>
<p>Die öffentliche Abo-Seite und der dort bereitgestellte Kalenderfeed werden über GitHub Pages von GitHub, Inc. bereitgestellt. Laut GitHub wird beim Besuch die IP-Adresse aus Sicherheitsgründen protokolliert und gespeichert. Rechtsgrundlage ist Art. 6 Abs. 1 Buchst. f DSGVO. Das berechtigte Interesse ist die zuverlässige Bereitstellung der Abo-Seite und des Feeds. Informationen zu weiterer Verarbeitung und Drittlandübermittlungen stehen in der Datenschutzerklärung von GitHub.</p>
<p><a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">Datenschutzerklärung von GitHub</a></p>`;

let input;
for (let attempt = 0; attempt < 4; attempt++) {
  try {
    const read = await Promise.all(sources.map(sourceText));
    const [abo, ics] = await Promise.all([sourceText(sources[0]), sourceText(sources[1])]);
    if (abo !== read[0] || ics !== read[1]) throw new Error('Kalender wurde zwischenzeitlich aktualisiert.');
    input = read;
    break;
  } catch (error) {
    if (attempt === 3) throw error;
    await wait((attempt + 1) * 8_000);
  }
}

const website = Object.fromEntries(sources.map(([name], index) => [name, input[index]]));
const calendarPage = subscriptionHtml(website[town + '/index.html']);
website[town + '/index.html'] = calendarPage;
website['index.html'] = calendarPage;
website[copyScript] = await readFile(new URL(`./${copyScript}`, import.meta.url), 'utf8');
website[subscriptionStyles] = await readFile(new URL(`./${subscriptionStyles}`, import.meta.url), 'utf8');
website[edelrostLogo] = await readFile(new URL(`./${edelrostLogo}`, import.meta.url));
website['impressum/index.html'] = legalHtml(website['impressum/index.html']);
website['datenschutz/index.html'] = legalHtml(website['datenschutz/index.html'])
  .replace('<h1>Datenschutzerklärung</h1>', '<h1>Datenschutzerklärung</h1>' + pagesPrivacy)
  .replace('Render Services, Inc. stellt die Website und den Kalenderfeed bereit.',
    'Render Services, Inc. stellt die Terminverwaltung und die bisherige Abo-Adresse bereit.');
website['.nojekyll'] = '';

if (!calendarPage.includes(`id="kalenderadresse" readonly value="${calendarUrl}"`) ||
    !calendarPage.includes(staticBase + '/assets/abo-termine.js') ||
    calendarPage.includes(renderBase) ||
    calendarPage.includes('abo-statistik.js')) {
  throw new Error('Abo-Links oder Kalenderdateien konnten nicht korrekt umgestellt werden.');
}
for (const [name, content] of Object.entries(website)) {
  const file = join(site, name);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content);
}
console.log('Abo-Seite, Kalenderfeed, Impressum, Datenschutz und Webdateien exportiert.');
