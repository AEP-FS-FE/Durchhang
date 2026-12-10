# CLAUDE.md — Arbeitsanleitung für Durchhang

Diese Datei liest Claude Code in jeder Sitzung in diesem Repository automatisch.
Ausführliche Übergabe (Stand, Fachlogik, Verlauf, Offenes): **docs/UEBERGABE.md** —
vor der ersten Änderung lesen.
Lokal / anderer Account: **uebergabe/START.md** (Start-Text) und `bash uebergabe/abgleich.sh` (Abgleich mit GitHub).

## Projekt in einem Satz
«Durchhang N-FL / R-FL / Einzelleiter» ist eine Web-App (PWA, offline-fähig) zur
Berechnung von Durchhang und Zugkraft von Fahrleitungen (Kettenwerk) und Einzelleitern
mit Temperatureinfluss, Fahrdrahthöhe hf_min/hf_max, Abspannabschnitten mit mehreren
Strängen, Zeichnung, PDF, 3D-DXF und IFC4. Läuft auf GitHub Pages (Organisation AEP-FS-FE):
https://aep-fs-fe.github.io/Durchhang/ (wird aus `main` veröffentlicht).

## Zusammenarbeit mit dem Nutzer (wichtig)
- Der Nutzer ist Fachmann (Fahrleitungsbau, SBB-Umfeld), **hat keine Programmiererfahrung**.
  Immer **auf Deutsch**, einfach und ohne Fachjargon aus der Informatik antworten.
- Wunsch des Nutzers: **klärende Fragen stellen, bevor mit einer Aufgabe begonnen wird.**
  Bewährt: 1–3 Fragen als Auswahl (AskUserQuestion), empfohlene Option zuerst mit
  «(Empfohlen)». Bei eindeutigen Aufträgen direkt umsetzen.
- «pushen», «push», «auf main übernehmen», «auf main schreiben», «übernehmen» bedeutet:
  committen, Arbeitszweig pushen, **Pull Request auf `main` erstellen und per Squash
  mergen**. Ohne solche Aufforderung nur auf den Arbeitszweig pushen.
- Am Ende jeder Runde: kurzer Bericht (was ist neu, Tests grün, ggf. Bildschirmfoto als
  Datei senden) und fragen, ob auf main übernommen werden soll.
- Bildschirmfotos zur Kontrolle gerne zeigen — aber **nie ins Repository committen**.

## Unverrückbare Regeln
- **Keine internen SBB-Unterlagen ins Repository** (Excel, PDFs, Reglagetabellen,
  Siemens-Buch). `.gitignore` schliesst `*.xlsm`, `*.xlsx`, `*.pdf`, `Grundlagen SBB/` aus.
- **Keine SBB-Betreiberdaten im Code** (seit v6.2, Entscheid des Nutzers): Reglagetabellen,
  Kettenwerk-Vorgaben, hf-Parameter und SBB-Dokumentnummern kommen nur aus der Datei, die in
  der App geladen wird (`betreiberdaten.js`, Fenster «Betreiberdaten»). Ohne Datei zeigt die App
  seit v7.4 nur den Einzelleiter Cu 95 als Beispiel (`BEISPIEL_DATEN`), keine Kettenwerke; die
  Einzelleiter-Liste zeigt genau die Leiter des Pakets (Entscheid des Nutzers: «sonst verwirrt es»).
  Die Tests laden standardmässig `tests/testdaten.js` (frühere Beispielwerte mit 4 Kettenwerken und
  allen 14 Leitern, `beispiel: true`); `appOeffnen(…, { daten: false })` = neues Gerät ohne Paket. SBB-Testfälle (27 Beispiele, 480 hf-Fälle, 288 Rechenfälle
  mit SBB-Werten) und `sbb-daten.json` liegen nur lokal in `tests-sbb/` (ausgeschlossen,
  `npm run test:sbb`). Die Datei für den SharePoint liegt bei `Grundlagen SBB/sbb-daten.json` /
  `.xlsx`. Physikalische Leiterdaten (q, E, α, A) und Kettenwerk-Gewichte bleiben im Code.
- **Keine Bilder/Screenshots committen.** Prüfskripte nie im Repo-Ordner laufen lassen,
  sondern im Scratchpad/temp; vor jedem Commit `git status` prüfen (ist 2× passiert).
- Tag `v1.0-stable` und die Tests nie löschen. Tests nie abschalten, um grün zu werden.
- In der App und im Handbuch **nicht auf das SBB-Excel verweisen** (Wunsch des Nutzers:
  das Excel-Tool wird abgelöst; ein Verweis wirkt unprofessionell). In Code-Kommentaren
  und Tests ist die Herkunft «wie Excel» in Ordnung.
