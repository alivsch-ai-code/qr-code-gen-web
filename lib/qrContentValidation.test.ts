import { describe, expect, it } from 'vitest';
import {
  QR_TEXT_MAX_BYTES,
  buildVCardPayload,
  buildWifiQrPayload,
  escapeWifiField,
  getTextPayloadByteLength,
  isValidEmail,
  isValidHttpUrl,
  isValidUrlTabPayload,
  parseWhatwgUrl,
  sanitizeVCardField,
  validateQrContent,
} from './qrContentValidation';

const emptyVcard = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  company: '',
};

const emptyWifi = { ssid: '', password: '', encryption: 'WPA' };

describe('parseWhatwgUrl', () => {
  it('parses https URL', () => {
    const u = parseWhatwgUrl('https://example.com/p?q=1');
    expect(u?.protocol).toBe('https:');
    expect(u?.hostname).toBe('example.com');
  });

  it('prepends https for host-only input', () => {
    const u = parseWhatwgUrl('example.org');
    expect(u).not.toBeNull();
    expect(u?.protocol).toBe('https:');
    expect(u?.hostname).toBe('example.org');
  });

  it('returns null for empty string', () => {
    expect(parseWhatwgUrl('')).toBeNull();
    expect(parseWhatwgUrl('   ')).toBeNull();
  });

  it('parses mailto and tel', () => {
    expect(parseWhatwgUrl('mailto:a@b.de')?.protocol).toBe('mailto:');
    expect(parseWhatwgUrl('tel:+491701234567')?.protocol).toBe('tel:');
  });
});

describe('isValidUrlTabPayload', () => {
  it('accepts common web inputs', () => {
    expect(isValidUrlTabPayload('https://example.com')).toBe(true);
    expect(isValidUrlTabPayload('http://localhost:3000')).toBe(true);
    expect(isValidUrlTabPayload('sub.example.co.uk')).toBe(true);
  });

  it('rejects invalid or dangerous pseudo-URLs', () => {
    expect(isValidUrlTabPayload('')).toBe(false);
    expect(isValidUrlTabPayload('javascript:alert(1)')).toBe(false);
    expect(isValidUrlTabPayload('data:text/html,hi')).toBe(false);
  });

  it('accepts mailto with valid address', () => {
    expect(isValidUrlTabPayload('mailto:user@example.com')).toBe(true);
  });

  it('accepts tel with plausible number', () => {
    expect(isValidUrlTabPayload('tel:+491701234567')).toBe(true);
    expect(isValidUrlTabPayload('tel:0301234567')).toBe(true);
  });

  it('rejects tel that is too short', () => {
    expect(isValidUrlTabPayload('tel:12')).toBe(false);
  });
});

describe('isValidHttpUrl (deprecated helper)', () => {
  it('only allows http(s)', () => {
    expect(isValidHttpUrl('https://a.de')).toBe(true);
    expect(isValidHttpUrl('mailto:a@b.de')).toBe(false);
  });
});

describe('isValidEmail', () => {
  it('validates simple addresses', () => {
    expect(isValidEmail('a@b.co')).toBe(true);
    expect(isValidEmail('  x@y.de  ')).toBe(true);
  });

  it('rejects invalid', () => {
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('not-an-email')).toBe(false);
    expect(isValidEmail('@nodomain')).toBe(false);
  });
});

describe('escapeWifiField', () => {
  it('escapes backslashes first', () => {
    expect(escapeWifiField('a\\b')).toBe('a\\\\b');
  });

  it('escapes meta characters for WIFI string', () => {
    expect(escapeWifiField('a;b')).toBe('a\\;b');
    expect(escapeWifiField('a:b')).toBe('a\\:b');
    expect(escapeWifiField('a,b')).toBe('a\\,b');
    expect(escapeWifiField('a"b')).toBe('a\\"b');
  });
});

