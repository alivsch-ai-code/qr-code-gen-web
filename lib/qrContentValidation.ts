/**
 * Client-seitige Validierung für QR-Inhalte.
 *
 * Referenzen (Web-Standards / gängige Praxis):
 * - URLs: WHATWG URL Standard (https://url.spec.whatwg.org/) — primär `URL.parse()` (liefert bei
 *   Fehler `null`, kein try/catch nötig), sonst `URL.canParse` + `new URL()`
 *   (siehe u. a. MDN URL API, Diskussion zu URL.parse vs. new URL)
 * - QR-Links: neben http(s) üblicherweise mailto: und tel: (RFC 3966, mailto-URI)
 * - WiFi-QR: WIFI:T:…;S:…;P:…;; mit Escaping von \ ; : , " in S/P
 */

const VCARD_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Erweiterte URL-API (URL.parse ist nicht in allen TS-DOM-Versionen deklariert). */
type URLConstructorWithParse = typeof URL & {
  parse?: (input: string, base?: string | URL) => URL | null;
};

function tryParseUrl(input: string): URL | null {
  if (typeof URL === 'undefined') return null;
  const U = URL as URLConstructorWithParse;
  if (typeof U.parse === 'function') {
    const p = U.parse(input);
    if (p) return p;
  }
  if (typeof URL.canParse === 'function') {
    if (!URL.canParse(input)) return null;
  }
  try {
    return new URL(input);
  } catch {
    return null;
  }
}

/**
 * WHATWG-konformes Parsing: zuerst Originalstring, bei fehlendem Schema https:// voranstellen
 * (nur wenn noch kein scheme vorhanden — vermeidet „https://mailto:…“).
 */
export function parseWhatwgUrl(raw: string): URL | null {
  const t = raw.trim();
  if (!t) return null;

  const hasScheme = /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(t);
  const direct = tryParseUrl(t);
  if (direct) return direct;
  if (!hasScheme) {
    return tryParseUrl(`https://${t}`);
  }
  return null;
}

