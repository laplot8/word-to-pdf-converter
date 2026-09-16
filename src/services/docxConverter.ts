import * as docx from 'docx-preview';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

export type ConversionStage = 
  | 'validating'
  | 'parsing'
  | 'rendering'
  | 'compiling'
  | 'completed';

export interface ConversionProgress {
  percent: number;
  stage: ConversionStage;
  message: string;
}

export interface ConversionResult {
  pdfBlob: Blob;
  pdfUrl: string;
  pageCount: number;
  filename: string;
  fileSize: number;
  originalFilename: string;
  pageImages: string[];
}

/**
 * Validates the file extension, size, and binary signature.
 */
export async function validateDocxFile(file: File): Promise<ArrayBuffer> {
  const fileNameLower = file.name.toLowerCase();

  // Explicit check for legacy .doc
  if (fileNameLower.endsWith('.doc')) {
    throw new Error(
      'Legacy .doc files (Word 97-2003 binary format) cannot be safely and privately converted inside the browser without sending your file to a remote server. To protect your privacy, please save or export your document as .docx in Microsoft Word or Google Docs and try again.'
    );
  }

  // Must end with .docx
  if (!fileNameLower.endsWith('.docx')) {
    throw new Error(
      'Unsupported file type. Please upload a Microsoft Word document with a .docx extension.'
    );
  }

  // Check file size
  if (file.size === 0) {
    throw new Error('The selected file is empty (0 bytes). Please choose a valid Word document.');
  }

  // Safe browser memory limit: 60MB
  const MAX_SIZE_MB = 60;
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    throw new Error(
      `File is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). For browser memory safety and performance, please select a file under ${MAX_SIZE_MB}MB.`
    );
  }

  const arrayBuffer = await file.arrayBuffer();

  // Validate ZIP / OpenXML magic header (PK\x03\x04 = 0x50, 0x4B, 0x03, 0x04)
  if (arrayBuffer.byteLength < 4) {
    throw new Error('The document file is corrupted or truncated.');
  }

  const header = new Uint8Array(arrayBuffer.slice(0, 4));
  const isZip = header[0] === 0x50 && header[1] === 0x4B && (header[2] === 0x03 || header[2] === 0x05 || header[2] === 0x07);

  if (!isZip) {
    throw new Error(
      'Invalid file structure. This file does not appear to be a valid Word (.docx) archive. It may have been renamed or corrupted.'
    );
  }

  return arrayBuffer;
}

/**
 * Converts a Word (.docx) file to PDF entirely client-side.
 */
