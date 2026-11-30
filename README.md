# Durchhang N-FL / R-FL / Einzelleiter

Web-App zur Berechnung von Durchhang und Zugkraft von Fahrleitungen und Einzelleitern
mit Temperatureinfluss und Zusatzlast.

**App öffnen:** https://fachentwicklung-fs.github.io/Durchhang/
(Microsoft Edge oder Google Chrome; über das Symbol in der Adresszeile installierbar, danach auch ohne Netz nutzbar)

Herausgeber: **Fachentwicklung FS**

---

## Was die App kann

- Kettenwerk mit fix abgefangenem Tragseil (N-FL), nachgespanntes Kettenwerk (R-FL) und Einzelleiter
- Zustandsgleichung mit Reglagetabellen, Berechnungsart ausgleichend (Mittelspannweite) oder starr,
  Abnutzung des Fahrdrahts, Zusatzlast (Eis/Schnee), ungleich hohe Aufhängepunkte
- Diagramm, massstäbliche Zeichnung, Abspannabschnitt mit mehreren Strängen
- Messpunkte und Abstandsnachweis zu Hindernissen über alle Lastfälle
- Bericht und Zeichnung als PDF, 3D-Modell als DXF oder IFC
- Deutsch, Französisch, Italienisch; Handbuch und «Erste Schritte» in der App

## App und Datenpaket

Die App enthält das Rechenverfahren und die physikalischen Leiterdaten, aber **keine Vorgaben eines
Bahnunternehmens**. Reglagetabellen, Kettenwerke und freigegebene Leiter kommen aus einem
**Datenpaket** (Excel oder JSON), das in der App unter «Mehr › Betreiberdaten» einmal geladen wird
und im Browser des Geräts gespeichert bleibt.

- Das Datenpaket ist **nicht Teil dieses Repositorys** und wird vom jeweiligen Betreiber bereitgestellt.
- Ohne Datenpaket steht nur der Einzelleiter Cu 95 als Beispiel zur Verfügung (kein Nachweis).
- Die App rechnet vollständig im Browser; Eingaben, Projekte und Datenpaket werden nicht an einen Server übertragen.

## Lizenz

© 2026 SBB AG, Fachentwicklung FS. **Alle Rechte vorbehalten** – massgebend ist die Datei [LICENSE](LICENSE).

- Der Quellcode ist öffentlich einsehbar, steht aber **unter keiner Open-Source-Lizenz**.
- Andere Bahn- und Infrastrukturunternehmen dürfen die App in der veröffentlichten, unveränderten
  Form unentgeltlich für eigene Projekte nutzen.
- Veränderte Fassungen zu veröffentlichen oder weiterzugeben ist ohne schriftliche Zustimmung nicht erlaubt.
- Die App wird ohne Gewähr bereitgestellt; die Ergebnisse sind vom Anwender auf Plausibilität zu prüfen.

## Entwicklung

Reines HTML/CSS/JavaScript ohne Build-Schritt; veröffentlicht über GitHub Pages aus dem Zweig `main`.

    npm install
    npm test                # Rechenkern, Export, Betreiberdaten
    npm run test:browser    # App im Browser (Playwright)

Hinweise für die Weiterentwicklung: `CLAUDE.md` und `docs/UEBERGABE.md`.

---

*FR — Calcul de la flèche et de la traction des lignes de contact et conducteurs simples. Code source
consultable publiquement, sans licence open source (voir LICENSE). · IT — Calcolo della freccia e del tiro
di linee di contatto e conduttori singoli. Codice sorgente consultabile pubblicamente, senza licenza open
source (vedi LICENSE).*
