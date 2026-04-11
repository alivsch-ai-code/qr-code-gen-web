import React, { useEffect, useRef, useState } from 'react';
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
import { Download, Upload, Link, Type, Wifi, User, Palette, Layout, ImageIcon, Settings2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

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
    crossOrigin: 'anonymous',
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
  const [fileExtension, setFileExtension] = useState<'png' | 'jpeg' | 'svg'>('png');
  const [downloadSize, setDownloadSize] = useState(1000);
  const [imageSize, setImageSize] = useState(0.4);
  const [imageMargin, setImageMargin] = useState(5);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [cookiesAccepted, setCookiesAccepted] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('qr_pro_cookies') === 'true';
    }
    return false;
  });
  
  const qrRef = useRef<HTMLDivElement>(null);
  const miniQrRef = useRef<HTMLDivElement>(null);
  const qrCode = useRef<QRCodeStyling | null>(null);
  const miniQrCode = useRef<QRCodeStyling | null>(null);
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [showMiniPreview, setShowMiniPreview] = useState(false);

  // Monitor scroll to show/hide mini preview
  useEffect(() => {
    const handleScroll = () => {
      if (qrRef.current) {
        const rect = qrRef.current.getBoundingClientRect();
        // Show mini preview if the main QR code is mostly out of view
        setShowMiniPreview(rect.bottom < 100);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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

    if (!miniQrCode.current && miniQrRef.current) {
      miniQrCode.current = new QRCodeStyling({
        ...options,
        width: 150,
        height: 150,
      });
      miniQrRef.current.innerHTML = '';
      miniQrCode.current.append(miniQrRef.current);
    }

    // Debounce the update to keep the UI responsive
    if (updateTimeoutRef.current) clearTimeout(updateTimeoutRef.current);
    
    updateTimeoutRef.current = setTimeout(() => {
      if (qrCode.current) {
        qrCode.current.update(options);
      }
      if (miniQrCode.current) {
        miniQrCode.current.update({
          ...options,
          width: 150,
          height: 150,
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
      if (miniQrRef.current) miniQrRef.current.innerHTML = '';
    };
  }, []);

  const acceptCookies = () => {
    setCookiesAccepted(true);
    localStorage.setItem('qr_pro_cookies', 'true');
  };

  const [wifiData, setWifiData] = useState({ ssid: '', password: '', encryption: 'WPA' });
  const [vCardData, setVCardData] = useState({ firstName: '', lastName: '', phone: '', email: '', company: '' });
  const [useGradient, setUseGradient] = useState(false);
  const [gradientColors, setGradientColors] = useState({ color1: '#000000', color2: '#4f46e5' });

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
    const wifiString = `WIFI:S:${newData.ssid};T:${newData.encryption};P:${newData.password};;`;
    setOptions(prev => ({ ...prev, data: wifiString }));
  };

  const updateVCard = (key: string, value: string) => {
    const newData = { ...vCardData, [key]: value };
    setVCardData(newData);
    const vCardString = `BEGIN:VCARD\nVERSION:3.0\nN:${newData.lastName};${newData.firstName}\nFN:${newData.firstName} ${newData.lastName}\nORG:${newData.company}\nTEL:${newData.phone}\nEMAIL:${newData.email}\nEND:VCARD`;
    setOptions(prev => ({ ...prev, data: vCardString }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setOptions(prev => ({ ...prev, data: e.target.value }));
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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        handleOptionChange('image', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onDownloadClick = async () => {
    // Create a temporary instance for high-quality download to avoid flickering the preview
    const downloadOptions = {
      ...options,
      width: downloadSize,
      height: downloadSize,
      // Ensure the image is included in the download instance
      image: options.image
    };

    const downloadQrCode = new QRCodeStyling(downloadOptions);
    
    try {
      await downloadQrCode.download({
        name: 'qr-pro-code',
        extension: fileExtension
      });
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 lg:p-12">
      {/* Floating Mini Preview */}
      <AnimatePresence>
        {showMiniPreview && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 20 }}
            className="fixed bottom-6 right-6 z-50 hidden md:block"
          >
            <div className="bg-white p-3 rounded-2xl shadow-2xl border border-slate-200 group">
              <div className="relative">
                <div ref={miniQrRef} className="rounded-lg overflow-hidden" />
                <div className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                  Live
                </div>
              </div>
              <div className="mt-2 text-center">
                <p className="text-[10px] text-slate-400 font-medium">Vorschau</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto">
        <header className="mb-12 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4"
          >
            QR Pro
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-slate-500 text-lg max-w-2xl mx-auto"
          >
            Erstellen Sie professionelle, markengerechte QR-Codes in Sekunden. 
            Passen Sie Farben, Formen und Logos an.
          </motion.p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Controls */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
              <CardHeader className="bg-white border-b border-slate-100">
                <CardTitle className="flex items-center gap-2">
                  <Type className="w-5 h-5 text-primary" />
                  Inhalt
                </CardTitle>
                <CardDescription>
                  Geben Sie die URL oder den Text ein, den der QR-Code enthalten soll.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <Tabs defaultValue="url" className="w-full">
                  <TabsList className="grid w-full grid-cols-4 mb-6">
                    <TabsTrigger value="url" className="flex items-center gap-2">
                      <Link className="w-4 h-4" /> <span className="hidden sm:inline">URL</span>
                    </TabsTrigger>
                    <TabsTrigger value="text" className="flex items-center gap-2">
                      <Type className="w-4 h-4" /> <span className="hidden sm:inline">Text</span>
                    </TabsTrigger>
                    <TabsTrigger value="wifi" className="flex items-center gap-2">
                      <Wifi className="w-4 h-4" /> <span className="hidden sm:inline">WiFi</span>
                    </TabsTrigger>
                    <TabsTrigger value="vcard" className="flex items-center gap-2">
                      <User className="w-4 h-4" /> <span className="hidden sm:inline">vCard</span>
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="url" className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="url">Website URL</Label>
                      <Input 
                        id="url" 
                        placeholder="https://ihre-website.de" 
                        value={options.data}
                        onChange={handleInputChange}
                        className="h-12"
                      />
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="text" className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="text">Freitext</Label>
                      <Input 
                        id="text" 
                        placeholder="Geben Sie hier Ihren Text ein..." 
                        value={options.data}
                        onChange={handleInputChange}
                        className="h-12"
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="wifi" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="ssid">Netzwerkname (SSID)</Label>
                        <Input id="ssid" placeholder="Mein WLAN" value={wifiData.ssid} onChange={(e) => updateWiFi('ssid', e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="encryption">Verschlüsselung</Label>
                        <Select value={wifiData.encryption} onValueChange={(v) => updateWiFi('encryption', v)}>
                          <SelectTrigger id="encryption">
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
                      <Label htmlFor="wifi-pass">Passwort</Label>
                      <Input id="wifi-pass" type="password" placeholder="••••••••" value={wifiData.password} onChange={(e) => updateWiFi('password', e.target.value)} />
                    </div>
                  </TabsContent>

                  <TabsContent value="vcard" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fname">Vorname</Label>
                        <Input id="fname" placeholder="Max" value={vCardData.firstName} onChange={(e) => updateVCard('firstName', e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lname">Nachname</Label>
                        <Input id="lname" placeholder="Mustermann" value={vCardData.lastName} onChange={(e) => updateVCard('lastName', e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="vphone">Telefon</Label>
                        <Input id="vphone" placeholder="+49 123 456789" value={vCardData.phone} onChange={(e) => updateVCard('phone', e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="vemail">E-Mail</Label>
                        <Input id="vemail" type="email" placeholder="max@beispiel.de" value={vCardData.email} onChange={(e) => updateVCard('email', e.target.value)} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="vcompany">Firma</Label>
                      <Input id="vcompany" placeholder="Beispiel GmbH" value={vCardData.company} onChange={(e) => updateVCard('company', e.target.value)} />
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <Accordion type="multiple" defaultValue={['style', 'logo']} className="space-y-4">
              <AccordionItem value="style" className="border-none">
                <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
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
                <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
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
                      <div className="flex items-center justify-center w-full">
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-8 h-8 mb-3 text-slate-400" />
                            <p className="mb-2 text-sm text-slate-500">
                              <span className="font-semibold">Klicken zum Hochladen</span> oder Drag & Drop
                            </p>
                            <p className="text-xs text-slate-400">PNG, JPG oder SVG (Empfohlen: Quadratisch & Transparent)</p>
                          </div>
                          <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                        </label>
                      </div>

                      <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg">
                        <p className="text-[11px] text-amber-700 leading-relaxed">
                          <strong>Pro-Tipp:</strong> Für das beste Ergebnis nutzen Sie ein <strong>quadratisches Foto</strong> oder ein Logo mit <strong>transparentem Hintergrund</strong>.
                        </p>
                      </div>

                      {options.image && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="space-y-6 pt-4 border-t border-slate-100"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <img src={options.image as string} alt="Logo Preview" className="w-12 h-12 rounded border border-slate-200 object-contain p-1 bg-white" />
                              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleOptionChange('image', '')}>
                                Logo entfernen
                              </Button>
                            </div>
                            <div className="flex items-center gap-2">
                              <Label htmlFor="hide-bg">Hintergrund entfernen</Label>
                              <Switch 
                                id="hide-bg" 
                                checked={options.imageOptions?.hideBackgroundDots}
                                onCheckedChange={(v) => handleOptionChange('imageOptions.hideBackgroundDots', v)}
                              />
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="flex justify-between">
                              <Label>Logo-Größe</Label>
                              <span className="text-xs font-mono text-slate-500">{Math.round(imageSize * 100)}%</span>
                            </div>
                            <Slider 
                              value={[imageSize]} 
                              min={0.1} 
                              max={0.5} 
                              step={0.01}
                              onValueChange={(vals) => {
                                setImageSize(vals[0]);
                                handleOptionChange('imageOptions.imageSize', vals[0]);
                              }}
                            />
                          </div>

                          <div className="space-y-3">
                            <div className="flex justify-between">
                              <Label>Logo-Abstand (Padding)</Label>
                              <span className="text-xs font-mono text-slate-500">{imageMargin}px</span>
                            </div>
                            <Slider 
                              value={[imageMargin]} 
                              min={0} 
                              max={20} 
                              step={1}
                              onValueChange={(vals) => {
                                setImageMargin(vals[0]);
                                handleOptionChange('imageOptions.margin', vals[0]);
                              }}
                            />
                            <p className="text-[10px] text-slate-400">Erzeugt einen sauberen weißen Rahmen um Ihr Foto.</p>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </AccordionContent>
                </Card>
              </AccordionItem>

              <AccordionItem value="export" className="border-none">
                <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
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
                              onValueChange={(vals) => setDownloadSize(vals[0])}
                            />
                          </div>
                    </div>
                  </AccordionContent>
                </Card>
              </AccordionItem>
            </Accordion>
          </div>

          {/* Right Column: Preview (Sticky) */}
          <div className="lg:col-span-5">
            <div className="sticky top-8 space-y-6">
              <Card className="border-none shadow-2xl shadow-slate-300/50 overflow-hidden bg-white">
                <CardHeader className="text-center border-b border-slate-50 relative">
                  <CardTitle className="text-xl">Live-Vorschau</CardTitle>
                  <CardDescription>Ihre Änderungen werden sofort übernommen.</CardDescription>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute right-4 top-4 text-slate-400 hover:text-primary transition-colors"
                    onClick={() => {
                      if (qrCode.current) qrCode.current.update(options);
                      if (miniQrCode.current) miniQrCode.current.update({...options, width: 150, height: 150});
                    }}
                    title="Vorschau aktualisieren"
                  >
                    <Settings2 className="w-4 h-4" />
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
                  
                  <div className="mt-12 w-full space-y-4">
                    <Button 
                      className="w-full h-14 text-lg font-semibold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                      onClick={onDownloadClick}
                    >
                      <Download className="w-5 h-5 mr-2" />
                      QR-Code herunterladen
                    </Button>
                    <p className="text-center text-xs text-slate-400">
                      Format: {fileExtension.toUpperCase()} • Größe: {downloadSize}px
                    </p>
                  </div>
                </CardContent>
              </Card>

              <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10">
                <h4 className="font-semibold text-primary mb-2 flex items-center gap-2">
                  <Layout className="w-4 h-4" />
                  Profi-Tipp
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Verwenden Sie für den Druck am besten das <strong>SVG-Format</strong>. 
                  Es lässt sich ohne Qualitätsverlust beliebig vergrößern.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <footer className="mt-24 py-12 border-t border-slate-200 text-center">
        <div className="flex justify-center gap-6 mb-4 text-sm text-slate-500">
          <button onClick={() => setShowPrivacy(true)} className="hover:text-primary transition-colors">Datenschutz</button>
          <button onClick={() => setShowPrivacy(true)} className="hover:text-primary transition-colors">Impressum & DSGVO</button>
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
            className="fixed bottom-6 left-6 right-6 md:left-auto md:right-12 md:w-96 z-50"
          >
            <Card className="border-none shadow-2xl bg-white/95 backdrop-blur-sm p-6">
              <div className="space-y-4">
                <h3 className="font-bold text-slate-900">Datenschutz-Hinweis</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Wir nutzen Google Analytics, um unsere Website zu verbessern. Es werden keine persönlichen Daten von Ihren QR-Codes auf unseren Servern gespeichert.
                </p>
                <div className="flex gap-3">
                  <Button onClick={acceptCookies} className="flex-1">Akzeptieren</Button>
                  <Button variant="outline" onClick={() => setCookiesAccepted(true)} className="flex-1">Nur Notwendige</Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Privacy Modal */}
      <AnimatePresence>
        {showPrivacy && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-8 md:p-12 relative"
            >
              <button 
                onClick={() => setShowPrivacy(false)}
                className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <Settings2 className="w-6 h-6 rotate-45" />
              </button>
              
              <div className="prose prose-slate max-w-none">
                <h2 className="text-3xl font-bold mb-6">Datenschutzerklärung & DSGVO</h2>
                <p className="text-slate-600 mb-4">
                  Der Schutz Ihrer Daten ist uns wichtig. Diese Website ist ein reines Client-Side-Tool.
                </p>
                
                <h3 className="text-xl font-semibold mt-8 mb-4">1. Datenverarbeitung</h3>
                <p className="text-slate-600 mb-4">
                  Alle QR-Codes werden direkt in Ihrem Browser generiert. Die von Ihnen eingegebenen Texte, URLs oder hochgeladenen Logos verlassen niemals Ihren Computer und werden nicht auf unseren Servern gespeichert.
                </p>

                <h3 className="text-xl font-semibold mt-8 mb-4">2. Google Analytics</h3>
                <p className="text-slate-600 mb-4">
                  Wir nutzen Google Analytics zur statistischen Auswertung der Websitenutzung. Dabei werden anonymisierte Daten über Ihren Browsertyp, Ihr Betriebssystem und die besuchten Seiten erhoben.
                </p>

                <h3 className="text-xl font-semibold mt-8 mb-4">3. Ihre Rechte</h3>
                <p className="text-slate-600 mb-4">
                  Sie haben das Recht auf Auskunft, Berichtigung oder Löschung Ihrer Daten. Da wir jedoch keine personenbezogenen Daten speichern, gibt es in der Regel keine Daten, die wir löschen könnten.
                </p>

                <div className="mt-12 pt-8 border-t border-slate-100 text-center">
                  <Button onClick={() => setShowPrivacy(false)}>Schließen</Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
