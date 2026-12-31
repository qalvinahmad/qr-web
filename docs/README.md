# QR generator documentation

QR generator is a small client-side web app for making QR codes and 1D barcodes. QR codes are generated from any text or URL at the highest error correction level, with custom colours, square or round corners, size and a centre logo from an upload or image URL. Barcodes come in Code 128, EAN-13, UPC-A and Code 39, with validation per format and an automatic check digit for EAN and UPC. QR codes download as PNG and barcodes as SVG, or either can be copied to the clipboard. Everything runs in the browser with no backend.

## Contents

- [Try it](#try-it)
- [Features](#features)
- [Platforms and technology](#platforms-and-technology)
- [Source code](#source-code)

## Try it

- Open the [live demo](https://qalvinahmad.github.io/qr-web/) in a browser.
- To install it yourself, follow the steps in the [README](../README.md).
- Watch the [promo video](https://drive.google.com/file/d/19sjTtfmv4UYLV4rVL1WbClOUXMcvBzPE/view).
- See the screenshots in the [README](../README.md).

## Features

- Generate QR codes (error correction level H) from any text or URL
- Customizable QR colors, square or round corners, size, and center logo (upload or image URL)
- Barcodes in Code 128, EAN-13, UPC-A and Code 39 with per-format validation and automatic EAN/UPC check digit
- Download QR as PNG and barcodes as SVG, or copy either to the clipboard; runs fully in the browser

## Platforms and technology

| | |
|---|---|
| Version | 1.1.0 |
| Category | Developer Tools |
| Platforms | Web |
| Built with | React, TypeScript, Vite, Tailwind CSS, shadcn, qrcode-react, jsbarcode |

## Source code

The source code is in this repository. [How it works](../README.md#how-it-works) explains the main steps.

Changes are listed in the [changelog](../CHANGELOG.md).