/** Telefonnummer in tel:-URI (kompakt; Ziffern, +, Dienstcodes mit * / #). */
const TEL_BODY_RE = /^[*+0-9][\d\-*#().+]{2,}$/;

function isValidMailtoUrl(u: URL): boolean {
  if (u.protocol !== 'mailto:') return false;
  const rawAddr = decodeURIComponent((u.pathname || '').replace(/^\/*/g, '')).split('?')[0].trim();
  if (!rawAddr) return false;
  if (VCARD_EMAIL_RE.test(rawAddr)) return true;
  return rawAddr.includes('@') && rawAddr.length >= 3;
}

function isValidTelUrl(u: URL): boolean {
  if (u.protocol !== 'tel:') return false;
  const body = decodeURIComponent(
    (u.pathname || u.href.replace(/^tel:/i, '')).split(';')[0].trim()
  ).replace(/\s/g, '');
  if (body.length < 3) return false;
  return TEL_BODY_RE.test(body);
}

function isValidHttpUrlParsed(u: URL): boolean {
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
  return Boolean(u.hostname && u.hostname.length > 0);
}

/**
 * Prüft Inhalte für den Tab „URL/Link“: http(s), mailto, tel.
 * Host-only-Eingaben wie „beispiel.de“ werden über https:// geparst.
 */
export function isValidUrlTabPayload(raw: string): boolean {
  const u = parseWhatwgUrl(raw);
  if (!u) return false;
  if (u.protocol === 'http:' || u.protocol === 'https:') return isValidHttpUrlParsed(u);
  if (u.protocol === 'mailto:') return isValidMailtoUrl(u);
  if (u.protocol === 'tel:') return isValidTelUrl(u);
  return false;
}

/** @deprecated Nutzen Sie isValidUrlTabPayload — behält altes Verhalten nur für http(s). */
export function isValidHttpUrl(raw: string): boolean {
  const u = parseWhatwgUrl(raw);
  return u != null && isValidHttpUrlParsed(u);
}

export function isValidEmail(raw: string): boolean {
  const t = raw.trim();
  if (!t) return false;
  return VCARD_EMAIL_RE.test(t);
}

/** WiFi-Felder S und P: Sonderzeichen escapen (Reihenfolge: zuerst Backslash). */
export function escapeWifiField(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/:/g, '\\:')
    .replace(/,/g, '\\,')
    .replace(/"/g, '\\"');
}

export function buildWifiQrPayload(ssid: string, password: string, encryption: string): string {
  const enc = encryption === 'nopass' ? 'nopass' : encryption;
  const s = escapeWifiField(ssid);
  const p = escapeWifiField(password);
  return `WIFI:T:${enc};S:${s};P:${p};H:false;;`;
}

/** Grobe Obergrenze (Byte) für zu lange Nutzlasten — QR wird sehr dicht / kann je nach Modus scheitern. */
export const QR_TEXT_MAX_BYTES = 2800;

export function getTextPayloadByteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export type ContentTab = 'url' | 'text' | 'wifi' | 'vcard';

export interface WifiForm {
  ssid: string;
  password: string;
  encryption: string;
}

export interface VCardForm {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  company: string;
}

export type ContentValidation = { ok: true } | { ok: false; message: string };

export function validateQrContent(
  tab: ContentTab,
  data: string,
  wifi: WifiForm,
  vcard: VCardForm
): ContentValidation {
  switch (tab) {
    case 'url': {
      const d = data.trim();
      if (!d) return { ok: false, message: 'Bitte einen Link eingeben.' };
      if (!isValidUrlTabPayload(d)) {
        return {
          ok: false,
          message:
            'Bitte eine gültige Web-Adresse (z. B. beispiel.de oder https://…), E-Mail-Link (mailto:…) oder Telefon-Link (tel:…) eingeben.',
        };
      }
      return { ok: true };
    }
    case 'text': {
      const d = data.trim();
      if (!d) return { ok: false, message: 'Bitte einen Text eingeben.' };
      const bytes = getTextPayloadByteLength(data);
      if (bytes > QR_TEXT_MAX_BYTES) {
        return {
          ok: false,
          message: `Der Text ist sehr lang (${bytes} Bytes). Kürzen Sie auf unter etwa ${QR_TEXT_MAX_BYTES} Bytes, damit der QR-Code zuverlässig nutzbar bleibt.`,
        };
      }
      return { ok: true };
    }
    case 'wifi': {
      if (!wifi.ssid.trim()) {
        return { ok: false, message: 'Bitte den WLAN-Namen (SSID) eingeben.' };
      }
      if (wifi.encryption !== 'nopass' && !wifi.password) {
        return {
          ok: false,
          message: 'Bei WEP/WPA ist ein Passwort erforderlich (oder „Keine“ Verschlüsselung wählen).',
        };
      }
      return { ok: true };
    }
    case 'vcard': {
      const hasContact =
        vcard.firstName.trim() ||
        vcard.lastName.trim() ||
        vcard.email.trim() ||
        vcard.phone.trim() ||
        vcard.company.trim();
      if (!hasContact) {
        return {
          ok: false,
          message: 'Bitte mindestens Vor-/Nachname, E-Mail, Telefon oder Firma angeben.',
        };
      }
      if (vcard.email.trim() && !isValidEmail(vcard.email)) {
        return { ok: false, message: 'Bitte eine gültige E-Mail-Adresse eingeben.' };
      }
      return { ok: true };
    }
  }
}

/** vCard 3.0: Zeilenumbrüche und Steuerzeichen in Feldwerten vermeiden. */
export function sanitizeVCardField(value: string): string {
  return value.replace(/\r\n|\r|\n/g, ' ').trim();
}

export function buildVCardPayload(d: VCardForm): string {
  const first = sanitizeVCardField(d.firstName);
  const last = sanitizeVCardField(d.lastName);
  const fn =
    [first, last].filter(Boolean).join(' ') ||
    sanitizeVCardField(d.email) ||
    sanitizeVCardField(d.phone) ||
    'Kontakt';
  return `BEGIN:VCARD\nVERSION:3.0\nN:${last};${first}\nFN:${fn}\nORG:${sanitizeVCardField(d.company)}\nTEL:${sanitizeVCardField(d.phone)}\nEMAIL:${sanitizeVCardField(d.email)}\nEND:VCARD`;
}