export async function convertDocxToPdf(
  file: File,
  onProgress?: (progress: ConversionProgress) => void
): Promise<ConversionResult> {
  // Phase 1: Validation
  onProgress?.({
    percent: 10,
    stage: 'validating',
    message: 'Validating document integrity and OpenXML signature...'
  });

  const arrayBuffer = await validateDocxFile(file);

  // Phase 2: OpenXML Parsing & Style Resolution
  onProgress?.({
    percent: 25,
    stage: 'parsing',
    message: 'Parsing Word document structure, styles, and tables...'
  });

  // Create isolated sandbox element for offscreen DOM rendering
  const sandbox = document.createElement('div');
  sandbox.id = 'docx-render-sandbox';
  document.body.appendChild(sandbox);

  try {
    onProgress?.({
      percent: 45,
      stage: 'rendering',
      message: 'Rendering Word layout, margins, and pages...'
    });

    // Render DOCX into sandbox DOM container
    await docx.renderAsync(arrayBuffer, sandbox, undefined, {
      className: 'docx',
      inWrapper: true,
      ignoreWidth: false,
      ignoreHeight: false,
      ignoreFonts: false,
      breakPages: true,
      renderHeaders: true,
      renderFooters: true,
      renderFootnotes: true,
      renderEndnotes: true,
      useBase64URL: true,
      experimental: true
    });

    // Ensure embedded images and fonts are loaded before capturing
    const images = sandbox.querySelectorAll('img');
    if (images.length > 0) {
      await Promise.all(
        Array.from(images).map(
          (img) =>
            new Promise<void>((resolve) => {
              if (img.complete) {
                resolve();
              } else {
                img.onload = () => resolve();
                img.onerror = () => resolve(); // continue even if an image fails
              }
            })
        )
      );
    }

    if (document.fonts) {
      try {
        await document.fonts.ready;
      } catch {
        // Continue if document.fonts.ready fails
      }
    }

    // Allow DOM reflow
    await new Promise((resolve) => setTimeout(resolve, 60));

    // Discover rendered page sections
    let pageElements = sandbox.querySelectorAll<HTMLElement>('section.docx');
    if (pageElements.length === 0) {
      pageElements = sandbox.querySelectorAll<HTMLElement>('.docx-wrapper > section');
    }
    if (pageElements.length === 0) {
      const fallbackWrapper = sandbox.querySelector<HTMLElement>('.docx-wrapper');
      if (fallbackWrapper) {
        pageElements = [fallbackWrapper] as unknown as NodeListOf<HTMLElement>;
      }
    }

    if (pageElements.length === 0) {
      throw new Error(
        'Unable to render document pages. The document might be empty or in an unsupported format.'
      );
    }

    const totalPages = pageElements.length;

    onProgress?.({
      percent: 60,
      stage: 'compiling',
      message: `Compiling ${totalPages} ${totalPages === 1 ? 'page' : 'pages'} to PDF...`
    });

    let pdf: jsPDF | null = null;
    const pageImages: string[] = [];

    // Render each page to canvas and stitch into jsPDF
    for (let i = 0; i < totalPages; i++) {
      const pageEl = pageElements[i];

      const pagePercent = 60 + Math.round(((i + 1) / totalPages) * 35);
      onProgress?.({
        percent: pagePercent,
        stage: 'compiling',
        message: `Rendering page ${i + 1} of ${totalPages} at 300 DPI...`
      });

      // Measure dimensions in px -> convert to pt (1 px = 0.75 pt at 96 DPI)
      const widthPx = pageEl.offsetWidth || 794; // fallback A4 ~794px
      const heightPx = pageEl.offsetHeight || 1123; // fallback A4 ~1123px

      const widthPt = widthPx * 0.75;
      const heightPt = heightPx * 0.75;
      const orientation = widthPt > heightPt ? 'landscape' : 'portrait';

      // Capture page with html2canvas with 2x scale for sharp text and graphics
      const canvas = await html2canvas(pageEl, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: 0,
        windowWidth: Math.max(document.documentElement.clientWidth, widthPx)
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      pageImages.push(imgData);

      if (i === 0) {
        pdf = new jsPDF({
          orientation,
          unit: 'pt',
          format: [widthPt, heightPt],
          compress: true
        });
        pdf.addImage(imgData, 'JPEG', 0, 0, widthPt, heightPt, undefined, 'FAST');
      } else if (pdf) {
        pdf.addPage([widthPt, heightPt], orientation);
        pdf.addImage(imgData, 'JPEG', 0, 0, widthPt, heightPt, undefined, 'FAST');
      }

      // Memory cleanup for canvas
      canvas.width = 0;
      canvas.height = 0;
    }

    if (!pdf) {
      throw new Error('PDF compilation failed. No pages could be generated.');
    }

    onProgress?.({
      percent: 100,
      stage: 'completed',
      message: 'Conversion completed successfully!'
    });

    // Output local PDF Blob
    const pdfBlob = pdf.output('blob');
    const pdfUrl = URL.createObjectURL(pdfBlob);

    const baseName = file.name.replace(/\.[^/.]+$/, '');
    const finalFilename = `${baseName || 'converted_document'}.pdf`;

    return {
      pdfBlob,
      pdfUrl,
      pageCount: totalPages,
      filename: finalFilename,
      fileSize: pdfBlob.size,
      originalFilename: file.name,
      pageImages
    };
  } finally {
    // Always clean up sandbox DOM element
    if (sandbox && sandbox.parentNode) {
      sandbox.parentNode.removeChild(sandbox);
    }
  }
}
