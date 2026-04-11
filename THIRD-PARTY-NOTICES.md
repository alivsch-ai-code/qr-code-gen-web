# Drittanbieter-Hinweise (THIRD-PARTY-NOTICES)

Dieses Dokument unterstützt die **kommerzielle oder produktive Nutzung** von **QR Pro** (Repository `qr-code-gen-web`). Es ist **keine Rechtsberatung**; bei Produkten für Endkunden sollten Sie Anforderungen Ihrer Rechtsabteilung oder eines Fachanwalts prüfen.

## Software ohne Gewährleistung durch Drittanbieter

Die eingebundenen Bibliotheken stellen ihre Autorinnen und Autoren typischerweise **ohne Gewährleistung** und mit **Ausschluss der Haftung** bereit („AS IS“). Sie nutzen diese Komponenten auf **eigenes Risiko** und sind für Fehler, Ausfälle oder Ansprüche Dritter selbst verantwortlich, soweit gesetzlich zulässig.

## Eigenes Projekt (dieses Repository)

Der von den Maintainerinnen und Maintainern dieses Repos bereitgestellte Anwendungscode steht unter der **MIT-Lizenz**, sofern einzelne Dateien nicht ausdrücklich anders gekennzeichnet sind. Volltext: [`LICENSE`](LICENSE).

Sie können den **Copyright-Hinweis** im `LICENSE`-File an Ihre rechtliche Stelle (Firma, Person) anpassen, wenn Sie das Werk weitergeben.

## Direkte Produktions-Abhängigkeiten (`package.json` → `dependencies`)

Diese Pakete werden mit der ausgelieferten Web-App mitverbunden (gebündelt oder als Laufzeitabhängigkeit des Build-Tools, je nach Pipeline). Lizenzangaben nach `package.json` der jeweiligen Version zum Zeitpunkt der letzten Aktualisierung dieser Tabelle; exakte Versionen siehe `package-lock.json` und [`docs/licenses-production.csv`](docs/licenses-production.csv).

| Paket | Lizenz (SPDX) | Repository / Hinweis |
|-------|---------------|----------------------|
| `@base-ui/react` | MIT | https://github.com/mui/base-ui |
| `@fontsource-variable/geist` | OFL-1.1 | Schrift **Geist**; Lizenzdatei im Paket (`OFL-1.1`). |
| `@tailwindcss/vite` | MIT | https://github.com/tailwindlabs/tailwindcss |
| `@vitejs/plugin-react` | MIT | https://github.com/vitejs/vite-plugin-react |
| `class-variance-authority` | Apache-2.0 | https://github.com/joe-bell/cva |
| `clsx` | MIT | https://github.com/lukeed/clsx |
| `lucide-react` | ISC | https://github.com/lucide-icons/lucide |
| `motion` | MIT | https://github.com/motiondivision/motion |
| `qr-code-styling` | MIT | https://github.com/kozakdenys/qr-code-styling |
| `react` | MIT | https://github.com/facebook/react |
| `react-dom` | MIT | https://github.com/facebook/react |
| `shadcn` | MIT | https://github.com/shadcn-ui/ui |
| `tailwind-merge` | MIT | https://github.com/dcastil/tailwind-merge |
| `tw-animate-css` | MIT | https://github.com/Wombosvideo/tw-animate-css |
| `vite` | MIT | https://github.com/vitejs/vite |

## Besondere Lizenz: MPL-2.0 (lightningcss)

Über **Tailwind CSS** wird u. a. **lightningcss** eingebunden, das unter der **Mozilla Public License 2.0 (MPL-2.0)** steht. Die MPL regelt u. a. Änderungen an den betroffenen Dateien; bei reiner Nutzung als npm-Abhängigkeit ohne Änderung am MPL-lizenzierten Quelltext gelten die üblichen Open-Source-Praxisregeln — **im Zweifel juristisch prüfen**, insbesondere bei kommerzieller Distribution.

- https://www.mozilla.org/en-US/MPL/2.0/

## Vollständige Liste (transitiv)

Eine maschinenlesbare Aufstellung der Produktions-Abhängigkeiten inkl. transitiver Pakete (ohne das **private** Root-Paket dieses Repos):

- [`docs/licenses-production.csv`](docs/licenses-production.csv)

Aktualisierung (nach `npm install`):

```bash
npm run licenses:report
```

## Hinweis zu `@google/genai`

Das Paket **`@google/genai` ist keine Abhängigkeit** dieses Projekts (Stand der bereinigten `package.json`). Es gelten daher **keine** zusätzlichen Google-Nutzungsbedingungen aus diesem Paket für den Build — eigene Dienste (z. B. APIs), die Sie separat einbinden, sind gesondert zu bewerten.

## Weiterführend

- Kurzüberblick Sicherheit / Hosting: [`docs/SECURITY.md`](docs/SECURITY.md)
