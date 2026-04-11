import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import QRCodeStyling, {
  DrawType,
  TypeNumber,
  Mode,
  ErrorCorrectionLevel,
  DotType,
  CornerSquareType,
  CornerDotType,
  Options
} from 'qr-code-styling';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import {
  Download,
  Upload,
  Link,
  Type,
  Wifi,
  User,
  Palette,
  Layout,
  ImageIcon,
  Settings2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
  ShieldCheck,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import {
  validateQrContent,
  buildWifiQrPayload,
  buildVCardPayload,
  type ContentTab,
} from '@/lib/qrContentValidation';
import {ThirdPartyNoticesContent} from './ThirdPartyNoticesContent';

/** Base UI Slider liefert je nach Modus `number` oder `number[]` — für unsere Ein-Wert-Slider immer eine Zahl. */
function sliderNumber(value: number | readonly number[]): number {
  if (typeof value === 'number') return value;
  return value[0] ?? 0;
}

/** Gemeinsame Klassen für mehrzeiligen Freitext (an Input-Stil angelehnt). */
const textareaFieldClass =
  'flex min-h-[7.5rem] w-full resize-y rounded-lg border border-input bg-background px-3 py-2.5 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm';

const INITIAL_OPTIONS: Options = {
  width: 300,
  height: 300,
  type: 'svg' as DrawType,
  data: 'https://google.com',
  image: '',
  margin: 10,
  qrOptions: {
    typeNumber: 0 as TypeNumber,
    mode: 'Byte' as Mode,
    errorCorrectionLevel: 'H' as ErrorCorrectionLevel
  },
  imageOptions: {
    hideBackgroundDots: true,
    imageSize: 0.4,
    margin: 5,
    /** Data-URLs vom Upload: kein XHR-Refetch (würde oft fehlschlagen → weiße Vorschau). */
    saveAsBlob: false,
  },
  dotsOptions: {
    color: '#000000',
    type: 'rounded' as DotType
  },
  backgroundOptions: {
    color: '#ffffff',
    type: 'square',
  } as any,
  cornersSquareOptions: {
    color: '#000000',
    type: 'extra-rounded' as CornerSquareType
  },
  cornersDotOptions: {
    color: '#000000',
    type: 'dot' as CornerDotType
  }
};

export default function QRCodeGenerator() {
  const [options, setOptions] = useState<Options>(INITIAL_OPTIONS);
  const lastUrlRef = useRef<string>(String(INITIAL_OPTIONS.data ?? ''));
  const lastTextRef = useRef('');
  const [fileExtension, setFileExtension] = useState<'png' | 'jpeg' | 'svg'>('png');
  const [downloadSize, setDownloadSize] = useState(1000);
  const [imageSize, setImageSize] = useState(0.4);
  const [imageMargin, setImageMargin] = useState(5);
  const [legalModal, setLegalModal] = useState<null | 'datenschutz' | 'impressum' | 'thirdparty'>(null);
  const [cookiesAccepted, setCookiesAccepted] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('qr_pro_cookies') === 'true';
    }
    return false;
  });
  
  const qrRef = useRef<HTMLDivElement>(null);
  const mobileQrRef = useRef<HTMLDivElement>(null);
  const qrCode = useRef<QRCodeStyling | null>(null);
  const mobileQrCode = useRef<QRCodeStyling | null>(null);
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (options.imageOptions?.imageSize !== undefined) setImageSize(options.imageOptions.imageSize);
    if (options.imageOptions?.margin !== undefined) setImageMargin(options.imageOptions.margin);
  }, [options.imageOptions?.imageSize, options.imageOptions?.margin]);

  useEffect(() => {
    // Initialize QR Codes if not already done
    if (!qrCode.current && qrRef.current) {
      qrCode.current = new QRCodeStyling(options);
      qrRef.current.innerHTML = '';
      qrCode.current.append(qrRef.current);
    }

    if (!mobileQrCode.current && mobileQrRef.current) {
      mobileQrCode.current = new QRCodeStyling({
        ...options,
        width: 112,
        height: 112,
      });
      mobileQrRef.current.innerHTML = '';
      mobileQrCode.current.append(mobileQrRef.current);
    }

    // Debounce the update to keep the UI responsive
    if (updateTimeoutRef.current) clearTimeout(updateTimeoutRef.current);
    
    updateTimeoutRef.current = setTimeout(() => {
      if (qrCode.current) {
        qrCode.current.update(options);
      }
      if (mobileQrCode.current) {
        mobileQrCode.current.update({
          ...options,
          width: 112,
          height: 112,
        });
      }
    }, 16);

    return () => {
      if (updateTimeoutRef.current) clearTimeout(updateTimeoutRef.current);
    };
  }, [options]);

  // Separate effect for initial mount cleanup
  useEffect(() => {
    return () => {
      if (qrRef.current) qrRef.current.innerHTML = '';
      if (mobileQrRef.current) mobileQrRef.current.innerHTML = '';
    };
  }, []);

  const acceptCookies = () => {
    setCookiesAccepted(true);
    localStorage.setItem('qr_pro_cookies', 'true');
  };

  const [contentTab, setContentTab] = useState<ContentTab>('url');
  const [wifiData, setWifiData] = useState({ ssid: '', password: '', encryption: 'WPA' });
  const [vCardData, setVCardData] = useState({ firstName: '', lastName: '', phone: '', email: '', company: '' });
  const [useGradient, setUseGradient] = useState(false);
  const [gradientColors, setGradientColors] = useState({ color1: '#000000', color2: '#4f46e5' });

  const contentValidation = useMemo(
    () => validateQrContent(contentTab, options.data ?? '', wifiData, vCardData),
    [contentTab, options.data, wifiData, vCardData]
  );
  const canDownload = contentValidation.ok;

  useEffect(() => {
    if (contentTab === 'url') {
      setOptions((prev) => ({ ...prev, data: lastUrlRef.current }));
    } else if (contentTab === 'text') {
      setOptions((prev) => ({ ...prev, data: lastTextRef.current }));
    } else if (contentTab === 'wifi') {
      setOptions((prev) => ({
        ...prev,
        data: buildWifiQrPayload(wifiData.ssid, wifiData.password, wifiData.encryption),
      }));
    } else if (contentTab === 'vcard') {
      setOptions((prev) => ({ ...prev, data: buildVCardPayload(vCardData) }));
    }
  }, [contentTab, wifiData, vCardData]);

  useEffect(() => {
    if (useGradient) {
      handleOptionChange('dotsOptions.gradient', {
        type: 'linear',
        rotation: 0,
        colorStops: [
          { offset: 0, color: gradientColors.color1 },
          { offset: 1, color: gradientColors.color2 }
        ]
      });
    } else {
      handleOptionChange('dotsOptions.gradient', undefined);
      handleOptionChange('dotsOptions.color', gradientColors.color1);
    }
  }, [useGradient, gradientColors]);

  const updateWiFi = (key: string, value: string) => {
    const newData = { ...wifiData, [key]: value };
    setWifiData(newData);
    const wifiString = buildWifiQrPayload(newData.ssid, newData.password, newData.encryption);
    setOptions(prev => ({ ...prev, data: wifiString }));
  };

  const updateVCard = (key: string, value: string) => {
    const newData = { ...vCardData, [key]: value };
    setVCardData(newData);
    setOptions((prev) => ({ ...prev, data: buildVCardPayload(newData) }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const v = e.target.value;
    if (contentTab === 'url') lastUrlRef.current = v;
    if (contentTab === 'text') lastTextRef.current = v;
    setOptions((prev) => ({ ...prev, data: v }));
  };

  const handleOptionChange = React.useCallback((key: string, value: any) => {
    setOptions(prev => {
      const keys = key.split('.');
      if (keys.length === 1) {
        return { ...prev, [key]: value };
      }
      
      const [parent, child] = keys;
      const parentObj = (prev[parent as keyof Options] || {}) as any;
      
      return {
        ...prev,
        [parent]: {
          ...parentObj,
          [child]: value
        }
      };
    });
  }, []);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const [logoDropActive, setLogoDropActive] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const processImageFile = useCallback(
    (file: File | undefined) => {
      if (!file || !file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        handleOptionChange('image', reader.result as string);
      };
      reader.readAsDataURL(file);
    },
    [handleOptionChange]
  );

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    processImageFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const onLogoDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLogoDropActive(true);
  };

  const onLogoDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLogoDropActive(false);
  };

  const onLogoDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLogoDropActive(false);
    const f = e.dataTransfer.files?.[0];
    processImageFile(f);
  };

  const onDownloadClick = async () => {
    const check = validateQrContent(contentTab, options.data ?? '', wifiData, vCardData);
    if (!check.ok) return;
    if (isDownloading) return;

    const downloadOptions: Options = {
      ...options,
      width: downloadSize,
      height: downloadSize,
      image: options.image,
      imageOptions: {
        ...options.imageOptions,
        saveAsBlob: false,
      },
    };

    const downloadQrCode = new QRCodeStyling(downloadOptions);

    setIsDownloading(true);
    try {
      const ext = fileExtension;
      const raw = await downloadQrCode.getRawData(ext);
      if (!raw || !(raw instanceof Blob)) {
        console.error('Download: keine Bilddaten');
        return;
      }
      const url = URL.createObjectURL(raw);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qr-pro-code.${ext}`;
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      id="qr-editor"
      className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-50/95 to-slate-100/80 p-4 md:p-8 lg:p-12 pb-28 lg:pb-12"
    >
      {/* Mobile: QR + Download immer sichtbar */}
      <div
        role="region"
        aria-label="QR-Vorschau und Download"
        className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/92 backdrop-blur-xl shadow-[0_-12px_40px_-12px_rgba(15,23,42,0.1)]"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <div className="mx-auto flex max-w-lg items-center gap-3 px-4 py-3.5">
          <div className="relative shrink-0 rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-sm ring-1 ring-slate-900/[0.03]">
            <div
              ref={mobileQrRef}
              className={cn(
                'size-[112px] overflow-hidden rounded-lg',
                (options.backgroundOptions as { type?: string })?.type === 'dots'
                  ? 'bg-[linear-gradient(45deg,#e2e8f0_25%,transparent_25%),linear-gradient(-45deg,#e2e8f0_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e2e8f0_75%),linear-gradient(-45deg,transparent_75%,#e2e8f0_75%)] [background-size:8px_8px] [background-position:0_0,0_4px,4px_-4px,-4px_0]'
                  : ''
              )}
              style={{
                backgroundColor:
                  (options.backgroundOptions as { type?: string })?.type === 'dots'
                    ? undefined
                    : options.backgroundOptions?.color,
              }}
            />
            <span className="absolute -right-1 -top-1 rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-primary-foreground shadow-sm">
              Live
            </span>
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="truncate text-sm font-medium text-slate-800">Ihr QR-Code</p>
            <p className="text-xs text-slate-500">
              {fileExtension.toUpperCase()} · {downloadSize}px
            </p>
            <Button
              type="button"
              className="mt-1 h-11 w-full font-semibold shadow-md shadow-primary/15 disabled:pointer-events-none"
              disabled={!canDownload || isDownloading}
              aria-busy={isDownloading}
              title={contentValidation.ok ? undefined : contentValidation.message}
              onClick={onDownloadClick}
            >
              {isDownloading ? (
                <Loader2 className="mr-2 size-4 shrink-0 animate-spin" aria-hidden />
              ) : (
                <Download className="mr-2 size-4 shrink-0" aria-hidden />
              )}
              {isDownloading ? 'Wird erstellt…' : 'Herunterladen'}
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl">
        <a
          href="#qr-inhalt"
          className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:flex focus:h-auto focus:w-max focus:overflow-visible focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          Zum Inhaltsbereich
        </a>
        <header className="mb-10 text-center md:mb-14">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-3 text-4xl font-bold tracking-tight text-slate-900 md:text-5xl"
          >
            QR Pro
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mx-auto max-w-2xl text-base leading-relaxed text-slate-600 md:text-lg"
          >
            Professionelle QR-Codes für Web, Text, WLAN und Kontakte — anpassbar, druckfertig,
            ohne dass Ihre Daten den Rechner verlassen.
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-2"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/90 px-3 py-1 text-xs font-medium text-slate-600 shadow-sm">
              <ShieldCheck className="size-3.5 text-emerald-600" aria-hidden />
              100&nbsp;% lokal im Browser
            </span>
            <span className="hidden text-xs text-slate-400 sm:inline" aria-hidden>
              ·
            </span>
            <span className="text-xs text-slate-500">Keine Speicherung Ihrer Inhalte auf unseren Servern</span>
          </motion.div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Controls */}
          <div className="lg:col-span-7 space-y-6">
            <Card
              id="qr-inhalt"
              className="overflow-visible border border-slate-200/80 bg-white shadow-lg shadow-slate-200/35"
            >
              <CardHeader className="border-b border-slate-100 bg-white px-5 py-5 sm:px-6">
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <Type className="size-5 shrink-0 text-primary" aria-hidden />
                  Inhalt
                </CardTitle>
                <CardDescription className="text-pretty text-sm leading-relaxed">
                  Wählen Sie den Typ, geben Sie Ihre Daten ein — die Vorschau aktualisiert sich sofort. Alles
                  bleibt in Ihrem Browser.
                </CardDescription>
              </CardHeader>
              <CardContent className="px-5 pb-6 pt-5 sm:px-6">
                <Tabs value={contentTab} onValueChange={(v) => setContentTab(v as ContentTab)} className="w-full">
                  <TabsList
                    aria-label="Inhaltstyp für den QR-Code"
                    className="mb-6 grid min-h-[3.25rem] w-full grid-cols-4 items-center gap-1 overflow-visible rounded-xl bg-slate-100/90 px-1.5 py-1.5 shadow-none"
                  >
                    <TabsTrigger
                      value="url"
                      className="flex min-h-[2.75rem] flex-col gap-1 px-1.5 py-2 text-xs font-medium data-active:shadow-md sm:flex-row sm:gap-2 sm:px-3 sm:text-sm"
                    >
                      <Link className="size-4 shrink-0 opacity-70" aria-hidden />
                      <span>Link</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="text"
                      className="flex min-h-[2.75rem] flex-col gap-1 px-1.5 py-2 text-xs font-medium data-active:shadow-md sm:flex-row sm:gap-2 sm:px-3 sm:text-sm"
                    >
                      <Type className="size-4 shrink-0 opacity-70" aria-hidden />
                      <span>Text</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="wifi"
                      className="flex min-h-[2.75rem] flex-col gap-1 px-1.5 py-2 text-xs font-medium data-active:shadow-md sm:flex-row sm:gap-2 sm:px-3 sm:text-sm"
                    >
                      <Wifi className="size-4 shrink-0 opacity-70" aria-hidden />
                      <span>Wi‑Fi</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="vcard"
                      className="flex min-h-[2.75rem] flex-col gap-1 px-1.5 py-2 text-xs font-medium data-active:shadow-md sm:flex-row sm:gap-2 sm:px-3 sm:text-sm"
                    >
                      <User className="size-4 shrink-0 opacity-70" aria-hidden />
                      <span>vCard</span>
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="url" className="space-y-3 outline-none">
                    <div className="space-y-2">
                      <Label htmlFor="url" className="text-sm font-medium">
                        Web-Adresse oder URI
                      </Label>
                      <Input
                        id="url"
                        placeholder="z. B. beispiel.de oder https://…"
                        value={options.data}
                        onChange={handleInputChange}
                        className="h-11 sm:h-12"
                        aria-invalid={contentTab === 'url' && !canDownload}
                        aria-describedby={
                          contentTab === 'url'
                            ? !canDownload
                              ? 'content-validation-msg url-field-hint'
                              : 'url-field-hint'
                            : undefined
                        }
                        inputMode="url"
                        autoComplete="url"
                      />
                      <p id="url-field-hint" className="text-xs leading-relaxed text-slate-500">
                        Unterstützt: <span className="font-medium text-slate-600">https</span>,{' '}
                        <span className="font-medium text-slate-600">mailto:</span>,{' '}
                        <span className="font-medium text-slate-600">tel:</span>. Ohne Schema wird{' '}
                        <span className="font-medium text-slate-600">https://</span> angenommen.
                      </p>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="text" className="space-y-3 outline-none">
                    <div className="space-y-2">
                      <Label htmlFor="text" className="text-sm font-medium">
                        Freitext
                      </Label>
                      <textarea
                        id="text"
                        rows={5}
                        placeholder="Mehrzeiliger Text, z. B. Öffnungszeiten oder Kurzinfo…"
                        value={options.data}
                        onChange={handleInputChange}
                        className={cn(textareaFieldClass)}
                        aria-invalid={contentTab === 'text' && !canDownload}
                        aria-describedby={
                          contentTab === 'text'
                            ? !canDownload
                              ? 'content-validation-msg text-field-hint'
                              : 'text-field-hint'
                            : undefined
                        }
                      />
                      <p id="text-field-hint" className="text-xs leading-relaxed text-slate-500">
                        Sehr lange Texte können den QR-Code stark verdichten — testen Sie die Lesbarkeit mit dem
                        Handy vor dem Druck.
                      </p>
                    </div>
                  </TabsContent>

                  <TabsContent value="wifi" className="space-y-4 outline-none">
                    <p className="text-xs leading-relaxed text-slate-500">
                      Gängige Form für Android &amp; iOS. Sonderzeichen in Name oder Passwort werden für den
                      QR-String automatisch korrekt escaped.
                    </p>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="ssid" className="text-sm font-medium">
                          Netzwerkname (SSID)
                        </Label>
                        <Input
                          id="ssid"
                          placeholder="Mein WLAN"
                          value={wifiData.ssid}
                          onChange={(e) => updateWiFi('ssid', e.target.value)}
                          className="h-11"
                          autoComplete="off"
                          aria-invalid={contentTab === 'wifi' && !canDownload}
                          aria-describedby={contentTab === 'wifi' && !canDownload ? 'content-validation-msg' : undefined}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="encryption" className="text-sm font-medium">
                          Verschlüsselung
                        </Label>
                        <Select value={wifiData.encryption} onValueChange={(v) => updateWiFi('encryption', v)}>
                          <SelectTrigger id="encryption" className="h-11 w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="WPA">WPA/WPA2</SelectItem>
                            <SelectItem value="WEP">WEP</SelectItem>
                            <SelectItem value="nopass">Keine</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="wifi-pass" className="text-sm font-medium">
                        Passwort
                      </Label>
                      <Input
                        id="wifi-pass"
                        type="password"
                        placeholder="WLAN-Passwort"
                        value={wifiData.password}
                        onChange={(e) => updateWiFi('password', e.target.value)}
                        className="h-11"
                        autoComplete="new-password"
                      />
                      {wifiData.encryption === 'nopass' && (
                        <p className="text-xs text-slate-500">Bei offenen Netzen kann das Passwort leer bleiben.</p>
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="vcard" className="space-y-4 outline-none">
                    <p className="text-xs leading-relaxed text-slate-500">
                      Mindestens ein Feld ausfüllen. Wird von den meisten Smartphones als Kontakt erkannt.
                    </p>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="fname" className="text-sm font-medium">
                          Vorname
                        </Label>
                        <Input
                          id="fname"
                          placeholder="Max"
                          value={vCardData.firstName}
                          onChange={(e) => updateVCard('firstName', e.target.value)}
                          className="h-11"
                          autoComplete="given-name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lname" className="text-sm font-medium">
                          Nachname
                        </Label>
                        <Input
                          id="lname"
                          placeholder="Mustermann"
                          value={vCardData.lastName}
                          onChange={(e) => updateVCard('lastName', e.target.value)}
                          className="h-11"
                          autoComplete="family-name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="vphone" className="text-sm font-medium">
                          Telefon
                        </Label>
                        <Input
                          id="vphone"
                          placeholder="+49 123 456789"
                          value={vCardData.phone}
                          onChange={(e) => updateVCard('phone', e.target.value)}
                          className="h-11"
                          autoComplete="tel"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="vemail" className="text-sm font-medium">
                          E-Mail
                        </Label>
                        <Input
                          id="vemail"
                          type="email"
                          placeholder="max@beispiel.de"
                          value={vCardData.email}
                          onChange={(e) => updateVCard('email', e.target.value)}
                          className="h-11"
                          autoComplete="email"
                          aria-invalid={contentTab === 'vcard' && !canDownload}
                          aria-describedby={contentTab === 'vcard' && !canDownload ? 'content-validation-msg' : undefined}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="vcompany" className="text-sm font-medium">
                        Firma
                      </Label>
                      <Input
                        id="vcompany"
                        placeholder="Beispiel GmbH"
                        value={vCardData.company}
                        onChange={(e) => updateVCard('company', e.target.value)}
                        className="h-11"
                        autoComplete="organization"
                      />
                    </div>
                  </TabsContent>
                </Tabs>
                {!contentValidation.ok ? (
                  <p
                    id="content-validation-msg"
                    role="alert"
                    className="mt-5 flex gap-2.5 rounded-xl border border-destructive/25 bg-destructive/[0.06] px-3.5 py-3 text-sm leading-snug text-destructive"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                    {contentValidation.message}
                  </p>
                ) : (
                  <p
                    className="mt-5 flex gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3.5 py-3 text-sm leading-snug text-emerald-950/90"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
                    <span>
                      <span className="font-medium text-emerald-900">Inhalt geprüft.</span> Sie können den
                      QR-Code herunterladen oder weiter gestalten.
                    </span>
                  </p>
                )}
              </CardContent>
            </Card>

            <Accordion type="multiple" defaultValue={['style', 'logo']} className="space-y-4">
              <AccordionItem value="style" className="border-none">
                <Card className="overflow-hidden border border-slate-200/80 bg-white shadow-lg shadow-slate-200/35">
                  <AccordionTrigger className="px-6 hover:no-underline py-4 bg-white">
                    <div className="flex items-center gap-2 text-left">
                      <Palette className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-semibold text-slate-900">Design & Farben</p>
                        <p className="text-xs text-slate-500 font-normal">Passen Sie das Aussehen Ihres QR-Codes an.</p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-6 pt-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <div className="space-y-3">
                          <Label>Muster-Stil</Label>
                          <Select 
                            value={options.dotsOptions?.type} 
                            onValueChange={(v) => handleOptionChange('dotsOptions.type', v)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="square">Quadrate</SelectItem>
                              <SelectItem value="dots">Punkte</SelectItem>
                              <SelectItem value="rounded">Abgerundet</SelectItem>
                              <SelectItem value="extra-rounded">Extra Abgerundet</SelectItem>
                              <SelectItem value="classy">Klassisch</SelectItem>
                              <SelectItem value="classy-rounded">Klassisch Abgerundet</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-3">
                          <Label>Ecken-Rahmen-Stil</Label>
                          <Select 
                            value={options.cornersSquareOptions?.type} 
                            onValueChange={(v) => handleOptionChange('cornersSquareOptions.type', v)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="square">Eckig</SelectItem>
                              <SelectItem value="dot">Punkt</SelectItem>
                              <SelectItem value="rounded">Abgerundet</SelectItem>
                              <SelectItem value="extra-rounded">Extra Abgerundet</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-3">
                          <Label>Ecken-Punkt-Stil</Label>
                          <Select 
                            value={options.cornersDotOptions?.type} 
                            onValueChange={(v) => handleOptionChange('cornersDotOptions.type', v)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="square">Eckig</SelectItem>
                              <SelectItem value="dot">Punkt</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <Label>Vordergrundfarbe</Label>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-500">Verlauf</span>
                              <Switch checked={useGradient} onCheckedChange={setUseGradient} />
                            </div>
                          </div>
                          
                          <div className="space-y-3">
                            <div className="flex gap-3 items-center">
                              <div 
                                className="w-10 h-10 rounded-full border border-slate-200 shadow-sm overflow-hidden shrink-0"
                                style={{ backgroundColor: gradientColors.color1 }}
                              >
                                <input 
                                  type="color" 
                                  className="opacity-0 w-full h-full cursor-pointer"
                                  value={gradientColors.color1}
                                  onChange={(e) => setGradientColors(prev => ({ ...prev, color1: e.target.value }))}
                                />
                              </div>
                              <Input 
                                value={gradientColors.color1} 
                                onChange={(e) => setGradientColors(prev => ({ ...prev, color1: e.target.value }))}
                                className="font-mono text-xs"
                              />
                            </div>

                            {useGradient && (
                              <motion.div 
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex gap-3 items-center"
                              >
                                <div 
                                  className="w-10 h-10 rounded-full border border-slate-200 shadow-sm overflow-hidden shrink-0"
                                  style={{ backgroundColor: gradientColors.color2 }}
                                >
                                  <input 
                                    type="color" 
                                    className="opacity-0 w-full h-full cursor-pointer"
                                    value={gradientColors.color2}
                                    onChange={(e) => setGradientColors(prev => ({ ...prev, color2: e.target.value }))}
                                  />
                                </div>
                                <Input 
                                  value={gradientColors.color2} 
                                  onChange={(e) => setGradientColors(prev => ({ ...prev, color2: e.target.value }))}
                                  className="font-mono text-xs"
                                />
                              </motion.div>
                            )}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <Label>Hintergrundfarbe</Label>
                          <div className="flex gap-3 items-center">
                            <div 
                              className="w-10 h-10 rounded-full border border-slate-200 shadow-sm overflow-hidden"
                              style={{ backgroundColor: options.backgroundOptions?.color }}
                            >
                              <input 
                                type="color" 
                                className="opacity-0 w-full h-full cursor-pointer"
                                value={options.backgroundOptions?.color}
                                onChange={(e) => handleOptionChange('backgroundOptions.color', e.target.value)}
                              />
                            </div>
                            <Input 
                              value={options.backgroundOptions?.color} 
                              onChange={(e) => handleOptionChange('backgroundOptions.color', e.target.value)}
                              className="font-mono text-xs"
                            />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <Label>Hintergrund-Stil</Label>
                          <Select 
                            value={(options.backgroundOptions as any)?.type || 'square'} 
                            onValueChange={(v) => handleOptionChange('backgroundOptions.type', v)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="square">Vollflächig (Standard)</SelectItem>
                              <SelectItem value="dots">Punkte</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-3">
                          <Label>Ecken-Rahmen-Farbe</Label>
                          <div className="flex gap-3 items-center">
                            <div 
                              className="w-10 h-10 rounded-full border border-slate-200 shadow-sm overflow-hidden"
                              style={{ backgroundColor: options.cornersSquareOptions?.color }}
                            >
                              <input 
                                type="color" 
                                className="opacity-0 w-full h-full cursor-pointer"
                                value={options.cornersSquareOptions?.color}
                                onChange={(e) => handleOptionChange('cornersSquareOptions.color', e.target.value)}
                              />
                            </div>
                            <Input 
                              value={options.cornersSquareOptions?.color} 
                              onChange={(e) => handleOptionChange('cornersSquareOptions.color', e.target.value)}
                              className="font-mono text-xs"
                            />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <Label>Ecken-Punkt-Farbe</Label>
                          <div className="flex gap-3 items-center">
                            <div 
                              className="w-10 h-10 rounded-full border border-slate-200 shadow-sm overflow-hidden"
                              style={{ backgroundColor: options.cornersDotOptions?.color }}
                            >
                              <input 
                                type="color" 
                                className="opacity-0 w-full h-full cursor-pointer"
                                value={options.cornersDotOptions?.color}
                                onChange={(e) => handleOptionChange('cornersDotOptions.color', e.target.value)}
                              />
                            </div>
                            <Input 
                              value={options.cornersDotOptions?.color} 
                              onChange={(e) => handleOptionChange('cornersDotOptions.color', e.target.value)}
                              className="font-mono text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </Card>
              </AccordionItem>

              <AccordionItem value="logo" className="border-none">
                <Card className="overflow-hidden border border-slate-200/80 bg-white shadow-lg shadow-slate-200/35">
                  <AccordionTrigger className="px-6 hover:no-underline py-4 bg-white">
                    <div className="flex items-center gap-2 text-left">
                      <ImageIcon className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-semibold text-slate-900">Logo & Bild</p>
                        <p className="text-xs text-slate-500 font-normal">Fügen Sie Ihr Branding in die Mitte ein.</p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-6 pt-2">
                    <div className="space-y-6">
                      <div
                        onDragOver={onLogoDragOver}
                        onDragLeave={onLogoDragLeave}
                        onDrop={onLogoDrop}
                        className={cn(
                          'group relative flex min-h-[11rem] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-gradient-to-b from-white to-slate-50/80 px-6 py-10 transition-all',
                          logoDropActive
                            ? 'border-primary bg-primary/5 shadow-[0_0_0_4px_rgba(0,0,0,0.04)]'
                            : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                        )}
                      >
                        {/* Native <label for> statt div.onClick + ref.click(): iOS/Safari erlaubt den Datei-Dialog oft nur bei direkter Kopplung ans file-Input. */}
                        <input
                          id="qr-logo-upload"
                          ref={logoInputRef}
                          type="file"
                          className="sr-only"
                          accept="image/*"
                          onChange={handleImageUpload}
                        />
                        <div
                          aria-hidden
                          className="pointer-events-none absolute inset-0 z-0 opacity-[0.35]"
                          style={{
                            backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h10v10H0zm10 10h10v10H10z' fill='%23e2e8f0' fill-opacity='.9'/%3E%3C/svg%3E")`,
                          }}
                        />
                        <div className="pointer-events-none relative z-0 flex flex-col items-center text-center">
                          <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner ring-1 ring-primary/15">
                            <Upload className="size-7" strokeWidth={1.75} />
                          </div>
                          <p className="text-base font-semibold text-slate-800">
                            Logo oder Foto hierher ziehen
                          </p>
                          <p className="mt-1 max-w-sm text-sm text-slate-500">
                            oder tippen — PNG, JPG, WebP, SVG. Quadratische Logos mit transparentem Hintergrund wirken am saubersten.
                          </p>
                        </div>
                        <label
                          htmlFor="qr-logo-upload"
                          className="absolute inset-0 z-10 cursor-pointer rounded-2xl"
                        >
                          <span className="sr-only">Logo oder Foto auswählen</span>
                        </label>
                      </div>

                      <div className="rounded-xl border border-sky-100 bg-gradient-to-br from-sky-50/90 to-white px-4 py-3">
                        <p className="text-xs leading-relaxed text-sky-950/80">
                          <span className="font-semibold text-sky-900">Scan-Sicherheit:</span>{' '}
                          Mit Bild in der Mitte unbedingt{' '}
                          <strong>Fehlerkorrektur „Hoch“</strong> unter Export wählen — so bleibt der Code zuverlässig lesbar.
                        </p>
                      </div>

                      {options.image && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-6 border-t border-slate-100 pt-6"
                        >
                          <div className="grid gap-6 md:grid-cols-[1fr_minmax(0,220px)] md:items-start">
                            <div className="space-y-4">
                              <div className="flex flex-wrap items-center gap-3">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="rounded-full"
                                  onClick={() => logoInputRef.current?.click()}
                                >
                                  <Upload className="mr-2 size-3.5" />
                                  Bild ersetzen
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                  onClick={() => handleOptionChange('image', '')}
                                >
                                  Entfernen
                                </Button>
                              </div>
                              <div className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                                <Label htmlFor="hide-bg" className="text-sm font-normal text-slate-700">
                                  QR-Punkte unter dem Logo ausblenden
                                </Label>
                                <Switch
                                  id="hide-bg"
                                  checked={options.imageOptions?.hideBackgroundDots}
                                  onCheckedChange={(v) => handleOptionChange('imageOptions.hideBackgroundDots', v)}
                                />
                              </div>
                              <p className="text-[11px] leading-relaxed text-slate-500">
                                Ausblenden erzeugt eine klare „Insel“ für Ihr Motiv. Der weiße Innenabstand (unten) sorgt für Kontrast zum Muster.
                              </p>
                            </div>

                            <div className="mx-auto w-full max-w-[220px] shrink-0 space-y-2">
                              <p className="text-center text-[11px] font-medium uppercase tracking-wider text-slate-400">
                                Vorschau Einbettung
                              </p>
                              <div
                                className="relative aspect-square overflow-hidden rounded-2xl border border-slate-200/80 shadow-lg ring-1 ring-black/5"
                                style={{
                                  backgroundColor: '#f8fafc',
                                  backgroundImage: `linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)`,
                                  backgroundSize: '12px 12px',
                                  backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0',
                                }}
                              >
                                <div className="absolute inset-0 flex items-center justify-center p-[18%]">
                                  <div
                                    className="relative flex size-full max-h-full max-w-full items-center justify-center rounded-2xl bg-white shadow-md"
                                    style={{
                                      padding: `${Math.min(20, imageMargin + 6)}px`,
                                      boxShadow: 'inset 0 0 0 1px rgba(15,23,42,0.06)',
                                    }}
                                  >
                                    <img
                                      src={options.image as string}
                                      alt="Logo im QR-Kontext"
                                      className="max-h-full max-w-full object-contain drop-shadow-sm"
                                      style={{
                                        transform: `scale(${0.55 + imageSize * 0.9})`,
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>
                              <p className="text-center text-[10px] text-slate-400">
                                Näherungsweise Darstellung der Mitte — Live-Code rechts bzw. unten.
                              </p>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="flex justify-between gap-2">
                              <Label>Logo-Größe im QR-Code</Label>
                              <span className="shrink-0 text-xs font-mono text-slate-500 tabular-nums">
                                {Math.round(imageSize * 100)}%
                              </span>
                            </div>
                            <Slider
                              value={[imageSize]}
                              min={0.1}
                              max={0.5}
                              step={0.01}
                              onValueChange={(v) => {
                                const n = sliderNumber(v);
                                setImageSize(n);
                                handleOptionChange('imageOptions.imageSize', n);
                              }}
                            />
                          </div>

                          <div className="space-y-3">
                            <div className="flex justify-between gap-2">
                              <Label>Innenabstand (Schutzraum)</Label>
                              <span className="shrink-0 text-xs font-mono text-slate-500 tabular-nums">
                                {imageMargin}px
                              </span>
                            </div>
                            <Slider
                              value={[imageMargin]}
                              min={0}
                              max={20}
                              step={1}
                              onValueChange={(v) => {
                                const n = sliderNumber(v);
                                setImageMargin(n);
                                handleOptionChange('imageOptions.margin', n);
                              }}
                            />
                            <p className="text-[11px] leading-relaxed text-slate-500">
                              Mehr Abstand = ruhigeres Erscheinungsbild und bessere Lesbarkeit beim Druck.
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </AccordionContent>
                </Card>
              </AccordionItem>

              <AccordionItem value="export" className="border-none">
                <Card className="overflow-hidden border border-slate-200/80 bg-white shadow-lg shadow-slate-200/35">
                  <AccordionTrigger className="px-6 hover:no-underline py-4 bg-white">
                    <div className="flex items-center gap-2 text-left">
                      <Settings2 className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-semibold text-slate-900">Export-Einstellungen</p>
                        <p className="text-xs text-slate-500 font-normal">Wählen Sie Format und Qualität für den Download.</p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-6 pt-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <Label>Dateiformat</Label>
                        <Select 
                          value={fileExtension} 
                          onValueChange={(v: any) => setFileExtension(v)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="png">PNG (Standard)</SelectItem>
                            <SelectItem value="jpeg">JPEG</SelectItem>
                            <SelectItem value="svg">SVG (Vektor)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-3">
                        <Label>Fehlerkorrektur (Wichtig bei Fotos!)</Label>
                        <Select 
                          value={options.qrOptions?.errorCorrectionLevel} 
                          onValueChange={(v) => handleOptionChange('qrOptions.errorCorrectionLevel', v)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="L">Niedrig (7%)</SelectItem>
                            <SelectItem value="M">Mittel (15%)</SelectItem>
                            <SelectItem value="Q">Quartil (25%)</SelectItem>
                            <SelectItem value="H">Hoch (30% - Beste für Logos)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                          <div className="space-y-3">
                            <div className="flex justify-between">
                              <Label>Export-Auflösung</Label>
                              <span className="text-xs font-mono text-slate-500">{downloadSize}x{downloadSize}px</span>
                            </div>
                            <Slider 
                              value={[downloadSize]} 
                              min={500} 
                              max={3000} 
                              step={100}
                              onValueChange={(v) => setDownloadSize(sliderNumber(v))}
                            />
                          </div>
                    </div>
                  </AccordionContent>
                </Card>
              </AccordionItem>
            </Accordion>
          </div>

          {/* Right Column: Preview (Sticky auf Desktop; mobil in fixer Leiste) */}
          <div className="hidden lg:block lg:col-span-5 lg:self-start">
            <div className="sticky top-6 space-y-6">
              <Card className="overflow-hidden border border-slate-200/80 bg-white shadow-xl shadow-slate-300/25">
                <CardHeader className="relative border-b border-slate-100 text-center">
                  <CardTitle className="text-xl font-semibold tracking-tight">Live-Vorschau</CardTitle>
                  <CardDescription className="text-sm">
                    Aktualisiert automatisch. Bei seltenen Darstellungsproblemen manuell neu zeichnen.
                  </CardDescription>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-3 top-3 text-slate-400 transition-colors hover:bg-slate-100 hover:text-primary"
                    onClick={() => {
                      if (qrCode.current) qrCode.current.update(options);
                      if (mobileQrCode.current) {
                        mobileQrCode.current.update({ ...options, width: 112, height: 112 });
                      }
                    }}
                    aria-label="QR-Vorschau manuell neu zeichnen"
                    title="Vorschau neu zeichnen"
                  >
                    <Settings2 className="size-4" aria-hidden />
                  </Button>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center p-8 md:p-12">
                  <div className="relative group">
                    <div className="absolute -inset-4 bg-gradient-to-tr from-primary/10 to-transparent rounded-3xl blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
                    <div 
                      ref={qrRef} 
                      className={cn(
                        "relative p-4 rounded-2xl shadow-inner border border-slate-100 transition-all duration-300",
                        (options.backgroundOptions as any)?.type === 'dots' 
                          ? "bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]" 
                          : "bg-white"
                      )}
                      style={{ backgroundColor: (options.backgroundOptions as any)?.type === 'dots' ? undefined : options.backgroundOptions?.color }}
                    />
                  </div>
                  
                  <div className="mt-10 w-full space-y-3">
                    <Button
                      type="button"
                      className="h-14 w-full text-base font-semibold shadow-lg shadow-primary/15 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:pointer-events-none disabled:opacity-55 disabled:hover:scale-100"
                      disabled={!canDownload || isDownloading}
                      aria-busy={isDownloading}
                      title={contentValidation.ok ? undefined : contentValidation.message}
                      onClick={onDownloadClick}
                    >
                      {isDownloading ? (
                        <Loader2 className="mr-2 size-5 shrink-0 animate-spin" aria-hidden />
                      ) : (
                        <Download className="mr-2 size-5 shrink-0" aria-hidden />
                      )}
                      {isDownloading ? 'Datei wird erstellt…' : 'QR-Code herunterladen'}
                    </Button>
                    <p className="text-center text-xs leading-relaxed text-slate-500">
                      Export: <span className="font-medium text-slate-700">{fileExtension.toUpperCase()}</span> ·{' '}
                      <span className="font-medium text-slate-700">{downloadSize}×{downloadSize}px</span>
                    </p>
                    {!canDownload && (
                      <p className="text-center text-xs text-amber-800/90">
                        Bitte zuerst den Inhalt oben vervollständigen — dann wird der Download freigeschaltet.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <div className="rounded-2xl border border-primary/15 bg-primary/[0.04] p-5 sm:p-6">
                <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
                  <Layout className="size-4 shrink-0" aria-hidden />
                  Profi-Tipp
                </h4>
                <p className="text-sm leading-relaxed text-slate-600">
                  Für Plakate und Druck: <strong className="font-semibold text-slate-800">SVG</strong> wählen — beliebig
                  skalierbar ohne Qualitätsverlust. Für Fotos im QR-Code bleibt{' '}
                  <strong className="font-semibold text-slate-800">Fehlerkorrektur „Hoch“</strong> empfehlenswert.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <footer className="mt-20 border-t border-slate-200 py-12 text-center md:mt-24">
        <div className="mb-4 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-slate-500">
          <button
            type="button"
            onClick={() => setLegalModal('datenschutz')}
            className="rounded-sm underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Datenschutz
          </button>
          <button
            type="button"
            onClick={() => setLegalModal('impressum')}
            className="rounded-sm underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Impressum
          </button>
          <button
            type="button"
            onClick={() => setLegalModal('thirdparty')}
            className="rounded-sm underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Drittanbieter &amp; Lizenzen
          </button>
        </div>
        <p className="text-slate-400 text-sm">&copy; {new Date().getFullYear()} QR Pro - Der moderne QR-Code Generator.</p>
      </footer>

      {/* Cookie Banner */}
      <AnimatePresence>
        {!cookiesAccepted && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed left-6 right-6 z-50 bottom-[calc(7.25rem+env(safe-area-inset-bottom))] lg:bottom-6 md:left-auto md:right-12 md:w-96"
          >
            <Card className="border-none shadow-2xl bg-white/95 backdrop-blur-sm p-6">
              <div className="space-y-4">
                <h3 className="font-bold text-slate-900">Hinweis zu Cookies &amp; Daten</h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  QR Pro erzeugt Codes nur in Ihrem Browser. In dieser Version werden durch uns keine
                  Analyse-Cookies gesetzt. Sie können diesen Hinweis dennoch bestätigen oder ohne Speicherung
                  fortfahren — Details siehe Datenschutz.
                </p>
                <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
                  <Button type="button" onClick={acceptCookies} className="flex-1">
                    Akzeptieren
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCookiesAccepted(true)}
                    className="flex-1"
                  >
                    Nur Notwendige
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rechtliches: Datenschutz / Impressum / Drittanbieter */}
      <AnimatePresence>
        {legalModal && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="legal-dialog-title"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={cn(
                'relative max-h-[85vh] w-full overflow-y-auto rounded-3xl bg-white p-8 shadow-2xl md:p-12',
                legalModal === 'thirdparty' ? 'max-w-4xl' : 'max-w-2xl'
              )}
            >
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="absolute right-5 top-5 rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Dialog schließen"
              >
                <X className="size-5" aria-hidden />
              </button>

              <div className="prose prose-slate max-w-none">
                {legalModal === 'thirdparty' ? (
                  <ThirdPartyNoticesContent />
                ) : legalModal === 'datenschutz' ? (
                  <>
                    <h2 id="legal-dialog-title" className="mb-6 text-3xl font-bold">
                      Datenschutzerklärung
                    </h2>
                    <p className="mb-4 text-slate-600">
                      Der Schutz Ihrer Daten hat Priorität. QR Pro ist eine rein clientseitige Webanwendung:
                      Eingaben und Bilder für QR-Codes werden in Ihrem Browser verarbeitet und von uns nicht auf
                      Servern gespeichert oder ausgewertet.
                    </p>

                    <h3 className="mb-4 mt-8 text-xl font-semibold">1. Verantwortliche Stelle</h3>
                    <p className="mb-4 text-slate-600">
                      Verantwortlich für diese Anwendung im Sinne der DSGVO ist der Betreiber der Website, unter
                      der QR Pro erreichbar ist — siehe auch den Bereich „Impressum“. Bei einer rein statischen
                      Bereitstellung (z. B. GitHub Pages) werden durch das Hosting ggf. technische
                      Verbindungsdaten verarbeitet; dort gelten die Datenschutzhinweise des jeweiligen Anbieters.
                    </p>

                    <h3 className="mb-4 mt-8 text-xl font-semibold">2. Keine Verarbeitung der QR-Inhalte durch uns</h3>
                    <p className="mb-4 text-slate-600">
                      Texte, URLs, WLAN-Daten, vCard-Felder und hochgeladene Logos werden ausschließlich lokal in
                      Ihrem Endgerät verwendet, um den QR-Code zu erzeugen. Eine Übermittlung dieser Inhalte an
                      uns erfolgt nicht.
                    </p>

                    <h3 className="mb-4 mt-8 text-xl font-semibold">3. Cookies &amp; Analyse</h3>
                    <p className="mb-4 text-slate-600">
                      Die bereitgestellte Version setzt keine Analyse-Cookies durch QR Pro. Ein optionaler
                      Hinweis-Banner dient der Transparenz; bei eigenem Hosting können Sie Analyse-Tools ergänzen
                      — dann benötigen Sie eine Einwilligung und angepasste Texte.
                    </p>

                    <h3 className="mb-4 mt-8 text-xl font-semibold">4. Ihre Rechte</h3>
                    <p className="mb-4 text-slate-600">
                      Sie haben nach DSGVO Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung der
                      Verarbeitung, Datenübertragbarkeit und Widerspruch, soweit eine Verarbeitung
                      personenbezogener Daten durch uns stattfindet. Bei rein lokaler Nutzung von QR Pro fallen
                      durch die App selbst in der Regel keine personenbezogenen Daten bei uns an.
                    </p>
                  </>
                ) : (
                  <>
                    <h2 id="legal-dialog-title" className="mb-6 text-3xl font-bold">
                      Impressum
                    </h2>
                    <p className="mb-4 text-slate-600">
                      Angaben gemäß § 5 DDG / Anbieterkennzeichnung — bitte für Ihr konkretes Deployment
                      ausfüllen und hier im Code oder als Konfiguration hinterlegen.
                    </p>

                    <h3 className="mb-4 mt-8 text-xl font-semibold">Kontakt</h3>
                    <p className="mb-4 text-slate-600">
                      <strong>Name / Firma:</strong> [Bitte eintragen]
                      <br />
                      <strong>Anschrift:</strong> [Bitte eintragen]
                      <br />
                      <strong>E-Mail:</strong> [Bitte eintragen]
                    </p>

                    <h3 className="mb-4 mt-8 text-xl font-semibold">Haftung für Inhalte</h3>
                    <p className="mb-4 text-slate-600">
                      Die Inhalte dieser Anwendung werden mit Sorgfalt erstellt. Für die Richtigkeit der von
                      Nutzerinnen und Nutzern erzeugten QR-Codes und der darin enthaltenen Daten ist jeweils die
                      erzeugende Person verantwortlich.
                    </p>

                    <h3 className="mb-4 mt-8 text-xl font-semibold">Haftung für Links</h3>
                    <p className="mb-4 text-slate-600">
                      Dieses Angebot kann Verweise auf externe Websites enthalten (z. B. in Beispiel-URLs). Für
                      deren Inhalte sind ausschließlich die Betreiber der verlinkten Seiten verantwortlich.
                    </p>
                  </>
                )}

                <div className="mt-12 border-t border-slate-100 pt-8 text-center">
                  <Button type="button" onClick={() => setLegalModal(null)}>
                    Schließen
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
