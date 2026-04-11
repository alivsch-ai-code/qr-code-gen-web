# QR Pro — QR-Code Generator (React, privat, im Browser)

[![CI](https://github.com/alivsch-ai-code/qr-code-gen-web/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/alivsch-ai-code/qr-code-gen-web/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/alivsch-ai-code/qr-code-gen-web?sort=semver)](https://github.com/alivsch-ai-code/qr-code-gen-web/releases)
[![GitHub stars](https://img.shields.io/github/stars/alivsch-ai-code/qr-code-gen-web?style=social)](https://github.com/alivsch-ai-code/qr-code-gen-web)

**Deutsch:** Leistungsstarker, **datenschutzfreundlicher** **QR-Code-Generator** als Web-App: Links, Text, **WLAN (Wi‑Fi QR)**, **vCard**, **Logo/Foto** in der Mitte, Farben & Muster, Export als **PNG**, **JPEG** oder **SVG** — alles **ohne Server** für Ihre QR-Daten.

**English:** **Open-source** (MIT) **QR code generator** built with **React 19** and **Vite**. Create **WiFi QR codes**, **vCard** QR codes, URL/text QR codes, add a **logo**, customize dots and colors, download **high-resolution** images. Runs **entirely in the browser** (no QR payload sent to our backend).

> **Releases:** [github.com/alivsch-ai-code/qr-code-gen-web/releases](https://github.com/alivsch-ai-code/qr-code-gen-web/releases) — jede Version enthält ein **ZIP des fertigen `dist`** zum Selbst-Hosten. Siehe auch [`CHANGELOG.md`](CHANGELOG.md) und [`RELEASING.md`](RELEASING.md).

## Inhaltsverzeichnis

- [Screenshots](#-screenshots)
- [Funktionen](#-funktionen--features)
- [Für wen?](#-für-wen-use-cases)
- [Datenschutz & Sicherheit](#-datenschutz--sicherheit)
- [Lizenz & Drittanbieter](#-lizenz--kommerzielle-nutzung)
- [Tech-Stack](#-technologie-stack)
- [Schnellstart](#-installation--lokaler-start)
- [Deployment](#-deployment-github-pages--static-hosting)
- [Tests & CI](#-tests--qualität)
- [Mitwirken & Releases](#-mitwirken--releases)
- [Repository-Themen (GitHub Topics)](#-repository-themen-empfehlung)

## 📷 Screenshots

![QR Pro – Editor mit Live-Vorschau (Desktop, 1440×900)](docs/screenshots/desktop-main.png)

### Mobil

![QR Pro – kompakte Vorschau und Download-Leiste (mobil)](docs/screenshots/mobile.png)

## ✨ Funktionen / Features

| Thema | Details |
|--------|---------|
| **QR-Inhalte** | URLs (`http`/`https`), `mailto:`, `tel:`, **Freitext**, **WLAN** (SSID/Passwort/Verschlüsselung), **vCard** (Kontakt) |
| **Design** | Punktmuster, Ecken-Formen, **Farben**, optional **Linear-Gradient** |
| **Branding** | **Logo oder Foto** zentriert, Größe & Rand, Punkte unter dem Motiv ausblendbar |
| **Qualität** | Fehlerkorrektur wählbar; Export bis **3000 px**; **PNG / JPEG / SVG** |
| **Validierung** | Download erst bei gültigem Inhalt (je nach Tab) |
| **UX** | Live-Vorschau; **Desktop** mit Seitenleiste; **Mobil** mit fixer Vorschau- & Download-Leiste |
| **Rechtliches in der App** | Datenschutz, Impressum, **Drittanbieter & Lizenzen** |

## 🎯 Für wen? (Use Cases)

- Marketing & Print (**QR mit Logo**)
- **Gastronomie / WLAN** („Scannen und verbinden“)
- **Visitenkarten** digital (vCard-QR)
- **Event-Links** und Kampagnen-URLs
- **Self-Hosting** für Teams, die keine Drittanbieter-SaaS nutzen wollen

## 🔒 Datenschutz & Sicherheit

- **Client-seitige Generierung**: Inhalte werden in Ihrem Browser verarbeitet, nicht an einen App-Backend-Server dieser Software gesendet.
- **Cookie-Hinweis** und Texte sind auf **keine Analyse-Cookies durch QR Pro** ausgelegt (eigenes Hosting kann ergänzt werden).
- Technische Übersicht: [`docs/SECURITY.md`](docs/SECURITY.md) · Meldeweg: [`SECURITY.md`](SECURITY.md)

## 📜 Lizenz & kommerzielle Nutzung

- **MIT** — siehe [`LICENSE`](LICENSE)
- **THIRD-PARTY** — [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) und [`docs/licenses-production.csv`](docs/licenses-production.csv) (`npm run licenses:report`)

## 🛠 Technologie-Stack

| Bereich | Technologie |
|--------|-------------|
| UI | [React](https://react.dev/) 19 |
| Build | [Vite](https://vite.dev/) 6 |
| Styling | [Tailwind CSS](https://tailwindcss.com/) 4 |
| Komponenten | [shadcn/ui](https://ui.shadcn.com/) · [Base UI](https://base-ui.com/) |
| Animation | [Motion](https://motion.dev/) |
| QR | [qr-code-styling](https://github.com/kozakdenys/qr-code-styling) |
| Tests | [Vitest](https://vitest.dev/) · [Testing Library](https://testing-library.com/react) |

## 🚀 Installation & lokaler Start

```bash
git clone https://github.com/alivsch-ai-code/qr-code-gen-web.git
cd qr-code-gen-web
npm install
npm run dev
```

App: **http://localhost:3000** (Script bindet `0.0.0.0` für LAN).

**Produktions-Build:**

```bash
npm run build
npm run preview
```

## 🌐 Deployment (GitHub Pages & static hosting)

- Vite: [`vite.config.ts`](vite.config.ts) nutzt **`base: './'`** — gut für viele Static Hosts und **GitHub Pages Project Sites**.
- Nur fester Repo-Pfad nötig? z. B. `base: '/qr-code-gen-web/'` setzen.
- **GitHub Pages** mit `gh-pages`:

```bash
npm run deploy
```

Danach unter **Settings → Pages** den Branch **`gh-pages`** als Quelle wählen.

**Release-ZIP:** Unter [Releases](https://github.com/alivsch-ai-code/qr-code-gen-web/releases) liegt ein fertiges **`dist`**-Archiv zum Entpacken auf jedem statischen Webspace.

## 🧪 Tests & Qualität

```bash
npm test              # einmalig
npm run test:watch    # Entwicklung
npm run test:coverage # Abdeckung
npm run lint          # TypeScript (tsc --noEmit)
```

**CI:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) bei Push/PR auf `main` / `master`.

**Release-CI:** [`.github/workflows/release.yml`](.github/workflows/release.yml) bei Git-Tag `v*.*.*` — erstellt GitHub Release + ZIP-Artefakt.

## 🤝 Mitwirken & Releases

- **Issues:** [Bug](https://github.com/alivsch-ai-code/qr-code-gen-web/issues/new?template=bug_report.yml) · [Feature](https://github.com/alivsch-ai-code/qr-code-gen-web/issues/new?template=feature_request.yml)
- **Pull Requests:** bitte die [Vorlage](.github/pull_request_template.md) nutzen
- **Neues Release:** [`RELEASING.md`](RELEASING.md) — Kurzfassung:

```bash
# version in package.json + CHANGELOG.md anpassen, committen, dann:
git tag -a v1.2.0 -m "Release v1.2.0"
git push origin main && git push origin v1.2.0
```

## 🏷 Repository-Themen (Empfehlung)

Unter **GitHub → Repository → ⚙ About → Topics** helfen z. B.:

`qr-code` `qr-generator` `react` `vite` `typescript` `wifi-qr` `vcard` `tailwindcss` `static-site` `privacy` `open-source` `pwa-ready` `github-pages`

## 📸 Screenshots aktualisieren

```bash
npm run dev
# zweites Terminal:
npm run screenshots
```

Erzeugt `docs/screenshots/desktop-main.png` und `mobile.png` (Playwright).

---

**QR Pro** — *Design Your Connection.* Entwickelt mit Fokus auf klare UX, zugängliche Bedienelemente und moderne Web-Standards.
