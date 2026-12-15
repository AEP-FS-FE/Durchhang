# Prüfprotokoll erstellen (Validierung einer neuen Version)

Kurzanleitung für den lokalen Computer. Das Prüfprotokoll braucht die SBB-Testfälle im Ordner
`tests-sbb/`. Diese liegen nur lokal und nie auf GitHub. Deshalb läuft die Prüfung nicht in der Cloud.

**Wann?** Bei jeder neuen Haupt- oder Nebenversion (z. B. 7.6), also immer dann, wenn sich die Rechnung
geändert hat. Korrekturversionen (z. B. 7.6.1) sind von der Validierung 7.6 abgedeckt.

---

## 1. Stand von GitHub holen

Im Ubuntu-Terminal:

```bash
cd ~/projekte/Durchhang
bash uebergabe/abgleich.sh
```

- Beim ersten Mal auf einem Computer stattdessen `bash uebergabe/abgleich.sh --einrichten`
  (richtet zusätzlich die Prüfwerkzeuge ein, dauert einige Minuten).
- Am Schluss zeigt das Skript die Version, z. B. `APP_VERSION = 'v7.6.1'`. Sie muss zur Version passen,
  die validiert werden soll.
- Meldet das Skript «HALT: Es gibt lokale Änderungen …», nichts löschen, sondern Claude fragen.

## 2. SBB-Testfälle bereitlegen

- Ordner `tests-sbb/` muss im Projektordner liegen (`~/projekte/Durchhang/tests-sbb`).
- Neue Prüfungen, die Claude als ZIP-Datei liefert (z. B. `quersaiten-tests-sbb.zip`), entpacken und
  den darin enthaltenen Ordner `tests-sbb` über den bestehenden kopieren. Bestehende Dateien bleiben.
- Optional mit dem aktuellen Datenpaket prüfen: In der App unter «Betreiberdaten» *Als JSON speichern*
  und die Datei als `tests-sbb/sbb-daten.json` ablegen (die alte Datei vorher umbenennen, z. B.
  `sbb-daten-alt.json`).

## 3. Prüfprotokoll erstellen

```bash
npm run pruefprotokoll
```

Mit dem aktuellen Datenpaket aus Schritt 2:

```bash
SBB_DATEN=tests-sbb/sbb-daten.json npm run pruefprotokoll
```

- Die Prüfung dauert einige Minuten. Am Ende steht die Anzahl bestandener Prüfungen.
- Das Protokoll liegt danach im Ordner `VV-Dossier/` (neueste Datei). Dieser Ordner ist SBB-intern
  und kommt nie auf GitHub.
- **Ist eine Prüfung rot:** nichts an den Tests ändern. Die Ausgabe des Terminals kopieren und Claude
  fragen («Prüfprotokoll 7.6: diese Prüfung ist rot – was ist los?»).

## 4. Validierung im Datenpaket nachführen

Im Datenpaket (Excel) auf dem Blatt **«Validierung»**:

| Feld | Eintrag |
|---|---|
| Geprüfte App-Version | neue Version, z. B. `7.6` |
| Stand (JJJJ-MM-TT) | Datum des Prüfprotokolls |
| Ergebnis | z. B. «alle Prüfungen bestanden» |
| Prüfung (neue Zeile) | z. B. «Prüfprotokoll v7.6.1, Quersaiten» mit Datum |

Danach:

1. Paket in der App unter «Betreiberdaten» laden.
2. Kontrollieren: Der gelbe Hinweis «Die App ist neuer als die validierte Version» ist weg.
3. Mit *Als Excel speichern* und *Als JSON speichern* das Paket sichern und auf dem SharePoint ablegen,
   zusammen mit dem Prüfprotokoll.

## 5. Optional: V&V-Bericht

Den V&V-Bericht (Word/PDF) für die neue Version lässt man am einfachsten von Claude im lokalen Chat
erstellen: «Bitte V&V-Bericht für v7.6 mit dem neuen Prüfprotokoll nachführen.»
