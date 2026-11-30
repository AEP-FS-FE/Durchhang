# Umzug des Repositorys zur Organisation «AEP-FS-FE»

Erledigt am 30.11.2026. Code, Verlauf und App liegen unter der Organisation **AEP-FS-FE**
(Kürzel der Einheit) statt unter dem persönlichen Konto.

| | Vorher | Neu |
|---|---|---|
| Repository | github.com/ivanperic84/Durchhang | **https://github.com/AEP-FS-FE/Durchhang** |
| App | ivanperic84.github.io/Durchhang | **https://aep-fs-fe.github.io/Durchhang/** |

GitHub leitet das alte Repository automatisch weiter, den alten App-Link aber **nicht**.

---

## Kurz erklärt

| Begriff | Bedeutung |
|---|---|
| **Organisation** | «Firmenkonto» ohne eigenes Login. Verwaltet wird sie von persönlichen Konten mit der Rolle **Owner**. Kein Personenname im Link. |
| **Owner** | Hat volle Kontrolle: Mitglieder, Rechte, Einstellungen. Mindestens zwei Owner sichern den Fortbestand. |
| **Plan «Free»** | Kostenlos. Für ein öffentliches Repository reicht er vollständig (Pages, Tests, Schutz von `main`). |
| **«My personal account»** | Gewählt beim Anlegen: normale Nutzungsbedingungen von GitHub. Die Firmen-Bedingungen im Namen der SBB AG lassen sich später in den Einstellungen annehmen (braucht eine Vollmacht). |
| **Übertragen (Transfer)** | Verschiebt ein Repo samt Verlauf, Pull Requests und Einstellungen. |
| **GitHub Pages** | Veröffentlicht die App aus dem Zweig `main`. |
| **LICENSE** | Lizenzdatei; GitHub zeigt sie im Repo an («Other» = eigene Lizenz, alle Rechte vorbehalten). |

Der Name «fachentwicklung-fs» war durch das gleichnamige Funktionskonto belegt (Namen gibt es bei GitHub
nur einmal). Das Konto wird für das Repository nicht mehr gebraucht.

## Was eingestellt ist

Im Repo **AEP-FS-FE/Durchhang** › **Settings**:

1. **Pages:** «Deploy from a branch», Zweig **main**, Ordner **/ (root)** (vom alten Repo übernommen).
2. **General › Features:** Wikis, Issues, Discussions und Projects **aus** (öffentliche Fehlermeldungen
   könnten interne Angaben enthalten; Rückmeldungen per E-Mail).
3. **Rules › Rulesets › «main schützen»:** Änderungen an `main` nur über einen Pull Request, kein
   Überschreiben des Verlaufs (force push), `main` kann nicht gelöscht werden.
4. **About:** Beschreibung «Durchhang N-FL / R-FL / Einzelleiter – Web-App (Fachentwicklung FS)»,
   Website https://aep-fs-fe.github.io/Durchhang/.
5. **Actions:** unverändert; die Tests laufen bei jedem Pull Request.

## Noch selbst zu erledigen

- **Organisation › People:** Owner sind `ivanperic84` und das Funktionskonto `fachentwicklung-fs`;
  ein weiterer Owner ist eingeladen (30.11.2026, Annahme offen).
- **Organisation › Settings › Authentication security:** «Require two-factor authentication» einschalten,
  sobald alle Mitglieder die Zwei-Faktor-Anmeldung eingerichtet haben.
- **Profil der Organisation:** Anzeigename **AEP-FS-FE** (erledigt; sprachunabhängig), Kontakt `fs-statik@sbb.ch`.
- Eigene Projekte, die unter dem alten Link im Browser gespeichert sind, mit «Datei › Export» sichern und
  unter dem neuen Link importieren; dort das Datenpaket einmal neu laden (Speicher gilt pro Adresse).

## Gut zu wissen

- **Ihr Name im Verlauf:** Die bisherigen Commits tragen weiterhin Ihren Namen als Autor; im Link, in der
  README und auf der Startseite steht er nicht.
- **Später ins SBB-Repository:** derselbe Ablauf (Übertragung oder Kopie); der Link ändert sich dann erneut.
