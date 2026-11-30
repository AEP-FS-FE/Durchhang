# Umzug des Repositorys zu «fachentwicklung-fs»

Ziel: Code, Verlauf und App liegen unter **fachentwicklung-fs** statt unter dem persönlichen Konto.
Der Link der App wird danach **https://fachentwicklung-fs.github.io/Durchhang/**.

---

## Kurz erklärt

| Begriff | Bedeutung |
|---|---|
| **Konto (Account)** | Ein Benutzer mit eigenem Login. GitHub erlaubt pro Person grundsätzlich ein kostenloses persönliches Konto. |
| **Organisation** | Ein «Firmenkonto» ohne eigenes Login. Es wird von einem oder mehreren persönlichen Konten verwaltet (Besitzer). Ideal für eine Fachstelle: mehrere Verantwortliche, kein Personenname im Link. |
| **Repository (Repo)** | Der Ordner mit dem Code und seinem ganzen Verlauf. |
| **Übertragen (Transfer)** | Verschiebt ein Repo samt Verlauf, Pull Requests und Einstellungen zu einem anderen Konto. |
| **GitHub Pages** | Veröffentlicht die App aus dem Zweig `main` unter `<konto>.github.io/<repo>/`. |
| **README** | Die Startseite des Repos: was die App ist, wo sie läuft, welche Lizenz gilt. |
| **LICENSE** | Die Lizenzdatei. GitHub erkennt sie und zeigt sie oben rechts im Repo an («Other» = eigene Lizenz). |

---

## Schritt 1 – «fachentwicklung-fs» in eine Organisation umwandeln (empfohlen)

Sie haben ein zweites persönliches Konto angelegt. Besser ist eine Organisation: GitHub sieht ein
kostenloses Konto pro Person vor, und eine Organisation kann mehrere Besitzer haben (Fortbestand).
Die Umwandlung ist einmalig und behält den Namen.

1. Mit **fachentwicklung-fs** anmelden.
2. Oben rechts Profilbild › **Settings** › links **Organizations** › **Turn fachentwicklung-fs into an organization**.
3. Als Besitzer **ivanperic84** eintragen, Plan **Free** wählen, bestätigen.
4. Danach meldet man sich nur noch mit **ivanperic84** an; die Organisation erscheint dort unter «Your organizations».

> Wollen Sie lieber das zweite Konto behalten, geht Schritt 2 trotzdem. Dann muss das Konto die Übertragung
> annehmen, und Sie sollten ivanperic84 im neuen Repo als Mitarbeiter einladen.

## Schritt 2 – Leeres Repo löschen und das bestehende übertragen

Ein Repo mit gleichem Namen darf am Ziel nicht schon existieren. Die Übertragung behält den ganzen
Verlauf, alle Pull Requests (#1–#86) und die Einstellungen.

1. Das leere Repo **fachentwicklung-fs/durchhang** löschen: Repo › **Settings** › ganz unten
   **Delete this repository** (Namen zur Bestätigung eintippen).
2. Mit **ivanperic84** das Repo **ivanperic84/Durchhang** öffnen › **Settings** › **General** › ganz unten
   **Transfer ownership** › neuer Besitzer **fachentwicklung-fs** › bestätigen.
3. Der Name bleibt **Durchhang** (grosses D) — passt zur Kennung der App (`manifest.json`).

> Der alte Link `ivanperic84.github.io/Durchhang` funktioniert danach nicht mehr (GitHub leitet
> Pages-Links nicht weiter). Projekte und Datenpaket sind im Browser pro Adresse gespeichert:
> eigene Projekte vorher mit «Datei › Export» sichern und danach unter der neuen Adresse importieren.

## Schritt 3 – Einstellungen im neuen Repo

Im Repo **fachentwicklung-fs/Durchhang** › **Settings**:

1. **Pages:** Source «Deploy from a branch», Branch **main**, Ordner **/ (root)** › Save.
   Nach wenigen Minuten läuft die App unter https://fachentwicklung-fs.github.io/Durchhang/
2. **General › Features:** **Wikis**, **Issues**, **Discussions** und **Projects** ausschalten
   (öffentliche Fehlermeldungen könnten interne Angaben enthalten; Rückmeldungen per E-Mail).
3. **Branches › Add branch ruleset** (oder «branch protection rule») für **main**:
   «Require a pull request before merging», «Block force pushes».
4. **Actions › General:** «Allow all actions» belassen (die Tests laufen bei jedem Pull Request).
5. **Startseite des Repos › Zahnrad bei «About»:**
   - Description: «Durchhang N-FL / R-FL / Einzelleiter – Web-App (Fachentwicklung FS)»
   - Website: https://fachentwicklung-fs.github.io/Durchhang/
   - Die Lizenz zeigt GitHub automatisch an (Datei `LICENSE`).
6. **Organisation › People:** eine zweite verantwortliche Person als **Owner** einladen (Fortbestand).
7. **Profil der Organisation:** Anzeigename «Fachentwicklung FS», kein Personenname.

## Schritt 4 – Was Claude danach erledigt

Sagen Sie Claude: «Umzug erledigt». Dann:

- lokalen Arbeitsordner mit dem neuen Repo verbinden (`git remote`);
- neuen Link in `CLAUDE.md`, `docs/UEBERGABE.md`, `uebergabe/START.md`, README, Anleitung «Erste Schritte»
  und Infoschreiben eintragen; Kommentar in `manifest.json` anpassen;
- prüfen, dass die App unter dem neuen Link läuft und die Tests auf GitHub grün sind.

## Gut zu wissen

- **Ihr Name im Verlauf:** Die bisherigen Commits tragen weiterhin Ihren Namen als Autor; im Link, in der
  README und auf der Startseite steht er nicht. Ein Verlauf ganz ohne Namen ginge nur mit einem neuen,
  leeren Verlauf (Kopie ohne Geschichte) — dann gingen Pull Requests und Nachvollziehbarkeit verloren.
  Empfehlung: Verlauf behalten.
- **Später ins SBB-Repository:** derselbe Ablauf (Übertragung oder Kopie); der Link ändert sich dann erneut.
  Deshalb das Infoschreiben erst nach dem endgültigen Umzug verschicken oder den Link dort kurz halten.
