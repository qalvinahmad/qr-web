# QR Code & Barcode Generator (qr-web)

> 🇮🇩 Aplikasi web untuk membuat QR code (warna & logo kustom) dan barcode (Code 128, EAN-13, UPC-A, Code 39) langsung di browser, lalu mengunduh atau menyalinnya.

A small client-side web app for generating QR codes and 1D barcodes. Everything runs in the browser — no backend, no data is sent anywhere (except fetching a logo image if you enter a logo URL).

**Live demo:** https://qalvinahmad.github.io/qr-web/

<p align="center">
  <img src="docs/showcase/promo.gif" alt="Walkthrough: typing a URL, changing colors and corner style, adding the logo, copying the QR code, then generating Code 128 and EAN-13 barcodes" width="800">
</p>

## Preview

| | | |
| :---: | :---: | :---: |
| <img src="docs/showcase/previews/preview-1.png" alt="QR code with custom colors, round corners and center logo" width="280"><br>QR code with logo | <img src="docs/showcase/previews/preview-2.png" alt="QR code with custom foreground and background colors" width="280"><br>Custom colors &amp; corners | <img src="docs/showcase/previews/preview-3.png" alt="Code 128 barcode for an invoice number" width="280"><br>Code 128 barcode |
| <img src="docs/showcase/previews/preview-4.png" alt="Barcode format picker showing Code 128, EAN-13, UPC and Code 39" width="280"><br>Barcode formats | <img src="docs/showcase/previews/preview-5.png" alt="EAN-13 barcode with automatically calculated check digit" width="280"><br>EAN-13 check digit | <img src="docs/showcase/previews/preview-6.png" alt="Inline validation error for an invalid EAN-13 input" width="280"><br>Input validation |

## Features

- **QR codes** (error-correction level H) for any text or URL
  - Custom foreground and background colors
  - Adjustable size (100–400 px) and square or rounded corners
  - Optional center logo, either uploaded from your device or loaded from an image URL, with adjustable logo size (10–30 %). A built-in default logo (`public/logo.svg`) is provided.
- **Barcodes** in Code 128, EAN-13, UPC-A and Code 39
  - Input validation per format with inline error messages
  - EAN-13 / UPC-A check digit is calculated automatically when you enter 12 / 11 digits, and verified when you enter the full number
  - Code 39 input is upper-cased and unsupported characters are removed
- **Export:** download QR codes as PNG and barcodes as SVG, or copy either one to the clipboard as a PNG image
- Responsive layout (works down to 320 px wide) with labelled, keyboard-accessible controls

> Logos loaded from a URL can only be exported/copied if the image host allows cross-origin (CORS) access. Otherwise the app shows a message asking you to upload the file instead.

## Screenshots

| Desktop | | Mobile (390 px) | | |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/showcase/screenshots/01-qr-generator.png" alt="Default QR code view on desktop" width="260"> | <img src="docs/showcase/screenshots/04-qr-copied.png" alt="QR code copied to the clipboard with a confirmation message" width="260"> | <img src="docs/showcase/screenshots/09-mobile-qr.png" alt="QR code generator on a phone" width="140"> | <img src="docs/showcase/screenshots/10-mobile-qr-logo-preview.png" alt="QR code with logo on a phone" width="140"> | <img src="docs/showcase/screenshots/11-mobile-barcode.png" alt="Code 128 barcode on a phone" width="140"> |

Screenshots and the walkthrough were captured from the production build (`npm run build` + `vite preview`) with fictional sample data. Full-resolution images and an MP4 version of the walkthrough are in the [showcase folder on Google Drive](https://drive.google.com/drive/folders/1y5v1InW-rUiuK_cmsBttDhfraaBUpnhc).

## Tech stack

- [React 18](https://react.dev) + TypeScript, built with [Vite 8](https://vitejs.dev)
- [Tailwind CSS 3](https://tailwindcss.com) with [shadcn/ui](https://ui.shadcn.com)-style components on [Radix UI](https://www.radix-ui.com) primitives
- [qrcode.react](https://github.com/zpao/qrcode.react) for QR codes, [JsBarcode](https://github.com/lindell/JsBarcode) for barcodes (lazy-loaded)
- [lucide-react](https://lucide.dev) icons
- [Vitest](https://vitest.dev) for unit tests, ESLint (typescript-eslint) for linting

## Getting started

Requires Node.js 20.19+ or 22.12+ (developed with Node 22) and npm.

```bash
npm install
npm run dev        # start the dev server at http://localhost:5173
```

### Scripts

| Command           | Description                                   |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Start the Vite dev server                     |
| `npm run build`   | Type-check (`tsc`) and build to `dist/`       |
| `npm run preview` | Serve the production build locally           |
| `npm run lint`    | Run ESLint (zero warnings allowed)            |
| `npm test`        | Run the Vitest unit tests (barcode validation)|

## Project structure

```
├── docs/showcase/              # Walkthrough GIF, preview images and screenshots for this README
├── index.html                  # HTML entry with SEO / Open Graph meta tags
├── public/                     # favicon.svg, default QR logo (logo.svg), robots.txt
├── src/
│   ├── App.tsx                 # The generator UI and export/copy logic
│   ├── main.tsx                # React entry point
│   ├── index.css, styles/      # Tailwind layers and theme CSS variables
│   ├── components/
│   │   ├── barcode-format-select.tsx  # Barcode format picker (lazy-loaded)
│   │   └── ui/                 # shadcn/ui components (button, card, select, slider, …)
│   └── lib/
│       ├── barcode.ts          # Barcode input validation + GS1 check digit
│       ├── barcode.test.ts     # Unit tests
│       └── utils.ts            # `cn()` class name helper
├── tailwind.config.js
├── vercel.json                 # Security headers (CSP etc.) and asset caching
└── vite.config.ts
```

## Deployment

The app is a static site on [GitHub Pages](https://pages.github.com). `.github/workflows/pages.yml` tests, builds and deploys every push to `main`. GitHub Pages cannot set response headers. On [Vercel](https://vercel.com), `vercel.json` adds security headers (Content-Security-Policy, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy) and long-term caching for hashed assets. Any static host that serves `dist/` will work.

## How it works

1. You type a text or a link. Everything after that happens in your browser.
2. For a QR code, the content is drawn on a canvas with the highest error correction, so the code can still be read with a logo in the middle.
3. For a barcode, the input is checked for the chosen format first. For EAN-13 and UPC-A, the check digit is calculated or verified. The barcode is then drawn as SVG.
4. Download saves the canvas as PNG or the barcode as SVG. Copy puts a PNG on the clipboard.

The only outside request is for a logo, when you enter its address.

## Documentation

- [Documentation](docs/README.md): features, platforms and how to try it
- [Changelog](CHANGELOG.md): what changed and when

## License

[MIT](LICENSE) © 2026 Alvin Ahmad (qalvinahmad)
