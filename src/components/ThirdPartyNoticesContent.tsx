import type {ReactNode} from 'react';

/**
 * Inhalt parallel zu THIRD-PARTY-NOTICES.md — bei Änderungen dort bitte hier nachziehen.
 */
const REPO_BASE = 'https://github.com/alivsch-ai-code/qr-code-gen-web';
const CSV_URL = `${REPO_BASE}/blob/main/docs/licenses-production.csv`;
const SECURITY_URL = `${REPO_BASE}/blob/main/docs/SECURITY.md`;
const LICENSE_URL = `${REPO_BASE}/blob/main/LICENSE`;

const DEPS: [string, string, string][] = [
  ['@base-ui/react', 'MIT', 'https://github.com/mui/base-ui'],
  ['@fontsource-variable/geist', 'OFL-1.1', 'Schrift Geist; Lizenzdatei im Paket (OFL-1.1).'],
  ['@tailwindcss/vite', 'MIT', 'https://github.com/tailwindlabs/tailwindcss'],
  ['@vitejs/plugin-react', 'MIT', 'https://github.com/vitejs/vite-plugin-react'],
  ['class-variance-authority', 'Apache-2.0', 'https://github.com/joe-bell/cva'],
  ['clsx', 'MIT', 'https://github.com/lukeed/clsx'],
  ['lucide-react', 'ISC', 'https://github.com/lucide-icons/lucide'],
  ['motion', 'MIT', 'https://github.com/motiondivision/motion'],
  ['qr-code-styling', 'MIT', 'https://github.com/kozakdenys/qr-code-styling'],
  ['react', 'MIT', 'https://github.com/facebook/react'],
  ['react-dom', 'MIT', 'https://github.com/facebook/react'],
  ['shadcn', 'MIT', 'https://github.com/shadcn-ui/ui'],
  ['tailwind-merge', 'MIT', 'https://github.com/dcastil/tailwind-merge'],
  ['tw-animate-css', 'MIT', 'https://github.com/Wombosvideo/tw-animate-css'],
  ['vite', 'MIT', 'https://github.com/vitejs/vite'],
];

function ExternalLink({href, children}: {href: string; children: ReactNode}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-primary underline decoration-primary/30 underline-offset-2 transition-colors hover:decoration-primary"
    >
      {children}
    </a>
  );
}

