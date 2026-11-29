# Ortskalender Pettensiedel

Dieses Repository stellt den öffentlichen Kalender über GitHub Pages bereit. Der Export übernimmt den veröffentlichten Kalenderstand aus der Verwaltung. GitHub Actions erstellt die statische Seite stündlich, beim Push auf main oder beim manuellen Start des Workflows.

Einstellungen für Pages im Repository unter **Settings → Pages → Source → GitHub Actions** setzen. Der Workflow braucht das eingebaute Repository-Token für Pages. Die Kalenderquelle ist öffentlich und braucht keine Zugangsdaten.

Der Export liefert die Abo-Seite mit Termindetails, die unveränderte ICS-Datei sowie Impressum und Datenschutzerklärung. Bei einem vorübergehenden Fehler der Kalenderquelle bleibt die letzte erfolgreiche Pages-Bereitstellung verfügbar. Die bisherige Abo-Adresse liefert denselben Kalenderstand weiterhin aus der Terminverwaltung.
