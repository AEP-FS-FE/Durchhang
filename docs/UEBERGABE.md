# Übergabe Durchhang — Stand v7.0.0 (28. November 2026)

> **v7.0 (28.11.2026):** Neues Design (drei Bereiche Eingabe | Ansicht | Übersicht, Statuszeile mit
> Versionsprotokoll), «Stützpunkt» statt «Mast», Lastfälle als Tabelle und in Temperaturfarben,
> Nachweis-Schild mit Reserve (in der Zeichnung ziehbar), H-Punkte mit Kote und ziehbar, Datei zweispaltig,
> 3D-Export mit Inhaltswahl. Die Probe-Kopie `vorschau/` ist entfernt. Offen: Vorschläge D–K (nur besprechen).


Ziel dieser Datei: Eine neue Claude-Sitzung (auch unter einem anderen Account) kann
ohne Rückfragen zur Vorgeschichte weiterarbeiten. Die Kurzregeln stehen in `CLAUDE.md`
(wird automatisch gelesen); hier stehen Hintergrund, Fachlogik, Entscheidungen und Offenes.

---

## 1. Erste Schritte für eine neue Sitzung

> **Lokal weiterarbeiten / anderer Account:** Startanleitung mit Start-Text und Abgleich-Skript
> in `uebergabe/START.md` bzw. `uebergabe/abgleich.sh` (lokaler Ordner des Nutzers:
> `~/projekte/Durchhang` in WSL Ubuntu). Der Ordner `uebergabe/` gehört nicht zur App
> und darf auf Wunsch des Nutzers wieder gelöscht werden.

1. Repo `AEP-FS-FE/Durchhang` (Organisation der Einheit AEP-FS-FE, bis 30.11.2026 `ivanperic84/Durchhang`) ist eingebunden? Lokal (WSL) läuft der Zugriff über `gh`
   (Konto ivanperic84, Owner der Organisation; `gh auth status`) — unabhängig vom Claude-Account. In der Cloud
   muss der Nutzer GitHub verbinden (claude.ai → Einstellungen → Connectors/GitHub).
2. `main` ist der aktuelle Stand (siehe Versionsverlauf unten). Arbeitszweig von `main` aus anlegen bzw.
   neu aufsetzen (`git fetch origin main && git checkout -B <zweig> origin/main`).
3. `npm ci` (lädt Playwright), dann `npm test` und die Browser-Tests laufen lassen
   (siehe Abschnitt 6). Alles muss grün sein, bevor etwas geändert wird.
4. Interne SBB-Unterlagen liegen nur lokal im Ordner `Grundlagen SBB/` (ausgeschlossen, für
   Claude nur lesbar). SBB-Betreiberdaten (`sbb-daten.json` / `.xlsx`) und SBB-Testfälle liegen
   nur lokal (`Grundlagen SBB/`, `tests-sbb/`) — nie ins Repository (siehe CLAUDE.md).

---

## 2. Der Nutzer und die Arbeitsweise

- Deutschsprachig (Schweiz), Fachmann Fahrleitung/Bahn, **keine Programmiererfahrung**.
- Präferenz (wörtlich): «klärende Fragen stellen bevor der Agent mit der Aufgabe anfängt.
  Habe keine Erfahrung im Programmieren.»
- Bewährter Ablauf jeder Runde:
  1. Bei Unklarheit 1–3 Auswahlfragen (empfohlene Option zuerst, «(Empfohlen)»).
  2. Umsetzen, Tests + Handbuch + Übersetzungen + Version.
  3. Bildschirmfoto der Änderung zeigen (aus dem Scratchpad, nicht aus dem Repo).
  4. Kurzer Bericht in einfachem Deutsch; fragen «Soll ich das auf main übernehmen?»
- «pushen / push / übernehmen / auf main übernehmen / auf main schreiben» ⇒ PR erstellen
  und **Squash-Merge auf main**. Danach Arbeitszweig für die nächste Runde von `main`
  neu aufsetzen (der Merge ist ein Squash, alte Zweig-Commits nicht weiterverwenden).
- Nach einem Merge erinnern: Auf dem Gerät 1–2× neu laden, dann erscheint die neue
  Version (Service Worker).
- Der Nutzer schickt oft Bildschirmfotos mit kurzen Notizen; mehrere Wünsche in einer
  Nachricht → alle abarbeiten und im Bericht einzeln bestätigen.
- Der Nutzer hat bei früheren Fragen Wert gelegt auf: professionelles Auftreten (kein
  Verweis auf das alte Excel-Tool), Lesbarkeit im Dunkelmodus, Tablet-Bedienung (Feld),
  korrekte FR/IT-Fachbegriffe (aus dem SBB-Excel-Glossar übernommen).

---

## 3. Was die App kann (Funktionsübersicht)

**Leitersysteme:** N-FL (Kettenwerk, Tragseilzugkraft ändert sich mit der Temperatur),
R-FL (Kettenwerk mit Nachspannung, konstante Zugkraft — Temperatur wirkt nicht),
Einzelleiter (EL, z. B. Speise-/Rückleiter).

**Einzelfeld (Hauptansicht)**
- Eingaben: Spannweite (einzeln oder Mittelspannweite Lm aus mehreren Feldern),
  Aufhängehöhen h₁/h₂ über SOK, Systemhöhe sh, Temperaturen T₁ (Montage/Messung),
  T₂ (Nachweis), T₃ (Vergleichskurve), Leiter/Kombination (Presets nach Reglage),
  Zugkraft H Ts (nach Reglage gesperrt, Spezialfall über «+»), Abnutzung, Eislast.
- Berechnungsart **Starr / Ausgleichend** (N-FL und EL).
- Messpunkte M1–M4 (x, gemessene Höhe), 3-Punkte-Messung; **H-Punkte H1–H4** je
  Messpunkt = Hindernis-Unterkante in m ü. M. (nur mit SOK m ü. M.), Punkte verbinden,
  Schloss je Messpunkt; Abstandsprüfung über alle **Lastfälle** (Band im Diagramm,
  Masslinie an massgebender Stelle). EL: Hindernis darf auch unterhalb liegen
  (automatisch erkannt, Abstand Leiter − Oberkante).
- **Mastangaben** (eingeklappt): SOK m ü. M. links/rechts, **Δ Mastfuss − SOK (optional,
  auch negativ)**, Name/Nr., KM (Format 000.000), Schalter **Koordinaten LV95** (E/N des
  Aufhängepunkts → Spannweite L).
- Ansichten (Reiter): **Diagramm**, **Zeichnung** (massstäblich, Überhöhung Start 5×),
  **Abschnitt**, **Foto** (seit v6.1 nur im Entwicklermodus; zuletzt, ausgegraut — nur Abschätzung, Info-Modal 1× pro Start).
