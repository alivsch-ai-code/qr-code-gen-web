# Sicherheit & Erreichbarkeit unter Last

## Was diese Anwendung ist

QR Pro ist eine **statische Single-Page-App**: HTML, CSS und JavaScript werden ausgeliefert; QR-Codes und Bilder entstehen **nur im Browser**. Es gibt **keinen eigenen Anwendungs-Server** und **keine serverseitige API** in diesem Repository.

## DDoS und „Überlastungs“-Angriffe

Schutz vor **DDoS** und massenhaften Anfragen passiert **vor** Ihrer Site, nicht im React-Code:

- **GitHub Pages**: Die Infrastruktur von GitHub trägt die Auslieferung; für stärkeren Schutz oder feinere Regeln eignet sich ein **CDN davor** (z. B. Cloudflare im Free-Tier mit „I’m Under Attack“-Modus und Rate Limits).
- **Eigener Server / Reverse Proxy**: Rate Limiting, `limit_req` (nginx), Fail2ban oder ein WAF des Hosters.
- **Reine statische Sites**: Ein Angreifer kann vor allem **Bandbreite und Anfragen** gegen das Hosting richten — technische Gegenmaßnahmen sind **Edge/CDN/Hosting**, nicht JavaScript im Client.

## Was im Projekt umgesetzt ist

1. **Production-Build (`npm run build`)**  
   Zusätzliche Meta-Tags (u. a. **Content-Security-Policy**, `X-Content-Type-Options`, Referrer- und Permissions-Policy) werden per Vite-Plugin nur in die gebaute `index.html` eingefügt — der **Dev-Server** bleibt unbeschränkt, damit Vite normal arbeitet.

2. **`public/_headers`**  
   Diese Datei landet im `dist/`-Ordner. **GitHub Pages wertet sie nicht aus.** Hosts wie **Netlify**, **Cloudflare Pages** oder ähnliche können daraus **HTTP-Sicherheitsheader** setzen — inkl. **`X-Frame-Options`** / **`frame-ancestors`** (Clickjacking-Schutz), wo Meta-Tags nicht reichen.

3. **Keine Geheimnisse im Frontend**  
   API-Schlüssel gehören **nicht** in Vite-`define` oder ins Bundle. Serverlogik mit Geheimnissen läuft auf einem **Backend**, das Sie getrennt absichern.

## Empfehlungen für den Betrieb

- Domain hinter **HTTPS** (bei GitHub Pages Standard).
- Optional **Cloudflare** (oder vergleichbar) vor die Domain: DDoS-Mitigation, WAF, Bot-Fight.
- **`npm audit`** / Dependabot im Blick behalten.
- Bei eigenem Backend zusätzlich: Authentifizierung, Input-Validierung, Rate Limits, Logging.

Bei Fragen zu einem konkreten Hoster (nur Pages vs. Cloudflare vs. eigenes nginx) können die Header in `_headers` oder die Server-Konfiguration angepasst werden — die CSP sollte dann weiterhin zu Ihren eingebundenen Ressourcen passieren.