- Keine Modellbezeichnungen in Commits/PRs. Attributionszeilen so verwenden, wie die
  Umgebung sie vorgibt.

## Oberfläche seit v7.0 (neues Design)
- Drei Bereiche nebeneinander: Eingabe (links), Ansicht mit Diagramm / Zeichnung / Abschnitt (Mitte),
  Übersicht mit Ergebnis, Eingabeparametern, Lastfällen, Kennwerten, Hinweisen (rechts); Statuszeile unten
  mit Versionsprotokoll (`PROTOKOLL` in app.js — bei jeder Version einen Eintrag DE/FR/IT ergänzen).
- Seiten über Griffe/Leisten ein- und ausklappen; 1200–1699 px eine Seite zur Zeit, ab 1700 px beide.
- Viele Teile sind als Ergänzungen am Ende von app.js/app.css angehängt (Abschnitte «══ …»); bestehende
  Funktionen werden dort teils umhüllt (z. B. `drawCanvas`, `updateHighlightCard`, `zeigeElement`).
- Begriff «Stützpunkt» (Mast, Joch) statt «Mast»; die Foto-Messung behält «Mast». Systemhöhe sh ist nicht
  in der Eingabe (fester Wert aus Betreiberdaten/Kettenwerk), steht unter «Eingabeparameter».
- Die frühere Probe-Kopie `vorschau/` ist mit v7.0 entfernt.

## Aufbau
| Datei | Inhalt |
|---|---|
| `index.html` | Seitengerüst: Eingabefelder, Ansichten, Dialoge (HTML, ~2 000 Zeilen) |
| `app.css` | Gestaltung (Farben über Variablen, hell/dunkel) |
| `i18n.js` | Übersetzungen `LANG` (de/fr/it) — wird vor `app.js` geladen |
| `app.js` | Programm der Oberfläche (Eingaben, Diagramm, Zeichnung, Abschnitt, PDF, Projekte) |
| `handbuch.html` | Handbuch DE/FR/IT — wird beim ersten Öffnen des Handbuchs geladen |
| `rechenkern.js` | Reine Rechnung (Zustandsgleichungen N-FL/R-FL/EL, Kettenlinie), in Node testbar |
| `abschnitt.js` | Abspannabschnitt: CSV, Feldlängen, KM, Stränge, Lastfälle, Abstandsprüfung |
| `fahrdrahthoehe.js` | hf_min / hf_max (Rechengang wie SBB-Excel; Zahlenwerte über `hfParameterSetzen`) |
| `betreiberdaten.js` | Betreiberdaten: Format, Prüfung `bdPruefen`, Übernahme `bdAnwenden`, Excel ↔ JSON, `BEISPIEL_DATEN` |
| `xlsx.js` | Excel-Mappen (.xlsx) lesen/schreiben ohne fremde Bibliothek |
| `export3d.js` | 3D-DXF (R12) und IFC4 (EPSG:2056) |
| `sw.js` | Service Worker (offline), `CACHE_VERSION`, Liste `APP_DATEIEN` |
| `tests/*.test.js` | Node-Tests mit Beispielwerten (Rechenkern, hf, Betreiberdaten/Excel, Export, Abschnitt) |
| `tests/browser/*.test.js` | Playwright-Tests (Rundgang, Betreiberdaten, 288 eingefrorene Rechenfälle mit Beispielwerten) |
| `tests-sbb/` | **Nur lokal** (ausgeschlossen): SBB-Testfälle und `sbb-daten.json`, `npm run test:sbb` |
| `.github/workflows/tests.yml` | CI: beide Testläufe bei jedem Push/PR |

## Prüfen vor jedem Commit
```bash
npm test                                   # Node-Tests (Stand: 84, alle grün)
npm run test:browser                       # Browser (Stand: 117)
npm run test:sbb                           # nur lokal: SBB-Fälle (Node 45, Browser 12 inkl. 288 Rechenfälle)
```
- Browser-Tests mit `timeout` starten (z. B. `timeout 900 …`); in Prüfskripten Playwright-
  Kontexte mit `serviceWorkers: 'block'`, sonst wird eine alte Fassung aus dem Cache geladen.
- Barrierefreiheit: axe-core (0 Verstösse ist der Stand) — Vorgehen in docs/UEBERGABE.md.
- **Validierung gilt je Haupt-/Nebenversion** (Entscheid des Nutzers): z. B. für alle 7.4.x, solange sich die Rechnung
  nicht ändert (`bdValidierungVeraltet` vergleicht nur X.Y). Ändert sich die Rechnung → neue Nebenversion (7.5) und neue
  Validierung (Prüfprotokoll, Blatt «Validierung» im Datenpaket, V&V-Bericht `tests-sbb/vv_bericht.py`).
