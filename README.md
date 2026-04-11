# QR Pro | Design Your Connection

QR Pro ist eine leistungsstarke, datenschutzfreundliche Webanwendung zur Erstellung professioneller QR-Codes. Passen Sie das Design an Ihre Marke an, fügen Sie Logos hinzu und exportieren Sie in hoher Qualität – alles direkt in Ihrem Browser.

![QR Pro – Editor mit Live-Vorschau (Desktop, 1440×900)](docs/screenshots/desktop-main.png)

## ✨ Hauptmerkmale

- **Vielseitige Inhalte**: QR-Codes für **Web-Links** (http/https, optional `mailto:`, `tel:`), **Freitext**, **WLAN** (WIFI-QR-String) und **digitale Visitenkarten** (vCard).
- **Individuelles Design**:
  - Muster (Punkte, Quadrate, abgerundet u. a.).
  - Separate Stile für Ecken-Rahmen und Ecken-Punkte.
  - Einfarbig oder **Farbverlauf (Gradient)**.
- **Branding**: Logo oder Foto in der Mitte, Größe und Abstand per Regler, optional ausgeblendete Punkte unter dem Motiv.
- **Validierung**: Eingaben werden clientseitig geprüft; der Download ist erst freigeschaltet, wenn der gewählte Inhaltstyp gültig ist.
- **Echtzeit-Vorschau**: Änderungen werden sofort im QR-Code sichtbar (Desktop: feste Seitenleiste; mobil: kompakte Leiste unten).
- **Profi-Export**: Download als **PNG, JPEG oder SVG**, Auflösung bis **3000 px** (einstellbar im Bereich Export).

## 📱 Mobil

![QR Pro – kompakte Vorschau und Download-Leiste (mobil)](docs/screenshots/mobile.png)

## 🔒 Datenschutz & DSGVO

- **Client-seitige Generierung**: QR-Codes entstehen im Browser. URLs, Texte und Bilder werden von dieser Anwendung nicht an einen eigenen Backend-Server gesendet.
- **Keine Speicherung** Ihrer QR-Inhalte durch die App-Logik.
- **Hinweis zur Oberfläche**: Der Cookie-Hinweis und die Datenschutzerklärung in der App sind auf **keine Analyse-Cookies durch QR Pro** ausgerichtet. Wenn Sie beim eigenen Hosting Tools wie Analytics einbinden, passen Sie Texte und Einwilligung entsprechend an. Im **Impressum**-Dialog finden Sie Platzhalter für Pflichtangaben.
- **Sicherheit & DDoS**: Überblick und Hosting-Hinweise in [`docs/SECURITY.md`](docs/SECURITY.md) (CSP nur im Production-Build, `public/_headers` für CDNs wie Cloudflare/Netlify).

## Lizenz & kommerzielle Nutzung

- **Eigenes Projekt**: [MIT-Lizenz](LICENSE) — Urheberrecht im `LICENSE`-File bei Bedarf auf Ihre juristische Person anpassen.
- **Drittanbieter**: Urheber- und Lizenzhinweise in [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md); vollständige Produktions-Liste in [`docs/licenses-production.csv`](docs/licenses-production.csv) (Aktualisierung: `npm run licenses:report`).
- Bibliotheken werden typischerweise **ohne Gewähr** bereitgestellt; **Haftung** für Fehler oder Schäden liegt bei Ihnen als Betreiber, soweit gesetzlich zulässig — siehe auch die Einleitung in `THIRD-PARTY-NOTICES.md`.

## 🛠 Technologie-Stack

| Bereich | Technologie |
|--------|-------------|
| Framework | [React](https://react.dev/) 19 |
| Build | [Vite](https://vite.dev/) 6 |
| Styling | [Tailwind CSS](https://tailwindcss.com/) 4 |
| Komponenten | [shadcn/ui](https://ui.shadcn.com/) (auf [Base UI](https://base-ui.com/)) |
| Animationen | [Motion](https://motion.dev/) |
| QR-Engine | [qr-code-styling](https://github.com/kozakdenys/qr-code-styling) |
| Tests | [Vitest](https://vitest.dev/) · [Testing Library](https://testing-library.com/react) |

## 🧪 Tests & Qualität

```bash
npm test              # einmaliger Lauf
npm run test:watch    # Watch-Modus bei der Entwicklung
npm run test:coverage # Abdeckungsbericht (Ordner coverage/)
npm run lint          # TypeScript-Prüfung (tsc --noEmit)
```

Die Unit-Tests decken die QR-Inhaltsvalidierung (`lib/qrContentValidation.ts`) ab (Links, WLAN-Payload, vCard, Grenzen für Freitext). Die App-Shell wird mit gemocktem Generator gerendert.

**GitHub Actions:** Bei Push und Pull Request auf `main` oder `master` laufen Typcheck, Tests und Build ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

## 🚀 Installation & lokaler Start

```bash
npm install
npm run dev
```

Der Entwicklungsserver **läuft auf Port 3000** und ist unter [http://localhost:3000](http://localhost:3000) erreichbar (`--host=0.0.0.0` erlaubt Zugriff im LAN).

**Produktions-Build:**

```bash
npm run build
npm run preview
```

## 🌐 Deployment (z. B. GitHub Pages)

In [`vite.config.ts`](vite.config.ts) ist aktuell **`base: './'`** gesetzt (relative Pfade). Das eignet sich u. a. für:

- GitHub Pages **Project Sites** (`https://<user>.github.io/<repo>/`), wenn Assets relativ aufgelöst werden sollen, und
- einfaches Hosting aus dem `dist`-Ordner.

Wenn Sie einen **festen Subpfad** nutzen (z. B. nur `https://<user>.github.io/qr-code-gen-web/`), setzen Sie dort stattdessen z. B.:

```ts
base: '/qr-code-gen-web/',
```

(Repository-Namen anpassen.)

**Veröffentlichung mit `gh-pages`:**

```bash
npm run deploy
```

`predeploy` führt vorher `npm run build` aus; anschließend wird der Inhalt von `dist` in den Branch **`gh-pages`** geschrieben.

Unter **Repository → Settings → Pages** die Quelle **Branch `gh-pages`** (Ordner `/` oder `root`) wählen.

## 📸 Screenshots im Repository aktualisieren

Die Bilder unter `docs/screenshots/` sind echte Aufnahmen der laufenden App. Zum Erneuern (Dev-Server muss laufen):

```bash
npm run dev
```

In einem zweiten Terminal:

```bash
npm run screenshots
```

Das Script nutzt **Playwright** (Chromium wird beim ersten Aufruf geladen) und schreibt `desktop-main.png` sowie `mobile.png`.

---

Entwickelt mit Fokus auf klare UX, Barrierefreiheit der Steuerelemente und moderne Web-Standards.
