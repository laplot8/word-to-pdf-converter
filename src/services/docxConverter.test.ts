import { describe, it, expect } from 'vitest';
import { validateDocxFile } from './docxConverter';
import { SAMPLE_DOCUMENTS } from './sampleDocuments';
import { formatBytes } from '../components/ConversionCard';

describe('Document Validation & Security Suite', () => {
  it('rejects legacy .doc files with clear privacy-first explanation', async () => {
    const fakeDocFile = new File(['fake doc content'], 'old_resume.doc', {
      type: 'application/msword'
    });

    await expect(validateDocxFile(fakeDocFile)).rejects.toThrow(
      /Legacy \.doc files/i
    );
  });

  it('rejects unsupported extensions (e.g. .pdf, .txt, .xlsx)', async () => {
    const txtFile = new File(['hello'], 'document.txt', { type: 'text/plain' });
    await expect(validateDocxFile(txtFile)).rejects.toThrow(
      /Unsupported file type/i
    );

    const pdfFile = new File(['%PDF-1.4'], 'document.pdf', { type: 'application/pdf' });
    await expect(validateDocxFile(pdfFile)).rejects.toThrow(
      /Unsupported file type/i
    );
  });

  it('rejects empty (0 byte) files', async () => {
    const emptyFile = new File([], 'empty.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });

    await expect(validateDocxFile(emptyFile)).rejects.toThrow(
      /file is empty \(0 bytes\)/i
    );
  });

  it('rejects files exceeding memory safety limit', async () => {
    // Mock a 70MB file
    const largeBlob = {
      name: 'massive.docx',
      size: 75 * 1024 * 1024,
      arrayBuffer: async () => new ArrayBuffer(0)
    } as unknown as File;

    await expect(validateDocxFile(largeBlob)).rejects.toThrow(
      /File is too large/i
    );
  });

  it('rejects fake/corrupted .docx files without valid PK zip header', async () => {
    const fakeZip = new File(['NOT A REAL ZIP FILE CONTENT'], 'corrupted.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });

    await expect(validateDocxFile(fakeZip)).rejects.toThrow(
      /Invalid file structure/i
    );
  });

  it('successfully validates authentic OpenXML .docx samples', async () => {
    const sample = SAMPLE_DOCUMENTS[0];
    const blob = await sample.create();
    const validFile = new File([blob], sample.filename, {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });

    const buffer = await validateDocxFile(validFile);
    expect(buffer).toBeInstanceOf(ArrayBuffer);
    expect(buffer.byteLength).toBeGreaterThan(100);

    // Verify ZIP magic header
    const header = new Uint8Array(buffer.slice(0, 4));
    expect(header[0]).toBe(0x50); // 'P'
    expect(header[1]).toBe(0x4B); // 'K'
  });
});

describe('Utility & Formatting Verification', () => {
  it('formats byte sizes accurately', () => {
    expect(formatBytes(0)).toBe('0 Bytes');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(1048576)).toBe('1 MB');
    expect(formatBytes(5242880)).toBe('5 MB');
  });

  it('provides all required built-in sample documents', () => {
    expect(SAMPLE_DOCUMENTS.length).toBeGreaterThanOrEqual(3);
    const ids = SAMPLE_DOCUMENTS.map((s) => s.id);
    expect(ids).toContain('project-report');
    expect(ids).toContain('commercial-invoice');
    expect(ids).toContain('multi-page-doc');
  });
});
