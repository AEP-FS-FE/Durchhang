# Durchhang – Weiterarbeiten in einem neuen Chat / mit anderem Account

Stand: 30. November 2026 · App-Version **v7.4.2** · alles auf `main`

> Dieser Ordner `uebergabe/` ist nur eine Starthilfe für einen neuen Chat oder Account.
> Er gehört nicht zur App und kann jederzeit gelöscht werden.

---

## 1. Wo alles liegt

| Was | Wo |
|---|---|
| Programm (Quelle) | GitHub: https://github.com/AEP-FS-FE/Durchhang – Zweig **main** = aktueller Stand |
| Laufende App | https://aep-fs-fe.github.io/Durchhang/ (wird automatisch aus `main` veröffentlicht) |
| Organisation | **AEP-FS-FE** (Owner: ivanperic84, Funktionskonto fachentwicklung-fs, weitere eingeladen) |
| Arbeitsregeln für Claude | `CLAUDE.md` – Claude liest sie bei jedem Start automatisch |
| Ausführliche Übergabe | `docs/UEBERGABE.md` (Fachlogik, Entscheidungen, Verlauf, Offenes, V&V) |
| Umzug und Einstellungen GitHub | `uebergabe/Umzug_GitHub.md` |
| Lokaler Ordner | `~/projekte/Durchhang` (WSL Ubuntu) – im Windows-Explorer `\\wsl.localhost\Ubuntu\home\ivan_peric\projekte\Durchhang` |

**Nur lokal, nie auf GitHub** (bleiben beim Account-Wechsel auf diesem Computer erhalten):

| Ordner | Inhalt |
|---|---|
| `Grundlagen SBB/` | SBB-Unterlagen und Datenpaket für den SharePoint (schreibgeschützt, Kopieren mit `sudo cp`) |
| `tests-sbb/` | SBB-Testfälle, `sbb-daten.json`, Erzeugung V&V-Bericht und Anleitung (`vv-werkzeuge/LIESMICH.md`) |
| `VV-Dossier/` | V&V-Bericht, Anleitung «Erste Schritte», Prüfprotokolle, Datenpaket mit Validierung, Infoschreiben |
| `vergleichsberechnungen/` | Word-Vorlage SBB und Validierungstabelle |

---

## 2. Account wechseln

1. In Claude abmelden und mit dem anderen Account anmelden (Desktop-App: Einstellungen; Terminal: `/logout`, `/login`).
2. Neuen Chat im Ordner `~/projekte/Durchhang` starten.
3. GitHub bleibt verbunden: Die Anmeldung von `gh` (Konto ivanperic84) gehört zum Computer, nicht zum
   Claude-Account. Prüfen bei Bedarf: `gh auth status`.

Lokalen Ordner mit GitHub abgleichen (im Ubuntu-Terminal):

```bash
cd ~/projekte/Durchhang
bash uebergabe/abgleich.sh               # holt den aktuellen Stand von GitHub (main)
bash uebergabe/abgleich.sh --einrichten  # dasselbe + Prüfwerkzeuge einrichten (einmalig)
```

Das Skript hält an, wenn lokal noch nicht gesicherte Änderungen an Programmdateien vorliegen.

Prüfprotokoll für eine neue Version (Validierung): Anleitung in `uebergabe/PRUEFPROTOKOLL.md`.

---

## 3. Erste Nachricht im neuen Chat (einfach einfügen)

> Hallo! Wir arbeiten weiter an der App «Durchhang» (dieses Repository, GitHub
> AEP-FS-FE/Durchhang, App https://aep-fs-fe.github.io/Durchhang/). Lies zuerst `CLAUDE.md`,
> `docs/UEBERGABE.md` und `uebergabe/START.md` vollständig – dort stehen Regeln, Fachlogik,
> Entscheidungen und offene Punkte. Aktueller Stand: v7.4.2 auf `main`, alle Tests grün
> (Node 72, Browser 110, SBB lokal). Bitte: immer auf Deutsch, einfach erklären (ich
> programmiere nicht), vor Aufgaben kurz klärende Fragen als Auswahl stellen, nach jeder
> Runde kurzer Bericht. «Übernehmen» heisst: Pull Request auf `main` und per Squash mergen.
> Keine SBB-Unterlagen und keine Bildschirmfotos ins Repository. Arbeite auf einem eigenen
> Arbeitszweig ab `main`. Bestätige kurz, dass du alles gelesen hast, und nenne die offenen Punkte.

---

## 4. Offene Punkte (Stand 30.11.2026)

**Beim Nutzer**
1. Datenpaket nach «Grundlagen SBB» kopieren:
   `sudo cp ~/projekte/Durchhang/VV-Dossier/sbb-daten.json ~/projekte/Durchhang/VV-Dossier/sbb-daten.xlsx ~/projekte/Durchhang/"Grundlagen SBB"/`
2. Word-Dokumente in `VV-Dossier/` ergänzen (Namen, «Gültig ab», DMS-Nummer im V&V-Bericht,
   E-Mail in der Anleitung Kap. 3.6) und Felder aktualisieren.
3. Validierungsblätter des Excel-Tools als PDF für Anhang B drucken, bevor das Excel offline geht.
4. Schriftliche Bestätigung der IT und rechtliche Prüfung der Lizenz (`LICENSE`).
5. Infoschreiben (`VV-Dossier/Infoschreiben_Durchhang.md`) ergänzen und verschicken.
6. GitHub: Einladung des weiteren Owners annehmen lassen; danach Zwei-Faktor-Pflicht in der Organisation.

**Später**
- Umzug ins SBB-Repository (Link ändert sich erneut; Ablauf wie `uebergabe/Umzug_GitHub.md`).
- hf_min / hf_max als eigenes Webtool (heute nur im Entwicklermodus).
- Weitere Punkte: `docs/UEBERGABE.md` Kap. 7.