describe('buildWifiQrPayload', () => {
  it('builds WIFI schema with T before S', () => {
    const s = buildWifiQrPayload('MyNet', 'secret', 'WPA');
    expect(s).toMatch(/^WIFI:T:WPA;S:MyNet;P:secret;H:false;;$/);
  });

  it('maps nopass encryption', () => {
    const s = buildWifiQrPayload('Open', '', 'nopass');
    expect(s).toContain('T:nopass;');
  });

  it('escapes SSID and password', () => {
    const s = buildWifiQrPayload('Net;Guest', 'p;w', 'WPA');
    expect(s).toContain('Net\\;Guest');
    expect(s).toContain('p\\;w');
  });
});

describe('getTextPayloadByteLength', () => {
  it('counts UTF-8 bytes', () => {
    expect(getTextPayloadByteLength('a')).toBe(1);
    expect(getTextPayloadByteLength('ü')).toBe(2);
  });
});

describe('validateQrContent', () => {
  it('url tab: empty invalid', () => {
    expect(validateQrContent('url', '  ', emptyWifi, emptyVcard)).toEqual({
      ok: false,
      message: expect.stringMatching(/Link/),
    });
  });

  it('url tab: valid https', () => {
    expect(validateQrContent('url', 'https://x.de', emptyWifi, emptyVcard).ok).toBe(true);
  });

  it('text tab: empty invalid', () => {
    const r = validateQrContent('text', '\n', emptyWifi, emptyVcard);
    expect(r.ok).toBe(false);
  });

  it('text tab: rejects oversized payload', () => {
    const chunk = 'ä';
    const unit = getTextPayloadByteLength(chunk);
    const repeat = Math.ceil(QR_TEXT_MAX_BYTES / unit) + 2;
    const huge = chunk.repeat(repeat);
    expect(validateQrContent('text', huge, emptyWifi, emptyVcard)).toEqual({
      ok: false,
      message: expect.stringContaining('Bytes'),
    });
  });

  it('wifi tab: requires SSID', () => {
    const r = validateQrContent('wifi', '', { ...emptyWifi, encryption: 'nopass' }, emptyVcard);
    expect(r.ok).toBe(false);
  });

  it('wifi tab: WPA requires password', () => {
    const r = validateQrContent(
      'wifi',
      '',
      { ssid: 'N', password: '', encryption: 'WPA' },
      emptyVcard
    );
    expect(r.ok).toBe(false);
  });

  it('wifi tab: nopass allows empty password', () => {
    expect(
      validateQrContent('wifi', '', { ssid: 'N', password: '', encryption: 'nopass' }, emptyVcard).ok
    ).toBe(true);
  });

  it('vcard tab: requires some contact field', () => {
    expect(validateQrContent('vcard', '', emptyWifi, emptyVcard).ok).toBe(false);
  });

  it('vcard tab: invalid email when provided', () => {
    const r = validateQrContent(
      'vcard',
      '',
      emptyWifi,
      { ...emptyVcard, firstName: 'A', email: 'bad' }
    );
    expect(r.ok).toBe(false);
  });

  it('vcard tab: valid with name only', () => {
    expect(
      validateQrContent('vcard', '', emptyWifi, { ...emptyVcard, firstName: 'Max' }).ok
    ).toBe(true);
  });
});

describe('sanitizeVCardField', () => {
  it('flattens line breaks and trims', () => {
    expect(sanitizeVCardField('  a\nb\r\nc  ')).toBe('a b c');
  });
});

describe('buildVCardPayload', () => {
  it('includes vCard 3.0 structure', () => {
    const p = buildVCardPayload({
      firstName: 'Max',
      lastName: 'Muster',
      phone: '+1',
      email: 'm@x.de',
      company: 'ACME',
    });
    expect(p).toContain('BEGIN:VCARD');
    expect(p).toContain('VERSION:3.0');
    expect(p).toContain('FN:Max Muster');
    expect(p).toContain('END:VCARD');
  });

  it('uses fallback FN when names empty', () => {
    const p = buildVCardPayload({
      ...emptyVcard,
      email: 'only@mail.de',
    });
    expect(p).toContain('FN:only@mail.de');
  });
});