- Mitlaufende Ergebnisleiste (Tablet hochkant), Feld-Schnellauswahl oben (mit Abschnitt).
- **hf_min / hf_max** (Fahrdrahthöhe, **seit v6.0 nur im Entwicklermodus** — noch nicht final): eigene Ansicht (Knopf in der Kopfleiste), Werte
  live aus der Durchhang-Berechnung (nur c wählbar), Höhenleiter + Kurven über Spannweite,
  Zusammensetzung (Formel- und Zahlenzeile), PDF. Im Diagramm/Zeichnung als Schalter:
  Band + Prüfzeile (Soll-Fahrdrahthöhe h − sh an den Stützpunkten prüfen, Ist bei T₂ nur
  Info), Rückfrage «Anschlusshöhe anpassen» (Systemhöhe wird nie automatisch angepasst).
  Beim Einzelleiter ausgegraut (kein Fahrdraht).
- Exporte (Menü «Teilen» in der Kopfleiste): Berechnungs-PDF, Zeichnungs-PDF (helles
  App-Design, Inter, Akzentblau), 3D-DXF, IFC4, Projekt-JSON.
- Projekte/Gruppen im Browser speichern (Datei-Dialog), Serienbericht, JSON-Import/Export.
- Handbuch (Dialog, DE/FR/IT) mit Kapitelleiste links und Suche.
- Hell/Dunkel/Auto, Design nach Vorlage https://ivanperic84.github.io/vierendeel/
  (Akzentblau #4a5cb8 hell / #7c8de0 dunkel). Kein Wasserzeichen mehr (seit v6.0 produktiv).
- Sprachen DE/FR/IT vollständig (Test prüft auf fehlende Schlüssel).

**Abschnitt (Reiter «Abschnitt»)**
- Masttabelle: Mast, E, N (Aufhängepunkt LV95), **Z = SOK m ü. M.**, Δ Mastfuss (opt.),
  h über SOK, KM (000.000), L bis nächster (sonst aus Koordinaten oder KM-Differenz).
- CSV-Import/Export/Vorlage: Kopf `Strang;Mast;E;N;Z_SOK;Delta_Mastfuss_SOK;h_ueber_SOK;KM;L_bis_naechster`
  (Spalte Strang optional; Kopfnamen werden tolerant erkannt, Dezimalkomma, Tausender-
  trenner). Alte Spalte `Z_Mastfuss` wird erkannt und umgerechnet (SOK = Z − Δ).
- **Mehrere Stränge** an denselben Masten (bis 5 üblich, max. 8): Übersicht mit Sichtbar,
  Farbe, Kennung, Rolle (Fahrleitung, Speiseleiter, Rückleiter, Erdseil/Schutzleiter,
  Andere), System, Masten von–bis, Länge, Hindernis-Nachweis; «Wählen», «+ Strang», ✕.
  Leitersystem je Strang gespeichert; T₂ und Lastfälle gemeinsam.
- Längsprofil: alle sichtbaren Stränge übereinander in eigener Farbe; aktiver Strang
  kräftig, übrige 45 % deckend; im Dunkelmodus Neon-Töne. Mit einem Strang: Leiter in
  Temperaturfarbe von T₂. 50+ Felder → seitlich scrollbar.
- Teilabschnitt Mast von–bis: nur Anzeige und Export (Rechnung immer ganzer Abschnitt).
- Export IFC (IfcGroup je Strang) / 3D-DXF (Layer je Strang, z. B. `SPL_LEITER`).
- «Beispiel laden»: 5 Masten, Stränge FL1 (Kettenwerk, h 7.60), RL (Rückleiter am Mast,
  h 6.80), SPL (Speiseleitung Mastspitze, h 10.50).

---

## 4. Fachlogik (verifiziert — nicht ohne Grund ändern)

**Betreiberdaten (seit v6.2)**: Reglagetabellen, Kettenwerk-Vorgaben und hf-Werte kommen aus
einer Datei (Excel oder JSON), die im Fenster «Betreiberdaten» geladen und in `localStorage`
(`dh_betreiberdaten`) gespeichert wird; beim Start setzt `_betreiberdatenStart()` sie in
`MATERIALS` / `KETTENWERK_PRESETS` / `hfParameterSetzen` ein. Ohne Datei: `BEISPIEL_DATEN`
(Hinweis «Beispielwerte – keine Vorgabe», auch im PDF). Format und Prüfung: `betreiberdaten.js`.

**N-FL wie SBB-Excel «Durchhang 2026.xlsm»** (Rechengang; Werte aus den Betreiberdaten)
- Bezugszustand F0 = Tragseil belastet bei **10 °C** (`NFL_BEZUGSTEMPERATUR`), auf 10 N
  gerundet (`runde10`); Zugkraft bei T: `nflZugkraftBei` rundet auf 5 N (mit Eis 10 N).
- Abnutzung Fahrdraht über `mflAbgenutzt` (qFdAbnutzung Cu107 9.1594111, Cu150 13.533177).
- Starr: Reglagetabelle «starr» der Betreiberdaten, Mittelspannweite gesperrt.
  EL starr: Referenzspannweite 25 m. Alle hergeleiteten EL-Reglagewerte (auch Leiter ohne
  eigene Tabelle: Vorgabe-Basiskraft bei −20 °C, `elVorgabeN()`) werden auf 100 N gerundet
  (`_rundeReglage`, seit v5.1.1).
- Reglagetabelle «normal»: Referenzspannweite 45 m gilt für die Reglage-**Zugkraft**, nicht
  für die Systemhöhe.
- R-FL: Abnutzung als negative Zusatzlast × H_Ts/(H_Ts+H_Fd); Fahrdraht-Verschiebung
  nach VEM 7.53a (`rflFahrdrahtVerschiebung`).
- Verifikation: **27 SBB-Beispielrechnungen** (Toleranz 7.5 mm), SBB-Referenzfälle und 288
  Rechenfälle mit SBB-Daten — nur lokal in `tests-sbb/` (`npm run test:sbb`). Auf GitHub laufen
  dieselben Prüfungen mit Beispielwerten (`tests/referenzfaelle.json`,
  `tests/browser/rechenfaelle_referenz.json`).

**Hänger-Kontrolle (seit v7.5.0, Fachentscheid Variante A wie das bisherige Excel-Tool)**: N-FL mit Kettenwerk,
H = max(H_bel, H_ub(ϑ)) mit H_ub(ϑ) = Tragseil allein vom Montagewert H_ub bei T₁ (`solveStateEq` mit q_Ts, EA, α;
mit Eis eisfreier Ausgangszustand). Grenzfall → `grenzfall: true`, Hinweis «Hänger entlastet»; Durchhang weiter
VEM 7.66 / 7.82. Stelle im Kern: `nflZugkraftKontrolle` (rechenkern.js), wirkt in `_zielzustand` (T₂, T₃, Lastfälle),
beim Ausgangszustand T₁ und in hf (`hfNflZugkraefte`). Variante B (Tragseil als Einzelleiter) später an der markierten
Stelle in `_zielzustand` (`NFL_GRENZFALL_VARIANTE`). Notbremse: H ≤ 1 N oder Seil > 2 × Spannweite → Meldung
`err.haenger.notbremse` statt Ergebnis. Diagramm «Zugkraft über Temperatur» (`nflZugkraftVerlauf`, Schalter in der
Übersicht, `dh_zugdiagramm`) und Tabelle im Berechnungs-PDF. Die Excel-Blätter hfmin/hfmax rechnen ohne
Kontrolle — der lokale SBB-hf-Vergleich prüft deshalb mit H_bel und separat, dass nur Grenzfälle abweichen.
Prüffall (Tests): StCu 92 + Cu 150 starr, H_ub 3'400 N bei 10 °C, H_Fd 10'000 N, c 25 m → 60/70/80 °C:
1'485/1'365/1'265 N, Δh 410/415/418 mm (`tests/haenger.test.js`).

**Lastfälle (Abstandsprüfung)**, je System einstellbar: Temperaturen Vorgabe −20 °C und
+80 °C; Eislast Z_L **nur bei −5 °C** (Vorgabe 15 N/m, überschreibbar); Fahrdraht neu/
abgenutzt (nicht bei EL). Mindestabstand a wird berücksichtigt. Schalter «Alle Lastfälle»
aus ⇒ nur aktueller Zustand T₂.

**hf_min / hf_max** (`fahrdrahthoehe.js`, Rechengang wie Excel; mit SBB-Daten 480 Vergleichsfälle identisch, lokal)
- hf_min = GfA + k + be + f + H + Zhf_min; Zhf_min = fg + thu + fud + fuv + fFDmaxZL + fFDmax40
  (fud stückweise aus c; fuv nur R-FL bis zur Geschwindigkeitsgrenze; fFDmaxZL nur R-FL mit festem
  Zug; fFDmax40 nur N-FL: c²/8 · (gk + ZL − gk·H_Tx/H_t0)/(H_Fd + H_Tx) · 1000, H_t0/H_Tx aus dem Rechenkern).
- hf_max = hf_max,absolut (LRP J/N) − Zhf_max (tho, fudo = Faktor·fud, −fuv, fh, −fFDmin); BÜ: Mindesthöhe + Z.
- **Alle Zahlenwerte** (GfA je EBV, k, be, fg, Toleranzen, Vordurchhang, R-FL-Zug, BÜ, hf_max absolut,
  fh, Faktor, Temperaturhinweis) kommen aus den Betreiberdaten (Gruppe `hf`, `HF_SCHLUESSEL`).
  SBB-Werte und Excel-Testfall: `tests-sbb/SBB-NOTIZEN.md` (lokal).
- Spannweiten c nur aus der Liste 60…26, 24, 20, 16, 12, 8; Temperaturen −20…80 in 5-K-Schritten;
  ZL 0/7/15 nur bei −5 °C.
- Zulässige Anschlusshöhe: hf_min + sh ≤ h ≤ hf_max + sh (nach innen auf cm gerundet).

**Höhen**: Z der Masten = SOK m ü. M. (seit v4.4.0; vorher Mastfuss). Mastfuss = SOK + Δ.
Der Rechenkern kennt nur Höhen über SOK; SOK-Differenz der Masten macht die App.
**Bewusster Entscheid des Nutzers (v4.5.2):** Die Rechnung verwendet als Höhendifferenz der
Aufhängepunkte nur h₂ − h₁, **ohne** den SOK-Unterschied zwischen den Masten. Für die
Darstellung in m ü. M. wird der SOK-Anstieg linear addiert (Diagramm, Profil, Karte).
Folge bei schräger SOK: H unverändert, Durchhang einige cm und Tiefpunkt-Lage leicht
anders als mit echter Höhendifferenz (Beispiel Feld 102–103: 0.863 statt 0.843 m,
Tiefpunkt ~3 m versetzt). Nicht ohne neue Rückfrage beim Nutzer ändern.
Angabe an Messpunkten (seit v5.3 wählbar, `mpBezug`, Vorgabe «höchster Punkt»):
Δh = Abstand von der Horizontalen durch den höchsten / linken / rechten Aufhängepunkt
(m ü. M.) bis zum Seil, oder Durchhang unter der Sehne — nur über `mpBezugHoehe()`;
auf Karte, Ergebnisleiste, Diagramm und PDF identisch.
**Angezeigte Seillage nur über `anzeigeKurve(zustand)`** (T1/T2/T3; N-FL mit Kombination = kombiniertes System) und Fahrdraht nur über `fdUeberSok()` — Karte, Diagramm, Zeichnung, PDF und Export müssen dieselben Werte zeigen.
T₃-Vergleich: bei N-FL mit Kombination immer die Lage des kombinierten Systems
(`calcState.c3_vem` = `c3_zeichnung` aus dem Rechenkern), genau wie T₂ (`c2_vem`).
Foto-Messung: Fusspunkte am Mastfuss ⇒ Höhe über SOK = gemessen + Δ, Höhenunterschied
mit SOK-Differenz (seit v4.4.0; vorher wurde die SOK-Differenz ignoriert).

---

## 5. Technik im Detail

- **Aufbau seit v5.0:** `index.html` (Gerüst), `app.css`, `i18n.js` (LANG), `app.js` (Programm, läuft als gewöhnliches Skript an der alten Stelle), `handbuch.html` (per fetch beim ersten Öffnen). Service Worker: HTML/JS/CSS «network first». Wichtige Bereiche in app.js (Suchbegriffe):
  `function getProjectState`,
  `_setProjectStateIntern`, `const Ansicht = (() =>` (Zeichnung/Ansichten als IIFE —
  neue Funktionen über das Rückgabeobjekt und `window.X = Ansicht.X` freigeben),
  `ABSPANNABSCHNITT`, `Mehrere Stränge an denselben Masten`, `function renderHf`,
  `function themaAnwenden`, `Datensicherheit` (Komplettsicherung `durchhang_sicherung`). Handbuch in handbuch.html in Blöcken `hb-de / hb-fr / hb-it`.
- Übersetzung: `t('schluessel')`; HTML-Attribute `data-i18n`, `data-i18n-html`,
  `data-i18n-ph`, `data-i18n-title`, `data-i18n-aria`.
- Projektzustand (`getProjectState`): Felder, sysMode, spans, `abschnitt` (mit
  `zBezug: 'sok'`, `straenge[]`, `aktiv`, `teil`), `messpunkte`, `lastfaelle`, `hf`,
  `drawingHf`, `diagrammHf`, `fotoState` u. a. Migrationen beim Laden:
  alte Hindernislisten → H-Punkte; Abschnitt ohne `zBezug` → SOK = Z − Δ; KM → 000.000;
  Projekte ohne Stränge → ein Strang.
- **Stränge**: `abschnitt.masten/offen/mp` gehören immer zum aktiven Strang;
  `abschnitt.straenge[k] = {kennung, rolle, farbe, sichtbar, masten, offen, mp, zustand}`;
  Wechsel = `setProjectState` mit dem gespeicherten `zustand`; nicht aktive Stränge
  werden im Hintergrund nachgerechnet (Cache nach `_strangSchluessel`).
  Farben: gespeichert immer die helle Standardfarbe (`STRANG_FARBEN`), Anzeige im
  Dunkelmodus über `_strangFarbeAnzeige` (`STRANG_FARBEN_DUNKEL`).
- Service Worker: Netzwerk zuerst für HTML/JS, Cache als Rückfall; `CACHE_VERSION`
  bei jeder Auslieferung erhöhen.
- Schriften lokal (`fonts/`, Inter, SIL OFL) — keine externen Server.
- IFC4: IfcCableSegment + IfcSweptDiskSolid, IfcMapConversion EPSG:2056 (LV95/LN02),
  Pset `CH_Durchhang`; mit IfcOpenShell validiert (0 Befunde). DXF R12, Layer-Farben
  in `DXF_LAYER` (export3d.js).

---

## 6. Prüfen

```bash
npm ci
npm test                                                     # 69 Node-Tests
CHROMIUM_PFAD=/opt/pw-browsers/chromium timeout 900 npm run test:browser   # 99 Browser-Tests
npm run test:sbb                                             # nur lokal: 42 Node + 12 Browser (SBB-Daten)
```
- In der Claude-Cloud-Umgebung ist Chromium unter `/opt/pw-browsers/chromium`
  vorinstalliert (nicht `playwright install` ausführen). CI (GitHub Actions) installiert
  selbst.
- Einzelne Browser-Tests: `node --test --test-name-pattern="Stränge" tests/browser/rundgang.test.js`.
- Sichtprüfung/Bildschirmfotos: lokalen Server starten (`python3 -m http.server 8765`
  im Repo, im Hintergrund) und ein Playwright-Skript **im Scratchpad** ausführen, Kontext
  mit `serviceWorkers: 'block'`, `colorScheme: 'dark'` für den Dunkelmodus. PNGs nur im
  Scratchpad speichern.
- Barrierefreiheit: axe-core (npm-Paket `axe-core`, im Scratchpad installieren) per
  `page.addScriptTag` laden und `axe.run()` in den Zuständen Hauptansicht, Diagramm + hf,
  Zeichnung, Abschnitt (mit Strängen), hf-Ansicht, Lastfälle, Datei, Reglage, Handbuch —
  je hell und dunkel (mit und ohne Entwicklermodus). Stand: 0 Verstösse.
- Anzeige-Nachführung (v5.1): Prüfskript im Scratchpad ändert je System × Ansicht
  (Diagramm, Zeichnung, Abschnitt) jede sichtbare Eingabe und vergleicht die Anzeige
  (Seitenleiste-Text, sichtbare Elemente, Feldwerte, Canvas/SVG-Hash, Ergebnisbereich
  `.canvas-card` + `.results-card`) mit dem Zustand nach `setProjectState(getProjectState())`.
  Dazu zufällige 5-Schritt-Abfolgen inkl. System-, Ansichts- und Sprachwechsel. Einzige
  gewollte Abweichung: «Mastangaben» klappt beim Laden auf, wenn belegt. Fest als
  Browser-Test «Anzeige folgt jeder Eingabe».
- Prüfskripte immer mit `__dirname` für Bilder schreiben bzw. aus dem Scratchpad starten —
  sonst landen PNGs im Repo-Ordner.
- Exporte gelegentlich mit Python prüfen (`ezdxf`, `ifcopenshell`).

---

## 7. Offene Punkte / Ideen

1. **NIS-Berechnung** (Magnetfeld 16.7 Hz, IFC-Export) — nur festgehalten in
   GitHub-Issue #20, **nicht umsetzen**, bis der Nutzer es ausdrücklich verlangt
   (Voraussetzungen und Klärungspunkte stehen im Issue).
2. **Systemhöhe vs. Spannweite** (Frage des Nutzers): Hängt die Systemhöhe mit der
   45-m-Referenz zusammen, könnte man bei kürzeren Spannweiten sh reduzieren? Das
   Siemens-Fahrleitungsbuch lag nicht vor. Grundsatz: sh ≥ Tragseil-Durchhang bei
   grösster Spannweite + Mindesthängerlänge. Der Nutzer wollte die Systemhöhe bewusst
   **nicht** anpassen lassen. Weiter, sobald er die Buchseiten hochlädt.
3. Angebot offen: nicht aktive Stränge im Dunkelmodus etwas kräftiger (heute 45 %).
4. Handy: Strang- und Masttabelle sind breiter als der Bildschirm (seitlich scrollbar) —
   bisher akzeptiert.
5. Hinweis an den Nutzer bereits gegeben: Foto-Messung berücksichtigt seit v4.4.0 die
   SOK-Differenz (kann andere Werte als früher ergeben).
7. **Betreiberdaten (v6.2)**: Handbuch Kap. 7 (Rechenbeispiel) seit v7.0.6 mit den neutralen Beispieldaten
   (H_Ts,ub 1 500 N, H_Fd 9 000 N, sh 2.00 m; Bezugszustand nach VEM wie im Rechenkern) — erledigt.
   Gotthard geklärt (3.3 kN laut Reglagetabelle, App korrekt).
   Komplettsicherung («Alles sichern») enthält die Betreiberdaten nicht (sie kommen vom SharePoint).
   Lokale SBB-Tests in `tests-sbb/` haben keine Versionsgeschichte — Vorschlag an den Nutzer:
   privates GitHub-Repository für SBB-Daten und -Tests.
8. **Excel-Tool und hf (Entscheid 30.11.2026):** Das Excel-Tool wird später offline geschaltet; hf_min / hf_max
   kommt später als eigenes Webtool (heute nur Entwicklermodus).
9. **Repository:** seit 30.11.2026 unter der Organisation AEP-FS-FE (`uebergabe/Umzug_GitHub.md`); später Umzug
   ins SBB-Repository — dann Link in CLAUDE.md, README, Übergabe, Anleitung (`tests-sbb/anleitung.py` LINK) und
   Infoschreiben nachführen. Aufgaben beim Nutzer: `uebergabe/START.md` Kap. 4.
6. Releases: Tags `v1.0-stable`, `v4.0`, `vor-verbesserungen-2026-09-26` existieren.
   Tags kann Claude über den Proxy nicht pushen und Zweige nicht löschen — der Nutzer
   macht das auf GitHub (Releases bzw. «Delete branch»).
10. **Einzelleiter, Feldneigung (offen, Entscheid des Nutzers 15.12.2026: später):** Punkt 3 aus dem Auftrag v7.5 —
   Wärmedehnung und elastische Dehnung wie im Excel-Tool auf die Feldneigung beziehen (heute waagrechte Spannweite;
   Abweichung bis 0.8 mm bei Δh/c = 0.05, bis 13.6 mm bei Δh/c = 0.20, V&V-Bericht Kap. 2.4). Vorher am Excel-Rechengang
   prüfen, welche Grössen korrigiert werden. Ändert die Rechnung → neue Nebenversion und Validierung.
11. **V&V-Bericht v7.6 (Entscheid 15.12.2026):** Ausgabe 1.2 lokal auf dem PC zusammen mit dem Prüfprotokoll;
   Berechnungsart «Quersaite» ist **nicht** Gegenstand dieser Freigabe (wie hf_min / hf_max), eigene SBB-Prüfung
   `tests-sbb/quersaiten.test.js` liegt vor. **Erstellt am 18.12.2026** (Entwurf, Freigabe beim Nutzer offen), siehe
   Abschnitt «V&V und Dokumente». Für eine spätere Freigabe der Quersaite: 5 Seilkräfte der Unterlage weichen ab
   (vermutlich Abschreibfehler, Liste im V&V-Bericht 3.3) — mit der Fachstelle klären.
12. **Schärfere Schrift v7.6.2:** Wirkung am Windows-PC des Nutzers noch nicht bestätigt (siehe Zeile v7.6.2).

---

## 8. Versionsverlauf (Kurzfassung, alles auf main)

| Version | PR | Inhalt |
|---|---|---|
| bis v3.4 | – | Rechenfehler behoben, PWA/offline, Rechenkern ausgelagert, N-FL wie Excel (10 °C, Rundung, Starr/Ausgleichend), 27 SBB-Beispiele als Tests, Hell/Dunkel im Vierendeel-Design, blaue Icons, Audit Barrierefreiheit |
| v3.5–v3.9.1 | #1 | Ergebnisleiste Tablet, Foto-Hinweis, FR/IT-Begriffe wie Excel, Koordinaten LV95, 3D-DXF, IFC4, R-FL-Fahrdraht VEM 7.53a, Browser-Tests in CI, Abschnitt + Abstandsprüfung, Eislast, Foto-Reiter zuletzt |
| v3.10–v3.11 | #2 | hf_min/hf_max-Ansicht, Δ zu Koordinaten, Hindernisse nur m ü. M., hf-Grafiken, Wasserzeichen BETA |
| v3.12–v3.13.6 | #3–#7 | H-Punkte H1–H4 + Schloss, Schalter statt Kästchen, Zeichnung Kettenwerk, hf-Band, 480 Excel-hf-Fälle, Icon Akzentblau, toter Code entfernt |
| v3.13.7–v3.14 | #8–#9 | Animationen (transform/opacity, reduzierte Bewegung), sanfter Systemwechsel, Kopfleiste kompakt mit «Teilen», hf im Diagramm |
| v3.15–v3.16.2 | #10–#12 | hf-Ansicht gekoppelt, Soll-Prüfung, H Ts gesperrt, weicher Ansichtswechsel, Anschlusshöhe aus hf, PDFs im App-Design, Hindernis unterhalb (EL), Lastfall-Band |
| v3.16.3–v3.16.5 | #13–#14 | Minuswerte bei Lastfällen, Zusatzlast nur −5 °C, EL-hf ausgegraut, App-Symbol dunkel (`-v2`) |
| v4.0.0 | #15 | Zeichnung im Dunkelmodus, Zeichnungstexte übersetzt |
| v4.1–v4.2.2 | #16–#18 | Handbuch mit Kapitelleiste und Suche, Excel-Bezug entfernt, Beispiel laden, BIM-Ablauf, Längsprofil Temperaturfarbe, 50+ Felder |
| v4.3.0 | #19 | Feld-Schnellauswahl, H/a im Zeichnungsband, Scroll-Korrekturen |
| v4.4.0 | #21 | Mehrere Stränge pro Abschnitt; Z = SOK statt Mastfuss, Δ optional, Foto mit Δ |
| v4.5.0 | #22 | KM 000.000, Δ negativ tippbar, Beispiel mit 3 Strängen, Transparenz |
| v4.5.1 | #23 | Auswahlkästchen im App-Design, Neon-Strangfarben im Dunkelmodus |
| v4.5.2 | #25 | Δh der Messpunkte auf der Karte = Diagramm (SOK-Anstieg berücksichtigt) |
| v4.5.3 | #26 | T₃ bei N-FL mit Kombination auf Karte, Tabelle und Zeichnung wie T₂ (kombiniertes System) |
| v4.6.0 | – | Eingabeprüfung (Fehler sperrt, Warnung rechnet: L > 80 m, h > 15 m, T ausserhalb −30…+90 °C), Messpunkte am Handy 2 × 2, Systemtext beim Start |
| v4.7.0 | #27 | Menü «Mehr ⋯» (Reglage, Handbuch, Darstellung, Zurücksetzen), Reglagewerte einklappbar, T₃-Karte unter den Höhen, dichtere Spalte am PC, H-Zeile erst mit SOK, Handy: Zeichnungslegende unten, Abschnitt-Erklärung einklappbar; gemeinsame Seillage `anzeigeKurve()` — PDF-Messpunkte und Fd am Tiefpunkt jetzt wie Bildschirm |
| v5.0.0 | #28 | Aufbau: index.html aufgeteilt in app.css, i18n.js, app.js, handbuch.html (Handbuch lädt beim Öffnen); Datensicherheit: «Alles sichern» (Komplettsicherung + Einlesen ohne Doppelte), dauerhafter Speicher (storage.persist), Erinnerung nach 14 Tagen, Speicherzustand im Datei-Dialog |
| v5.0.1 | #29 | Fensterstapel: zuletzt geöffnetes Fenster liegt oben (Rückfrage «Löschen?» war hinter dem Datei-Dialog); Esc schliesst das oberste Fenster; Ebenen in app.css dokumentiert |
| v5.1.0 | #29 | Einzelleiter: H von Hand überschreibbar (Rahmen + Hinweis mit Abweichung, «↺ Reglage», im Projekt gespeichert als `hVonHand`); Reglage-Infobox bei allen Systemen aufklappbar mit «i» rechts, direkt unter der Auswahl; Anzeige-Nachführung: `calcState` wird vor dem Zeichnen gesetzt (hf-Linien hingen einen Schritt nach), Laden EL über `applyElVariant` (Leiter ohne eigene Tabelle verloren die Reglage-Bindung), Abschnitt-Ansicht und Kombinations-Notiz beim Sprachwechsel neu, Label-Knopf «↺ Reglage» überlebt Systemwechsel |
| v5.1.1 | #29 | Reglagewerte einheitlich: hergeleitete Tabellen (Leiter ohne SBB-Tabelle, Starr, angepasste Werte, Reglage-Fenster, CSV) über `_rundeReglage` auf 100 N; Infobox nennt Bezugswerte bei +10 °C aus der wirksamen Tabelle (`_elReglageBoxAktualisieren`, bei jeder Rechnung); Texte für Leiter ohne SBB-Tabelle übersetzt; Sprachwechsel verwirft angepasste Reglage/Handwert nicht mehr. Eingefrorene Fälle unverändert (nur Leiter mit SBB-Tabelle). |
| v5.1.2 | #30 | Touchscreen: «i» der Reglage-Infobox wurde durch die Touch-Mindesthöhe (40 px) zum Oval gestreckt — jetzt rund mit unsichtbar vergrösserter Tippfläche; Test mit Touch-Nachbildung (`appOeffnen(…, { hasTouch: true })`) |
| v5.1.3 | #31 | Einzelleiter H «Freie Eingabe» ohne Reglagebezug/Prozent; Reglage-Infobox dann ausgegraut (`.inaktiv`) mit Zeile «Nicht aktiv – H freie Eingabe»; Knopf «↺» quadratisch rechts neben dem Feld (`.feld-mit-knopf`) statt im Label |
| v5.2.0 | #32 | Reglage-Fenster: angepasste EL-Reglagewerte (Bearbeiten, CSV-Import) gehören zum Projekt (`reglageAngepasst`, Anwendung über `_reglageAnpassungenAnwenden`, Originale in `_RGL_ORIGINAL`); markiert «angepasst», Knopf «↺ SBB-Werte»; nur echte Abweichungen werden festgehalten; Bearbeiten-Eingabe behält den Fokus; Knöpfe einheitlich (`.rgl-knopf`), Texte übersetzt. Vorher: Änderungen nur bis zum Neuladen, gespeicherte Projekte rechneten bei T₁-Änderung wieder mit SBB-Werten. Zudem: EL «Starr» nach Laden/Systemwechsel — `applyElVariant` leitet jetzt bei Starr/Overrides über `_applyReglageOvr` her (vorher normale Tabelle). |
| v5.3.0 | #32 | Messpunkt-Bezug wählbar (`mpBezug`: hoch [Vorgabe] / links / rechts / sehne) — eine Stelle `mpBezugHoehe()` für Diagramm (Referenzlinie + Masslinie), Karten, Ergebnisleiste und PDF (vorher PDF = Sehne, Bildschirm = links); im Projekt gespeichert, ältere Projekte → hoch. Auswahl `#mp-bezug` neben «Reset» der Messpunkte |
| v6.0.0 | #32 | **Produktiv**: Wasserzeichen «BETA – nicht verifiziert» entfernt (Bildschirm, PDFs, Handbuch). hf_min / hf_max nur im **Entwicklermodus** (3× aufs App-Symbol, `localStorage dh_dev`, Schild «DEV», Animation beim Antippen): UI mit `.nur-dev`, `hfGrenzenM()` → `null`, Schalter Diagramm/Zeichnung wirken nur mit `entwicklerModus`; Handbuch-Kapitel 6.14 nur im Entwicklermodus. Gespeicherte hf-Eingaben bleiben erhalten. |
| v6.0.1 | #32 | Stränge: Auswahlkästchen (18 px, Touch mit unsichtbar grösserer Tippfläche) und Farbfeld kompakt; Farbfeld von der Touch-Mindesthöhe ausgenommen |
| v6.0.2 | #33 | Entwicklermodus: App-Symbol wird zur Wäscheleine (T-Shirt, Socke, Hose am Seil; Hänger/Fahrdraht ausgeblendet), Wäsche schaukelt beim Einschalten und Antippen (`.waesche`, `.kette-teil`) |
| v6.0.3 | #33 | Diagramm ohne Messpunkt: Masslinie am Tiefpunkt (T₁/T₂) und Referenzlinie folgen ebenfalls `mpBezug` (Δh bzw. f); Ergebnis «Durchhang f» der Rechnung unverändert |
| v6.1.0 | – | Foto-Messung nur noch im **Entwicklermodus** (Reiter `.nur-dev`, `setCanvasView('foto')` fällt ohne Entwicklermodus auf das Diagramm zurück, Ausschalten verlässt die Foto-Ansicht; Handbuch-Stellen `nur-dev`). Gespeicherte Foto-Daten und H aus Foto bleiben im Projekt erhalten. |
| v6.2.0 | – | **Betreiberdaten**: SBB-Reglagetabellen, Kettenwerk-Vorgaben, hf-Parameter und Dokumentnummern aus dem Code entfernt; Laden als Excel/JSON (Fenster «Betreiberdaten» im Menü «Mehr», `betreiberdaten.js`, `xlsx.js`), gespeichert im Gerät, Datenstand in Reglage-Fenster und PDFs. Ohne Datei neutrale Beispielwerte mit Hinweis. Reglage-Fenster aus den Daten erzeugt (vorher feste HTML-Tabelle). Projekte mit fehlendem Kettenwerk: Werte aus dem Projekt, Zugkraft frei. Handbuch Kap. 5.2 neu, SBB-Verweise neutral. SBB-Tests nach `tests-sbb/` (lokal), neutrale Tests und Referenzen für GitHub. |
| v6.3.0 | – | **Zeichnung überarbeitet** (Audit): Zeichnungs-PDF «Kettenwerk» nicht mehr abgeschnitten (Zeichnung über dem Datenstreifen, `plotY1`), Massstab H/V überlappen nicht; Beschriftungen am Bildschirm in fester Pixelgrösse (`fs()` aus `_pxJeEinheit`), `_zeichnungEntflechten()` verschiebt bewegliche Texte (`zl-schieb`); Legende und Massstab unter der Zeichnung; Lotlinien enden an SOK/Ausschnitt; Mindestabstand als Band; T₃ = T₂ nur einmal (`t3gleichT2`); Mastname/KM über den Masten; Hänger schematisch; Tabellenzeilen «T₂ über SOK»; Einpassen ohne 25-%-Stufen, zweistufig; Handy: höheres Fenster, Tabellenwerte nicht hinter der Bezeichnung. H-Punkte in der Zeichnung wie im Diagramm (Band «Bereich Lastfälle» `polygon.lastfall-band`, Punkt am Leiter des massgebenden Lastfalls, Lastfall als zweite Zeile der Beschriftung; Entflechtung prüft auch den Rand). Durchhang-Vermassung der Zeichnung nach `mpBezug` wie im Diagramm (Bezugslinie, Pfeile, Zeile «Δh/f T₂» in der Tabelle, Auswahl `#draw-mp-bezug` gekoppelt); gemeinsame Funktion `tiefpunktMass()` für Diagramm und Zeichnung: Δh am angezeigten Tiefpunkt (bei steigender SOK nicht `x_low`), keine Masslinie, wenn der Tiefpunkt an einem Mast liegt. Start-Hinweis einmal je Gerät ohne Betreiberdaten: Datenpaket auf dem SharePoint (Anlagedokumentation), `dh_bd_hinweis`; Tests mit `appOeffnen(…, { bdHinweis: true })`. Reglagetabelle 0161.1013.0001 mit der SBB-Datei verglichen: keine Abweichung (Gotthard 3.3 kN). |
| v6.4.0 | – | **Gesamtprüfung** (alle Ansichten/Fenster auf PC, Tablet, Handy, hell/dunkel, DE/FR/IT; PDFs, Exporte, Quervergleich der Werte, Robustheit). Behoben: Serienbericht-Knopf (Funktion war nicht global → Skriptfehler), Serienbericht stellt die ungespeicherte Eingabe wieder her; Abstandsnachweis H-Punkte im Berechnungs-PDF (`_pdfAbstandsnachweis`); Abschnitt am Handy verbreiterte die Seite (`.nur-vorlesen` in `.abs-scroll` ohne `position: relative`); harte Eingabegrenzen `VAL_GRENZE` (L ≤ 1000 m usw.); Rechengang, Serienbericht und PDF-Titel übersetzt; Achsenzahlen unter Mastbeschriftung im Diagramm weg; Kontraste (Infobox ohne opacity, `--warn-text`, `.btn-primary` mit `--on-acc`); Tippflächen ≥ 40 px; Lastfälle-Fenster am Handy; aria-labelledby für zl-eis, cm-wear, cm-sh, el-material-select; alle Fenster `role="dialog"`. SBB-Datei: Reglage-Notizen FR/IT ergänzt (lokal). Tests `tests/browser/gesamtpruefung.test.js`. Offen (optional): Zwischenspeicherung der Eingabe beim Neuladen, Erfolgsmeldung beim Import. |
| v6.4.1 | – | Zeichnung: Masslinie Δh bzw. f an jedem Messpunkt wie im Diagramm (`mp-mass`, Werte = Tabelle), Tiefpunkt mit Messpunkten nur dezent; Betreiberdaten: Fenster schliesst nach erfolgreichem Laden, Meldung mit Datenstand und Inhalt (8 s). |
| v6.4.2 | – | Entwicklermodus: Wasserzeichen «ENTWICKLERMODUS» im Diagramm (nur Bildschirm, `!_diagrammDruck`); Stränge: Spalte «System · Leiter» sofort aus den Einstellungen links (`_strangSystemText`), Hinweis zur Seitenleiste. |
| v6.5.0 | – | **Zugänglichkeit für Projektleiter** (Vorschläge A–C): A «Gerechnet mit» über den Ergebnissen, im Berechnungs- und Zeichnungs-PDF (`annahmenListe()`, Abweichungen orange, Beispielwerte rot); B Vorgabewerte «ungeprüft» gestrichelt bis geändert/angetippt (`_ungeprueft`, `UNGEPRUEFT_FELDER`), Projekte gelten als geprüft; C Rückfrage vor dem PDF über die Menüknöpfe (`pdfMitPruefung`), Vermerk «Beispielwerte – kein Nachweis» auf jeder PDF-Seite (`_pdfVermerk` in `_druckfenster`). Programmatische PDF-Funktionen bleiben ohne Rückfrage (Tests). Weitere Vorschläge (D–K, u. a. Erklärungen, Stufe «Einfach», Assistent, Praxistest) mit dem Nutzer offen. |
| v6.5.1 | – | **Mindestabstand Pflicht**: ohne `minClearance > 0` kein Urteil (`ok = null`, `ohneMindest`), Anzeige ⚠ «Mindestabstand a fehlt – kein Nachweis» in Diagramm, Zeichnung, Abschnitt, PDF und «Gerechnet mit» (rot); Feld `#hind-min` markiert; Rückfrage vor dem PDF mit «Mindestabstand eingeben». Vorher galt «a ≥ 0» als erfüllt (grünes ✓ ohne Mindestabstand). Offen: Mindestabstände als Auswahl aus den Betreiberdaten (Rückfrage an Nutzer, Herkunft der Werte). |
| v6.5.2–v6.7.1 | #68 | Vorgabewerte, Handbuch-Knopf mit Abbildungen, Systemdesign und Schriftstufen, Zoom-Tasten |
| v7.0.0 | – | Neues Design aus der Vorschau (#42–#67) übernommen, Vorschau entfernt |
| v7.0.1–v7.0.9 | #70–#78 | Feinschliff Oberfläche, Handbuch-Abbildungen mit Nummern, Optionen, Kap. 7 neutral |
| v7.1.0 | – | Validierung: Blatt «Validierung» im Datenpaket (Verweis aufs V&V-Dossier), Anzeige in App/PDF, Prüfprotokoll `npm run pruefprotokoll` |
| v7.1.1 | #80 | Lastfälle (N-FL): H zeigt die Zugkraft im Tragseil |
| v7.1.2 | #81 | H-Punkte: Masslinie bis zum Leiter, Nachweis-Schild verschiebbar; Test «Anzeige folgt jeder Eingabe» |
| v7.2.0 | #82 | Erste Schritte (Fenster, druckbar), Rechtsklick-Menü am Messpunkt, wirksame Überhöhung in der Zeichnung |
| v7.3.0 + v7.4.0 | #83 | Schema der Oberfläche mit Nummern; ohne Datenpaket nur Cu 95 (Kettenwerke/Leiter nur aus dem Paket, Tests mit `tests/testdaten.js`); T₃ im Abstandsnachweis; H-Punkte senkrecht; M1–M4 unter der Achse |
| v7.4.1 | #84 | Lizenz (`LICENSE`, SBB AG, alle Rechte vorbehalten); Validierung im Fenster «Betreiberdaten» bricht um. Validiert: Prüfprotokoll 238/238, V&V-Bericht v7.4.1 |
| v7.4.2 | #85 | H-Punkt ohne SOK (Sprung zur SOK, Setzen nach der Eingabe); Lizenz «Herausgabe und Verantwortung»; Validierung gilt je Haupt-/Nebenversion (7.4.x) |
| v7.5.0 | #89 | Hänger-Kontrolle N-FL (Variante A), Hinweis «Hänger entlastet», Diagramm «Zugkraft über Temperatur», PDF-Tabelle −20 … +80 °C, Notbremse mit Meldung. Neue Nebenversion → neue Validierung |
| v7.5.1 | #90 | Schalter «Zugkraft über Temperatur»: Oberfläche verschiebt sich beim Umschalten nicht mehr (`.schalter-zeile` mit `position: relative`, Fokus ohne Scrollen). Feine Linie für die andere Abnutzung (`_zugkraftAndere`), Lastfälle mit Eis beschriftet (`_zugkraftMarken`). Rechnung unverändert, Validierung 7.5.x gilt weiter |
| v7.5.2 | #92 | Diagramm: Ziehen-Infotext ohne HTML (h₁/h₂), gezogener Stützpunkt gilt als geprüft; Höhenschild anklickbar mit direkter Eingabe (`view.hoeheFeld`, `hoeheFeldBearbeiten`, mit SOK in m ü. M.); unter M1–M4 «x = … m» (`padB` 70); T₁ nicht mehr in `UNGEPRUEFT_FELDER` (meist +10 °C, Entscheid des Nutzers). Zeichnung: Masslinie am Messpunkt mit Wert (`text.mp-mass-text`, Entscheid des Nutzers, v7-Regel «ohne Text» aufgehoben); `_zeichnungEntflechten` meidet die Leiterkurven (`path.zl-leiter`); «SOK ↓» und h₁/h₂ zuerst aussen (`data-x2`), Höhen mit `data-nah` nur nahe Suche + heller Rand. Rechnung unverändert. |
| v7.6.0 | #92 | **Neue Nebenversion (neue Berechnungsart → neue Validierung nötig).** Berechnungsart «Quersaite» beim Einzelleiter (`elBerechnungsart = 'quersaite'`, Knopf `#seg-ba-qs`, nur mit Option `dh_quersaite` = «an» und Datenpaket-Teil `quersaiten`, Entscheid des Nutzers: «nicht so präsent»). Rechnung wie Starr: `_reglageBase` liefert H(−20 °C) aus `quersaiten.seiltypen`, L_ref = Spannweite (`_qsMitSpannweite` bei jeder Rechnung), H bei T₁ genau (nicht auf 100 N gerundet). Übersicht/PDF: `quersaiteAbschnitt`/`_pdfQuersaite` (Durchhang Kettenlinie, Seilkraft mit Schnee aus Zustandsgleichung mit Zusatzlast ab H(T₁); Mindest-Leiterabstand linear interpoliert, Zuschläge Bündel). Abschnitt: wie Starr (gleiches H je Feld). Datenpaket: Blätter «Quersaiten», «Quersaiten-Abstand» (`bdPruefen`, `bdZuBlaettern`). SBB-Werte nur im lokalen Paket. Reglage-Box bei H von Hand durchgestrichen + «Gilt nicht – H von Hand: … N». Tests `tests/browser/quersaite.test.js`. |
| v7.6.1 | #93 | Betreiberdaten: Teil-Datei nur mit Quersaiten (Excel ohne Blatt «Info» mit «Quersaiten»/«Quersaiten-Abstand», oder JSON mit `quersaiten` ohne `format`) wird nach Rückfrage zum aktiven Paket hinzugefügt (`bdTeilAusBlaettern`, `bdIstTeil`, `_bdTeilErgaenzen`); ohne geladenes Paket Hinweis. Rechnung unverändert (Validierung 7.6 gilt). SBB-Quersaitenprüfung nur lokal: `tests-sbb/quersaiten.test.js` (6 Spannweiten × 3 Seiltypen, 5 bekannte Abweichungen der Unterlage). |
| v7.6.2 | #95 | Diagramm schärfer: Zeichenfläche undurchsichtig (`_diagrammCtx` = `getContext('2d', { alpha: false })`, Hintergrund in `drawCanvas` selbst gefüllt: Bildschirm Kartenfarbe, PDF weiss), damit der Browser die Schrift wie im übrigen Bildschirm glättet (Windows ClearType). In der Cloud nicht sichtbar prüfbar (kein ClearType); Wirkung beim Nutzer kontrollieren, sonst zurücknehmen. Zudem gerade Linien scharf: `_lw`/`_px` in `drawCanvas` legen waagrechte/senkrechte Striche (Raster, Stützpunkte, Durchhang-Masslinie, Referenzlinie, Messpunkt-Linien, Strich zum Stützpunkt-Schild) auf ganze Bildpunkte und runden die Strichbreite (gemessen: bei 100 % vorher 2 blasse Bildpunkte, jetzt 1 voller; PDF unverändert). Kurven bleiben geglättet. Rechnung unverändert. |
| v7.6.3 | – | **Einheitliche Formelzeichen** (Entscheid des Nutzers 18.12.2026, «für das Nachvollziehen»): wie V&V-Bericht 1.2 — Spannweite **c** statt L (Mittelspannweite cₘ / `c<sub>m</sub>`, Bezugsspannweite c<sub>ref</sub>), Temperatur **T** statt ϑ (Diagramm «Zugkraft über Temperatur»: Achse «T [°C]», T<sub>G</sub>), Zug des belasteten Tragseils bei 10 °C **H₀** statt F₀ (PDF-Rechengang, Handbuch). Nur Anzeige (Oberfläche, PDF, Zeichnung, DXF-Text, Handbuch DE/FR/IT); interne Namen (`L`, `Lm`, `F0`), Projekte, CSV und Export-Eigenschaften unverändert. Tests `annahmen`/`rundgang` auf «c = …» angepasst. Bericht: Hängerkraft q<sub>H</sub> (statt h), Seilkraft S (statt T), Tab. D.7 mit Spalte «Excel-Tool». Rechnung unverändert. |

Issue #20: NIS (später).

## V&V und Dokumente (Stand v7.6.2, nur lokal in `VV-Dossier/`)
- Stand 18.12.2026: Prüfprotokoll v7.6.2 270/270 (mit dem Datenpaket inkl. Teil «Quersaiten»), V&V-Bericht v7.6 Ausgabe 1.2 und
  Anleitung «Erste Schritte» Version 1.2 als Entwurf; Datenpaket mit Blatt «Validierung» v7.6.2 und Teil «quersaiten»
  (Entscheid des Nutzers: Quersaiten ins Paket, obwohl nicht Gegenstand der Freigabe). Ältere Fassungen in `VV-Dossier/Archiv/`.
  Eigene Unterlagen des Nutzers liegen in `Unterlagen lokal/` (nur lokal, nicht im Repository).
- Prüfprotokoll je Version (Anleitung für den Nutzer: `uebergabe/PRUEFPROTOKOLL.md`): `npm run pruefprotokoll` (für die Bilder/SBB-Tests mit dem aktuellen Paket: `SBB_DATEN=tests-sbb/sbb-daten.json`).
  Quersaiten-Prüfdaten gehören nach `tests-sbb/quersaiten/`. Datenpaket nachführen: `tests-sbb/vv-werkzeuge/validierung_nachfuehren_v7.6.js`.
- V&V-Bericht (Word, SBB-Vorlage `vergleichsberechnungen/Vorlage SBB Bericht.docx`): `python3 tests-sbb/vv_bericht.py <bilder>`;
  Anleitung «Erste Schritte»: `python3 tests-sbb/anleitung.py <bilder>` (aktuell Version 1.2 für v7.6.2, Entwurf; Version,
  Status und Datum des Dokuments stehen im Skript als `DOK_VERSION`, `DOK_STATUS`, `DOK_GUELTIG`). Bilder und Werte erzeugen die Skripte in
  `tests-sbb/vv-werkzeuge/` (Ablauf in `LIESMICH.md` dort).
- Ab v7.5.0: V&V-Bericht mit dem Skill «fachbericht-stil» (`~/.claude/skills/fachbericht-stil/`, SBB-Layout, Akzent Indigo,
  Word + PDF): Quelle in `VV-Dossier/bericht_v7.6_quelle/` (`python3 text.py farbig`, danach `python3 sbb_vorlage.py`: setzt den Inhalt wie die Anleitung in die echte SBB-Vorlage `vergleichsberechnungen/Vorlage SBB Bericht.docx` und schreibt Word + PDF (LibreOffice) nach `VV-Dossier/`; v7.5.0 im Archiv; dort ist `bericht.py` korrigiert: keine leere Seite nach vollem Inhaltsverzeichnis), Prüfung mit `pruefen.py` des Skills
  und unabhängiger Durchsicht (Prüfnotiz liegt dabei). Skizzen (Abb. 1–5, 38, 40, 42) mit `python3 abb.py farbig`; Abb. 6, 39, 41 mit `python3 abb_d.py farbig` (Werte aus Zahlenbeispiel D.5), 7–37 Bildschirmfotos.
- Kontrolle der Word-Dateien: LibreOffice (`soffice --headless --convert-to pdf`), Seiten mit `pdftoppm` ansehen.
- Validierung gilt je Haupt-/Nebenversion (z. B. 7.6.x); Datenpaket (Blatt «Validierung») nach Änderung nach `Grundlagen SBB/` kopieren (root, `sudo cp`).