export function ThirdPartyNoticesContent() {
  return (
    <>
      <h2 id="legal-dialog-title" className="mb-6 text-3xl font-bold text-slate-900">
        Drittanbieter &amp; Lizenzen
      </h2>
      <p className="mb-4 text-slate-600">
        Diese Hinweise unterstützen die kommerzielle oder produktive Nutzung von <strong>QR Pro</strong>. Es handelt
        sich <strong>nicht</strong> um Rechtsberatung.
      </p>

      <h3 className="mb-4 mt-8 text-xl font-semibold text-slate-900">Software ohne Gewährleistung durch Drittanbieter</h3>
      <p className="mb-4 text-slate-600">
        Die eingebundenen Bibliotheken stellen ihre Autorinnen und Autoren typischerweise <strong>ohne Gewährleistung</strong>{' '}
        und mit <strong>Ausschluss der Haftung</strong> bereit („AS IS“). Sie nutzen diese Komponenten auf{' '}
        <strong>eigenes Risiko</strong> und sind für Fehler, Ausfälle oder Ansprüche Dritter selbst verantwortlich, soweit
        gesetzlich zulässig.
      </p>

      <h3 className="mb-4 mt-8 text-xl font-semibold text-slate-900">Eigenes Projekt (dieses Repository)</h3>
      <p className="mb-4 text-slate-600">
        Der Anwendungscode dieses Projekts steht unter der <strong>MIT-Lizenz</strong>, sofern einzelne Dateien nicht
        anders gekennzeichnet sind. Volltext:{' '}
        <ExternalLink href={LICENSE_URL}>LICENSE im Repository</ExternalLink>.
      </p>
      <p className="mb-4 text-slate-600">
        Sie können den Copyright-Hinweis im <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">LICENSE</code>
        -File an Ihre juristische Person anpassen, wenn Sie das Werk weitergeben.
      </p>

      <h3 className="mb-4 mt-8 text-xl font-semibold text-slate-900">
        Direkte Produktions-Abhängigkeiten (<code className="text-base">package.json</code> →{' '}
        <code className="text-base">dependencies</code>)
      </h3>
      <p className="mb-4 text-slate-600">
        Exakte Versionen siehe <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">package-lock.json</code> und
        die vollständige CSV-Liste (Link unten).
      </p>
      <div className="mb-6 -mx-1 max-w-full overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm text-slate-700">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-3 py-2.5 font-semibold text-slate-900">Paket</th>
              <th className="px-3 py-2.5 font-semibold text-slate-900">Lizenz</th>
              <th className="px-3 py-2.5 font-semibold text-slate-900">Repository / Hinweis</th>
            </tr>
          </thead>
          <tbody>
            {DEPS.map(([pkg, lic, hint]) => (
              <tr key={pkg} className="border-b border-slate-100 last:border-0">
                <td className="px-3 py-2 font-mono text-xs sm:text-sm">{pkg}</td>
                <td className="px-3 py-2 whitespace-nowrap">{lic}</td>
                <td className="px-3 py-2">
                  {hint.startsWith('http') ? (
                    <ExternalLink href={hint}>{hint}</ExternalLink>
                  ) : (
                    hint
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="mb-4 mt-8 text-xl font-semibold text-slate-900">Besondere Lizenz: MPL-2.0 (lightningcss)</h3>
      <p className="mb-4 text-slate-600">
        Über <strong>Tailwind CSS</strong> wird u. a. <strong>lightningcss</strong> eingebunden (MPL-2.0). Die MPL regelt
        u. a. Änderungen an den betroffenen Dateien; bei reiner Nutzung als npm-Abhängigkeit ohne Änderung am
        MPL-lizenzierten Quelltext gelten die üblichen Open-Source-Praxisregeln —{' '}
        <strong>im Zweifel juristisch prüfen</strong>, insbesondere bei kommerzieller Distribution.
      </p>
      <p className="mb-4 text-slate-600">
        <ExternalLink href="https://www.mozilla.org/en-US/MPL/2.0/">Mozilla Public License 2.0</ExternalLink>
      </p>

      <h3 className="mb-4 mt-8 text-xl font-semibold text-slate-900">Vollständige Liste (transitiv)</h3>
      <p className="mb-4 text-slate-600">
        Maschinenlesbare Aufstellung aller Produktions-Abhängigkeiten inkl. transitiver Pakete (ohne das private
        Root-Paket):
      </p>
      <p className="mb-4 text-slate-600">
        <ExternalLink href={CSV_URL}>docs/licenses-production.csv im Repository</ExternalLink>
      </p>
      <p className="mb-4 text-slate-600">
        Aktualisierung lokal: <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">npm run licenses:report</code>
      </p>

      <h3 className="mb-4 mt-8 text-xl font-semibold text-slate-900">Hinweis zu @google/genai</h3>
      <p className="mb-4 text-slate-600">
        Das Paket <strong>@google/genai</strong> ist <strong>keine Abhängigkeit</strong> dieses Projekts. Eigene APIs oder
        Dienste, die Sie separat einbinden, sind gesondert zu bewerten.
      </p>

      <h3 className="mb-4 mt-8 text-xl font-semibold text-slate-900">Weiterführend</h3>
      <p className="text-slate-600">
        Sicherheit &amp; Hosting:{' '}
        <ExternalLink href={SECURITY_URL}>docs/SECURITY.md</ExternalLink>
      </p>
    </>
  );
}