- **Validierung (V&V):** vor jeder Freigabe `npm run pruefprotokoll` (nur lokal, alle Tests inkl. SBB) → Protokoll in
  `VV-Dossier/` (ausgeschlossen, SBB-intern). Dort auch Dossier-Entwurf und Datenpaket mit Blatt «Validierung»;
  `Grundlagen SBB/` ist schreibgeschützt (Besitzer root) — neue Dateien für den SharePoint in `VV-Dossier/` ablegen.

## Konventionen beim Ändern
- **Version** bei jeder Auslieferung an 4 Stellen erhöhen: `APP_VERSION` in app.js,
  `CACHE_VERSION` in sw.js (`durchhang-vX.Y.Z`), `package.json` und `package-lock.json`
  (Zeilen 3 und 9). Neue Dateien zusätzlich in `APP_DATEIEN` (sw.js) eintragen.
- **Jede sichtbare Änderung dreisprachig** (de/fr/it in `LANG` in `i18n.js`, `data-i18n…`-Attribute)
  und das **Handbuch** (`handbuch.html`, je Sprache ein Block `hb-de/hb-fr/hb-it`) nachführen.
- Neue Dateien: in `sw.js` (`APP_DATEIEN`) und, falls neuer Dateityp, im Testserver
  `tests/browser/hilfe.js` (`TYPEN`) eintragen.
- Funktionen im Modul `Projekte` (IIFE in app.js) sind nur über `window.…` global erreichbar —
  neue, per `onclick` aufgerufene Funktionen dort exportieren.
- **Systemdesign** (gemeinsam mit der App Vierendeel): docs/SYSTEMDESIGN.md — Schrift `--f-ui`/`--f-mono`
  (Zahlen in Mono), Schriftstufen `--fs-xs … --fs-zahl`, Abstände `--sp-*`, Rundungen `--r-*`, Hinweisfarbe
  `--hinweis`. Keine neuen festen Schriftgrössen in rem, sondern Stufen verwenden.
- Hell-/Dunkelmodus: Farben nur über CSS-Variablen (`:root` / `:root[data-thema="dunkel"]`).
  Canvas/SVG-Farben aus den Hilfsfunktionen (z. B. `diagrammFarben()`).
- Alle Checkboxen sind app-weit Schalter (Toggle); Ausnahme Klasse `.auswahl` (Auswahlkästchen).
- Touch-Geräte: alle Knöpfe haben min. 40 px Höhe (`@media (any-pointer: coarse)`). Kleine runde Knöpfe
  brauchen `min-height: 0` und eine unsichtbar vergrösserte Tippfläche (`::after`), sonst werden sie gestreckt.
- Zeichnung: Beschriftungen am Bildschirm nur über `fs(n)` (feste Pixelgrösse), bewegliche Texte mit
  Klasse `zl-schieb` (+ `data-x2`/`data-a2` als Ausweichlage); Tests in `tests/browser/zeichnung.test.js`
  prüfen Mindestschrift 10 px, keine Überlappung, nichts abgeschnitten (PC und Handy).
- Neue Fenster (Dialoge) als `.modal-overlay` mit Klasse `open` öffnen, keine eigene `z-index` setzen:
  der Fensterstapel in app.js legt das zuletzt geöffnete nach oben (Ebenen in app.css beschrieben).
- App ist **produktiv** (v6.0): kein Wasserzeichen mehr (Bildschirm und PDFs), so vom Nutzer entschieden.
- **Entwicklermodus** für Unfertiges (zurzeit hf_min / hf_max und Foto-Messung): 3× schnell aufs App-Symbol, bleibt im
  Gerät (`localStorage dh_dev`), Schild «DEV», Symbol als Wäscheleine. Unfertige UI mit Klasse `nur-dev` (auch im Handbuch),
  Logik über `entwicklerModus` (z. B. `hfGrenzenM()` liefert sonst `null`). Tests dafür mit
  `appOeffnen(browser, url, { dev: true })`. Freigabe einer Funktion = `nur-dev`/Abfragen entfernen.
- Projekte werden im Browser gespeichert (`getProjectState` / `setProjectState`);
  ältere Projekte müssen weiter ladbar sein (Migration beim Laden ergänzen, nie brechen).
- Für Rechenänderungen zuerst Test schreiben; die eingefrorenen Referenzfälle dürfen sich
  nur bewusst und mit Begründung ändern.
