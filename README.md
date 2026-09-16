# Word to PDF Converter (100% Client-Side & Private)

A clean, modern, privacy-first web application that converts Microsoft Word (`.docx`) documents to PDF directly inside the user's browser.

**Zero backend. Zero server uploads. Zero telemetry. 100% Client-Side.**

---

## Table of Contents

- [Core Principles & Privacy Architecture](#core-principles--privacy-architecture)
- [How In-Browser Word to PDF Conversion Works](#how-in-browser-word-to-pdf-conversion-works)
- [Formatting Preservation](#formatting-preservation)
- [Known Limitations & Technical Honesty](#known-limitations--technical-honesty)
- [Libraries Used](#libraries-used)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Development Server](#development-server)
  - [Production Build](#production-build)
  - [Running Automated Tests](#running-automated-tests)
- [Network Verification & Security Auditing](#network-verification--security-auditing)
- [Deployment](#deployment)

---

## Core Principles & Privacy Architecture

Most online document conversion utilities covertly upload confidential documents to remote cloud servers or third-party conversion APIs. This application was architected with a non-negotiable security requirement: **the uploaded file must NEVER leave the user's device.**

### Zero-Data Transmission Guarantee:
- **No Backend**: No Node/Express backend, no Python microservice, no cloud conversion API.
- **No Storage**: Files are never stored in databases, S3/GCS buckets, or disk.
- **No Third-Party Analytics**: Zero tracking pixels, telemetry, or third-party loggers that could inspect file contents or metadata.
- **Works 100% Offline**: Once the web application is loaded, you can disconnect your Wi-Fi or enable Airplane Mode, and documents will continue to convert with full functionality.
- **Automatic Memory Cleanup**: Local `blob:` URLs and in-memory ArrayBuffers are revoked and cleared when you reset or choose another document.

---

## How In-Browser Word to PDF Conversion Works

```
DOCX File (User Drop / Select)
  │
  ├── 1. Read locally using HTML5 File API -> ArrayBuffer
  │
  ├── 2. Client-side Validation (Extension, MIME, Zip PK signature, Size limit)
  │
  ├── 3. OpenXML Package Decompression (JSZip in browser RAM)
  │
  ├── 4. DOM Layout & Style Rendering (docx-preview renders section.docx pages)
  │      └── Resolves fonts, tables, headings, lists, margins, images, headers & footers
  │
  ├── 5. High-Resolution Page Rasterization (html2canvas captures DOM pages at 300 DPI)
  │
  ├── 6. Multi-Page PDF Assembly (jsPDF stitches pages matching exact dimensions)
  │
  └── 7. Output Local Blob -> Instant Preview & 1-Click Download
```

1. **Local File Ingestion**: The browser's standard `File` and `FileReader` APIs read the document as an in-memory `ArrayBuffer`.
2. **OpenXML Verification**: `.docx` files are ZIP archives adhering to ECMA-376 / ISO/IEC 29500 (Office Open XML). The app validates the ZIP magic header (`PK\x03\x04`).
3. **DOM Page Construction**: `docx-preview` parses `/word/document.xml`, `/word/styles.xml`, and relationship references, constructing paginated DOM nodes (`section.docx`) with accurate CSS styling, table layouts, and embedded images.
4. **Print Resolution Rendering**: Each page element is rendered to a canvas at 2x/300 DPI pixel ratio, preserving CSS styling, column widths, and typography.
5. **PDF Assembly**: `jsPDF` creates an ISO-standard PDF document, dynamically matching the width and height of each section (A4, US Letter, Landscape, or Custom), and embeds each high-resolution page.
6. **Blob URL Creation**: A standard browser `blob:http://...` URI is generated locally in memory.

---

## Formatting Preservation

The engine preserves:

- **Text & Paragraphs**: Normal paragraphs, line spacing, margins, indentation, paragraph spacing.
- **Typography & Headings**: Title, Subtitle, Heading 1, Heading 2, Heading 3, custom font families and sizes.
- **Character Formatting**: **Bold**, *Italic*, <u>Underline</u>, text colors, and highlights.
- **Lists**: Bulleted (unordered) lists and numbered (ordered) lists with proper indentation.
- **Tables**: Multi-column tables, cell borders, background shading/colors, cell padding, column widths, and text alignment within cells.
- **Images**: Inline and block images embedded in the document.
- **Multi-Page Layouts**: Automatic pagination, section dimensions, and explicit page breaks.
- **Alignments**: Left, centered, right-aligned, and justified text.

---

## Known Limitations & Technical Honesty

In accordance with strict technical honesty, no browser-only JavaScript library can guarantee 100% pixel-identical fidelity to Microsoft Word's desktop layout engine.

- **Legacy `.doc` Files (Word 97-2003)**:
  Legacy `.doc` files are proprietary binary OLE/CFBF containers. They cannot be converted reliably in pure client-side JavaScript without massive server-side binaries (such as headless LibreOffice). Rather than secretly sending files to a backend, this application **safely rejects `.doc` files** and instructs users to save them as modern `.docx`.
- **Complex VBA Macros**: Macros (`.docm`) are ignored; only document layout and text are processed.
- **Proprietary WordArt & 3D SmartArt**: Converted to basic shapes or text representations if unsupported by browser CSS.
- **Local System Fonts**: If a document uses non-standard fonts not installed on the user's operating system, the browser substitutes fallback fonts (e.g., Calibri -> sans-serif).

---

## Libraries Used

| Library | Version | Purpose |
| :--- | :--- | :--- |
| **React** | `^19.3.0` | UI component architecture and reactive application state |
| **Vite** | `^8.3.0` | Ultra-fast build tool, static bundler, and local development server |
| **Tailwind CSS** | `^4.3.3` | Modern, responsive, accessible utility styling |
| **docx-preview** | `^0.4.0` | Client-side OpenXML renderer that compiles DOCX to styled DOM pages |
| **jszip** | `^3.10.2` | In-browser ZIP decompressor for OpenXML packages |
| **jspdf** | `^4.2.1` | Client-side PDF generation, page stitching, and Blob export |
| **html2canvas** | `^1.4.1` | High-DPI DOM canvas rasterization engine |
| **lucide-react** | `^1.46.0` | Minimal, accessible SVG icons |
| **vitest** | `^5.0.1` | Fast unit and security validation test runner |

---

## Getting Started

### Prerequisites

- **Node.js**: v18.0.0 or later (Node v20+ or v24+ recommended)
- **npm**: v9.0.0 or later

### Installation

Clone or open the repository directory, then install dependencies:

```bash
npm install
```

### Development Server

To launch the local development server:

```bash
npm run dev
```

The application will be available at `http://127.0.0.1:3000` (or `http://localhost:5173`).

### Production Build

To compile a fully static, production-ready bundle:

```bash
npm run build
```

This compiles the static assets into the `dist/` folder:
- `dist/index.html`
- `dist/assets/*.css`
- `dist/assets/*.js`

You can preview the production build locally:

```bash
npm run preview
```

### Running Automated Tests

Run the automated validation and security test suite:

```bash
npm test
```

---

## Network Verification & Security Auditing

To independently verify the privacy and security claims:

1. Open the application in Google Chrome, Microsoft Edge, or Firefox.
2. Open DevTools (**F12** or **Ctrl+Shift+I** / **Cmd+Option+I**).
3. Navigate to the **Network** tab.
4. Filter by **Fetch/XHR**.
5. Upload any `.docx` file and click **Convert to PDF**.
6. **Observation**: Zero HTTP requests are triggered during the entire conversion process.
7. Disconnect your internet connection or turn off Wi-Fi. Notice that document conversion continues to function without interruption.

---

## Deployment

Because this application is 100% static and client-side, the compiled `dist/` directory can be deployed to any static host without a backend:

- **Cloudflare Pages**: `npx wrangler pages deploy dist`
- **Vercel**: Deploy as a static Vite project (`build command: npm run build`, `output: dist`)
- **Netlify**: Deploy as a static site (`publish: dist`)
- **GitHub Pages**: Serve from `gh-pages` branch or GitHub Actions
- **Local File / Intranet**: Can be hosted on any internal static file server or intranet kiosk.

---

## License

MIT License. Free for personal and commercial use.
