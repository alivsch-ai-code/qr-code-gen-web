import type {Plugin} from 'vite';

/** CSP ohne frame-ancestors (in <meta> von Browsern ignoriert); Clickjacking-Schutz über _headers / CDN. */
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  "upgrade-insecure-requests",
].join('; ');

/**
 * Injiziert nur im Production-Build Browser-Hinweise (CSP, nosniff, Referrer, Permissions-Policy).
 * Im Dev-Modus bewusst ausgelassen, damit Vite (HMR, eval) funktioniert.
 */
export function viteSecurityHeadersPlugin(): Plugin {
  return {
    name: 'vite-security-headers-html',
    transformIndexHtml(html, ctx) {
      // Nur beim Build injizieren (ctx.bundle gesetzt); im Dev-Server CSP/HMR-Konflikte vermeiden.
      if (!ctx.bundle) return html;
      const block = `
    <meta http-equiv="X-Content-Type-Options" content="nosniff" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <meta http-equiv="Permissions-Policy" content="camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" />
    <meta http-equiv="Content-Security-Policy" content="${CSP.replace(/"/g, '&quot;')}" />
`;
      return html.replace('</head>', `${block}</head>`);
    },
  };
}
