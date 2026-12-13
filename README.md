# Ortskalender Pettensiedel

Dieses Repository stellt den öffentlichen Kalender über GitHub Pages bereit. Der Export übernimmt den veröffentlichten Kalenderstand aus der Verwaltung. GitHub Actions erstellt die statische Seite stündlich, beim Push auf main oder beim manuellen Start des Workflows.

Einstellungen für Pages im Repository unter **Settings → Pages → Source → GitHub Actions** setzen. Der Workflow braucht das eingebaute Repository-Token für Pages. Die Kalenderquelle ist öffentlich und braucht keine Zugangsdaten.

Die Domain `eventlaswind-partysiedel.de` öffnet direkt die Abo-Seite. Der Export liefert die Termindetails, die unveränderte ICS-Datei sowie Impressum und Datenschutzerklärung mit HTTPS-Links. Bei einem vorübergehenden Fehler der Kalenderquelle bleibt die letzte erfolgreiche Pages-Bereitstellung verfügbar. Die bisherige Abo-Adresse bei Render liefert den Kalenderstand aus der Terminverwaltung.

Der Export bindet die Abo-Statistik ein, sobald die Kalenderquelle das Statistikskript und den entsprechenden Abschnitt in der Datenschutzerklärung bereitstellt. Der Browser sendet Aufrufe und Klicks an den Verwaltungsdienst. Die Kalenderdatei bleibt über GitHub Pages abrufbar.

Nach einer erfolgreichen Veröffentlichung kopiert der Workflow denselben statischen Stand in den Branch `public-snapshot`. Der Kalenderproxy kann ihn von dort abrufen, während Anfragen an den öffentlichen Kalenderpfad gezählt werden. Der Branch enthält ausschließlich die veröffentlichten Dateien.
