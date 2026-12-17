# QR Code & Barcode Generator (qr-web)

> 🇮🇩 Aplikasi web untuk membuat QR code (warna & logo kustom) dan barcode (Code 128, EAN-13, UPC-A, Code 39) langsung di browser, lalu mengunduh atau menyalinnya.

A small client-side web app for generating QR codes and 1D barcodes. Everything runs in the browser — no backend, no data is sent anywhere (except fetching a logo image if you enter a logo URL).

**Live demo:** https://qr-web-nine.vercel.app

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
├── index.html                  # HTML entry with SEO / Open Graph meta tags
├── public/                     # favicon.svg, default QR logo (logo.svg), robots.txt
├── src/
│   ├── App.tsx                 # The generator UI and export/copy logic
│   ├── main.tsx                # React entry point
│   ├── index.css, styles/      # Tailwind layers and theme CSS variables
│   ├── components/
│   │   ├── barcode-format-select.tsx  # Barcode format picker (lazy-loaded)
│   │   ├── theme-provider.tsx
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

The app is a static site deployed on [Vercel](https://vercel.com): framework preset **Vite**, build command `npm run build`, output directory `dist`. `vercel.json` adds security headers (Content-Security-Policy, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy) and long-term caching for hashed assets. Any static host that serves `dist/` will work.

## License

[MIT](LICENSE) © 2026 Alvin Ahmad (qalvinahmad)
