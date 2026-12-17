import { ThemeProvider } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { BARCODE_SAMPLES, normalizeBarcodeInput, type BarcodeFormat } from "@/lib/barcode";
import "@/styles/globals.css";
import { Barcode, Copy, Download, QrCode, Upload } from 'lucide-react';
import QRCode from 'qrcode.react';
import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';

// Barcode-only code (format picker + JsBarcode) is loaded on demand to keep the initial bundle small.
const BarcodeFormatSelect = lazy(() => import('@/components/barcode-format-select'));

type CodeType = 'qr' | 'barcode';
type CornerType = 'square' | 'round';

function App() {
  const [codeType, setCodeType] = useState<CodeType>('qr');
  const [text, setText] = useState('https://example.com');
  const [qrColor, setQrColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#dbdbdb');
  const [size, setSize] = useState(200);
  const [barcodeFormat, setBarcodeFormat] = useState<BarcodeFormat>('CODE128');
  const [includeImage, setIncludeImage] = useState(false);
  const [imageUrl, setImageUrl] = useState('https://cdn.dribbble.com/userupload/42711073/file/original-6706d98dad1996e93e1a65d7ee785458.png?resize=752x&vertical=center');
  const [imageSize, setImageSize] = useState(20); // percentage of QR code size
  const [cornerType, setCornerType] = useState<CornerType>('square');
  const [localImage, setLocalImage] = useState<string | null>(null);
  const [status, setStatus] = useState<{ kind: 'error' | 'success'; message: string } | null>(null);
  
  const barcodeRef = useRef<SVGSVGElement>(null);
  const qrRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getDefaultValue = (format: BarcodeFormat): string => {
    switch (format) {
      case 'EAN13':
      case 'UPC':
        return BARCODE_SAMPLES[format];
      default:
        return text;
    }
  };

  // Update the format change handler in the Select component
  const handleFormatChange = (value: BarcodeFormat) => {
    setBarcodeFormat(value);
    setText(getDefaultValue(value));
  };

  const barcodeInput = normalizeBarcodeInput(barcodeFormat, text);
  const barcodeValue = barcodeInput.ok ? barcodeInput.value : null;

  // Load logo URLs through CORS so the canvas stays exportable. If the host does not
  // allow cross-origin access, fall back to the raw URL (displayed, but not exportable).
  const [remoteLogoSrc, setRemoteLogoSrc] = useState<string>(imageUrl);
  useEffect(() => {
    if (!includeImage || localImage || !imageUrl) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(imageUrl, { mode: 'cors', signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        const reader = new FileReader();
        reader.onload = () => {
          if (!controller.signal.aborted) setRemoteLogoSrc(reader.result as string);
        };
        reader.readAsDataURL(blob);
      } catch {
        if (!controller.signal.aborted) setRemoteLogoSrc(imageUrl);
      }
    }, 300);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [imageUrl, includeImage, localImage]);

  // Clear stale export/copy messages when the code changes
  useEffect(() => {
    setStatus(null);
  }, [codeType, text, includeImage, localImage, imageUrl]);

  useEffect(() => {
    if (codeType !== 'barcode') return;
    let cancelled = false;
    import('jsbarcode')
      .then(({ default: JsBarcode }) => {
        const svg = barcodeRef.current;
        if (cancelled || !svg) return;
        // Clear previous barcode
        while (svg.firstChild) {
          svg.removeChild(svg.firstChild);
        }
        if (barcodeValue === null) return;
        JsBarcode(svg, barcodeValue, {
          format: barcodeFormat,
          width: 2,
          height: 100,
          displayValue: true,
          background: bgColor,
          lineColor: qrColor,
        });
      })
      .catch((error) => {
        console.error('Error generating barcode:', error);
      });
    return () => {
      cancelled = true;
    };
  }, [barcodeValue, barcodeFormat, qrColor, bgColor, codeType]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setLocalImage(result);
        setIncludeImage(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const getDataUrl = (element: SVGSVGElement | HTMLCanvasElement): string => {
    if (element instanceof HTMLCanvasElement) {
      return element.toDataURL('image/png');
    } else {
      // Convert SVG to data URL
      const svgData = new XMLSerializer().serializeToString(element);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      return URL.createObjectURL(svgBlob);
    }
  };

  const exportErrorMessage = (err: unknown): string =>
    err instanceof DOMException && err.name === 'SecurityError'
      ? 'This logo URL does not allow cross-origin use, so the image cannot be exported. Upload the logo file instead.'
      : 'Could not export the code. Please try again.';

  const downloadCode = () => {
    const element = codeType === 'qr' ? qrRef.current?.querySelector('canvas') : barcodeRef.current;
    if (!element || (codeType === 'barcode' && !barcodeInput.ok)) return;

    try {
      const dataUrl = getDataUrl(element);
      const link = document.createElement('a');
      // QR codes are exported from a canvas (PNG); barcodes are SVG.
      link.download = codeType === 'qr' ? 'qr-code.png' : 'barcode.svg';
      link.href = dataUrl;
      link.click();
      setStatus(null);

      // Cleanup object URL after the browser has started the download
      if (codeType === 'barcode') {
        setTimeout(() => URL.revokeObjectURL(dataUrl), 1000);
      }
    } catch (err) {
      setStatus({ kind: 'error', message: exportErrorMessage(err) });
    }
  };

  const writePngToClipboard = async (blob: Blob) => {
    await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
    setStatus({ kind: 'success', message: 'Copied to clipboard.' });
  };

  const copyToClipboard = async () => {
    const element = codeType === 'qr' ? qrRef.current?.querySelector('canvas') : barcodeRef.current;
    if (!element || (codeType === 'barcode' && !barcodeInput.ok)) return;

    try {
      if (element instanceof SVGSVGElement) {
        // Rasterize the SVG barcode to a PNG before copying
        const svgUrl = getDataUrl(element);
        const img = new window.Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = element.width.baseVal.value || img.naturalWidth;
          canvas.height = element.height.baseVal.value || img.naturalHeight;
          canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(svgUrl);
          canvas.toBlob((blob) => {
            if (!blob) return;
            writePngToClipboard(blob).catch(() => {
              setStatus({ kind: 'error', message: 'Clipboard access was denied by the browser.' });
            });
          }, 'image/png');
        };
        img.src = svgUrl;
      } else {
        const blob = await (await fetch(getDataUrl(element))).blob();
        await writePngToClipboard(blob);
      }
    } catch (err) {
      setStatus({
        kind: 'error',
        message: err instanceof DOMException && err.name === 'SecurityError'
          ? exportErrorMessage(err)
          : 'Clipboard access was denied by the browser.',
      });
    }
  };

  return (
    <ThemeProvider defaultTheme="light" storageKey="ui-theme">
      <main className="container mx-auto py-8 px-4">
        <Card className="w-full max-w-4xl mx-auto">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <CardTitle><h1>QR Code &amp; Barcode Generator</h1></CardTitle>
              <div className="flex gap-2">
                <Button
                  variant={codeType === 'qr' ? 'default' : 'secondary'}
                  aria-pressed={codeType === 'qr'}
                  onClick={() => setCodeType('qr')}
                  className="flex items-center gap-2"
                >
                  <QrCode className="h-4 w-4" /> QR Code
                </Button>
                <Button
                  variant={codeType === 'barcode' ? 'default' : 'secondary'}
                  aria-pressed={codeType === 'barcode'}
                  onClick={() => setCodeType('barcode')}
                  className="flex items-center gap-2"
                >
                  <Barcode className="h-4 w-4" /> Barcode
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="code-text">Text or URL</Label>
                  <Input
                    id="code-text"
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Enter text or URL"
                  />
                </div>

                {codeType === 'barcode' && (
                  <div className="space-y-2">
                    <Label htmlFor="barcode-format">Barcode Format</Label>
                    <Suspense fallback={<div className="h-10 w-full rounded-md border border-input bg-background" />}>
                      <BarcodeFormatSelect id="barcode-format" value={barcodeFormat} onChange={handleFormatChange} />
                    </Suspense>
                  </div>
                )}

                {codeType === 'qr' && (
                  <div className="space-y-2">
                    <Label id="corner-style-label">Corner Style</Label>
                    <div className="flex gap-4" role="group" aria-labelledby="corner-style-label">
                      <Button
                        variant={cornerType === 'square' ? 'default' : 'outline'}
                        aria-pressed={cornerType === 'square'}
                        onClick={() => setCornerType('square')}
                        className="flex-1"
                      >
                        Square
                      </Button>
                      <Button
                        variant={cornerType === 'round' ? 'default' : 'outline'}
                        aria-pressed={cornerType === 'round'}
                        onClick={() => setCornerType('round')}
                        className="flex-1"
                      >
                        Round
                      </Button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="code-color">Code Color</Label>
                    <div className="rounded-md border border-input overflow-hidden">
                      <Input
                        type="color"
                        id="code-color"
                        value={qrColor}
                        onChange={(e) => setQrColor(e.target.value)}
                        className="w-full h-10 cursor-pointer border-0"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bg-color">Background</Label>
                    <div className="rounded-md border border-input overflow-hidden">
                      <Input
                        type="color"
                        id="bg-color"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="w-full h-10 cursor-pointer border-0"
                      />
                    </div>
                  </div>
                </div>

                {codeType === 'qr' && (
                  <div className="grid gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="size">QR Code Size</Label>
                        <span className="w-12 rounded-md border border-transparent px-2 py-0.5 text-right text-sm text-muted-foreground hover:border-border">
                          {size}px
                        </span>
                      </div>
                      <Slider
                        id="size"
                        aria-label="QR code size"
                        max={400}
                        min={100}
                        step={1}
                        value={[size]}
                        onValueChange={(value) => setSize(value[0])}
                        className="[&_[role=slider]]:h-4 [&_[role=slider]]:w-4"
                      />
                    </div>
                  </div>
                )}

                {codeType === 'qr' && (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="include-logo"
                        checked={includeImage}
                        onCheckedChange={(checked) => setIncludeImage(checked as boolean)}
                      />
                      <Label htmlFor="include-logo">Include Logo</Label>
                    </div>

                    {includeImage && (
                      <div className="space-y-4">
                        <Button
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full"
                        >
                          <Upload className="w-4 h-4 mr-2" /> Upload Image
                        </Button>
                        <Input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          aria-label="Upload logo image"
                          tabIndex={-1}
                          className="hidden"
                        />
                        
                        {!localImage && (
                          <Input
                            type="text"
                            value={imageUrl}
                            onChange={(e) => setImageUrl(e.target.value)}
                            placeholder="Or enter image URL"
                            aria-label="Logo image URL"
                          />
                        )}
                        
                        {localImage && (
                          <div className="flex items-center gap-2">
                            <img src={localImage} alt="Uploaded logo" className="w-10 h-10 object-cover rounded" />
                            <Button
                              variant="destructive"
                              onClick={() => setLocalImage(null)}
                              size="sm"
                            >
                              Remove
                            </Button>
                          </div>
                        )}

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="logo-size">Logo Size</Label>
                            <span className="w-12 rounded-md border border-transparent px-2 py-0.5 text-right text-sm text-muted-foreground hover:border-border">
                              {imageSize}%
                            </span>
                          </div>
                          <Slider
                            id="logo-size"
                            aria-label="Logo size"
                            max={30}
                            min={10}
                            step={1}
                            value={[imageSize]}
                            onValueChange={(value) => setImageSize(value[0])}
                            className="[&_[role=slider]]:h-4 [&_[role=slider]]:w-4"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Card className="flex min-w-0 flex-col items-center justify-center p-4 sm:p-6">
                <div 
                  ref={qrRef} 
                  className="flex max-w-full items-center justify-center rounded-lg p-4"
                  style={{ backgroundColor: bgColor }}
                >
                  {codeType === 'qr' ? (
                    <QRCode
                      value={text}
                      size={size}
                      fgColor={qrColor}
                      bgColor={bgColor}
                      level="H"
                      imageSettings={includeImage ? {
                        src: localImage || remoteLogoSrc,
                        width: size * (imageSize / 100),
                        height: size * (imageSize / 100),
                        excavate: true,
                      } : undefined}
                      style={{
                        width: size,
                        maxWidth: '100%',
                        height: 'auto',
                        borderRadius: cornerType === 'round' ? '10px' : '0px',
                      }}
                    />
                  ) : (
                    <svg ref={barcodeRef} className={barcodeInput.ok ? 'h-auto max-w-full' : 'hidden'}></svg>
                  )}
                </div>

                {codeType === 'barcode' && !barcodeInput.ok && (
                  <p role="alert" className="mt-4 text-sm text-destructive">{barcodeInput.error}</p>
                )}

                <div className="flex gap-2 mt-6">
                  <Button
                    variant="default"
                    onClick={downloadCode}
                    className="flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" /> Download
                  </Button>
                  <Button
                    variant="outline"
                    onClick={copyToClipboard}
                    className="flex items-center gap-2"
                  >
                    <Copy className="h-4 w-4" /> Copy
                  </Button>
                </div>

                {status && (
                  <p
                    role={status.kind === 'error' ? 'alert' : 'status'}
                    className={`mt-4 text-sm text-center ${status.kind === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}
                  >
                    {status.message}
                  </p>
                )}
              </Card>
            </div>
          </CardContent>
        </Card>
      </main>
    </ThemeProvider>
  );
}

export default App;