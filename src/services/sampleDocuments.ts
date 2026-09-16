import JSZip from 'jszip';

export interface SampleDoc {
  id: string;
  title: string;
  description: string;
  filename: string;
  create: () => Promise<Blob>;
}

const COMMON_CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

const COMMON_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

const COMMON_DOC_RELS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

const COMMON_STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
        <w:sz w:val="22"/>
        <w:color w:val="333333"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:pPr>
      <w:spacing w:before="240" w:after="120"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
      <w:b/>
      <w:sz w:val="36"/>
      <w:color w:val="1E3A8A"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:pPr>
      <w:spacing w:before="180" w:after="80"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>
      <w:b/>
      <w:sz w:val="28"/>
      <w:color w:val="2563EB"/>
    </w:rPr>
  </w:style>
</w:styles>`;

/**
 * Creates a valid OpenXML .docx file from XML body string
 */
async function buildDocxBlob(bodyXml: string): Promise<Blob> {
  const zip = new JSZip();

  zip.file('[Content_Types].xml', COMMON_CONTENT_TYPES);
  zip.folder('_rels')?.file('.rels', COMMON_RELS);
  
  const wordFolder = zip.folder('word');
  wordFolder?.file('styles.xml', COMMON_STYLES);
  wordFolder?.folder('_rels')?.file('document.xml.rels', COMMON_DOC_RELS);

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${bodyXml}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  wordFolder?.file('document.xml', documentXml);

  return await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  });
}

export const SAMPLE_DOCUMENTS: SampleDoc[] = [
  {
    id: 'project-report',
    title: 'Project Proposal & Report',
    description: 'Headings, styled text, bullet points, callout block, and tables',
    filename: 'Project_Proposal_Report.docx',
    create: async () => {
      const body = `
        <w:p>
          <w:pPr><w:pStyle w:val="Heading1"/><w:jc w:val="center"/></w:pPr>
          <w:r><w:t>Project Proposal: Privacy-First Analytics</w:t></w:r>
        </w:p>
        <w:p>
          <w:pPr><w:jc w:val="center"/><w:spacing w:after="240"/></w:pPr>
          <w:r><w:rPr><w:i/><w:color w:val="666666"/></w:rPr><w:t>Prepared by Engineering &amp; Data Security Team</w:t></w:r>
        </w:p>
        <w:p>
          <w:pPr><w:pStyle w:val="Heading2"/></w:pPr>
          <w:r><w:t>1. Executive Summary</w:t></w:r>
        </w:p>
        <w:p>
          <w:pPr><w:spacing w:after="160"/></w:pPr>
          <w:r>
            <w:t>This document demonstrates client-side Word to PDF document conversion. All document rendering, layout parsing, and PDF compilation take place </w:t>
          </w:r>
          <w:r><w:rPr><w:b/><w:color w:val="16A34A"/></w:rPr><w:t>100% locally inside the browser</w:t></w:r>
          <w:r><w:t>. No text, tables, or metadata ever leave the device.</w:t></w:r>
        </w:p>
        <w:p>
          <w:pPr><w:pStyle w:val="Heading2"/></w:pPr>
          <w:r><w:t>2. Key Architecture Pillars</w:t></w:r>
        </w:p>
        <w:p>
          <w:r><w:rPr><w:b/></w:rPr><w:t>• Zero-Server Architecture: </w:t></w:r>
          <w:r><w:t>All file processing uses in-memory WebAssembly and browser APIs.</w:t></w:r>
        </w:p>
        <w:p>
          <w:r><w:rPr><w:b/></w:rPr><w:t>• High Fidelity Formatting: </w:t></w:r>
          <w:r><w:t>Accurate font hierarchy, tables, styling, and multi-page preservation.</w:t></w:r>
        </w:p>
        <w:p>
          <w:r><w:rPr><w:b/></w:rPr><w:t>• Instant Download: </w:t></w:r>
          <w:r><w:t>Generated directly as a local Blob without network round-trips.</w:t></w:r>
        </w:p>
        <w:p>
          <w:pPr><w:pStyle w:val="Heading2"/></w:pPr>
          <w:r><w:t>3. Deliverables &amp; Schedule</w:t></w:r>
        </w:p>
        <w:tbl>
          <w:tblPr>
            <w:tblW w:w="9000" w:type="dxa"/>
            <w:tblBorders>
              <w:top w:val="single" w:sz="8" w:space="0" w:color="CCCCCC"/>
              <w:left w:val="none"/>
              <w:bottom w:val="single" w:sz="8" w:space="0" w:color="CCCCCC"/>
              <w:right w:val="none"/>
              <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E5E7EB"/>
              <w:insideV w:val="none"/>
            </w:tblBorders>
          </w:tblPr>
          <w:tr>
            <w:tc>
              <w:tcPr><w:tcW w:w="3000" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/></w:tcPr>
              <w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Phase</w:t></w:r></w:p>
            </w:tc>
            <w:tc>
              <w:tcPr><w:tcW w:w="3500" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/></w:tcPr>
              <w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Milestone</w:t></w:r></w:p>
            </w:tc>
            <w:tc>
              <w:tcPr><w:tcW w:w="2500" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/></w:tcPr>
              <w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Status</w:t></w:r></w:p>
            </w:tc>
          </w:tr>
          <w:tr>
            <w:tc>
              <w:tcPr><w:tcW w:w="3000" w:type="dxa"/></w:tcPr>
              <w:p><w:r><w:t>Phase 1</w:t></w:r></w:p>
            </w:tc>
            <w:tc>
              <w:tcPr><w:tcW w:w="3500" w:type="dxa"/></w:tcPr>
              <w:p><w:r><w:t>Client-Side Core Engine</w:t></w:r></w:p>
            </w:tc>
            <w:tc>
              <w:tcPr><w:tcW w:w="2500" w:type="dxa"/></w:tcPr>
              <w:p><w:r><w:rPr><w:color w:val="16A34A"/><w:b/></w:rPr><w:t>Completed</w:t></w:r></w:p>
            </w:tc>
          </w:tr>
          <w:tr>
            <w:tc>
              <w:tcPr><w:tcW w:w="3000" w:type="dxa"/></w:tcPr>
              <w:p><w:r><w:t>Phase 2</w:t></w:r></w:p>
            </w:tc>
            <w:tc>
              <w:tcPr><w:tcW w:w="3500" w:type="dxa"/></w:tcPr>
              <w:p><w:r><w:t>Minimal Modern UI &amp; Preview</w:t></w:r></w:p>
            </w:tc>
            <w:tc>
              <w:tcPr><w:tcW w:w="2500" w:type="dxa"/></w:tcPr>
              <w:p><w:r><w:rPr><w:color w:val="2563EB"/><w:b/></w:rPr><w:t>In Progress</w:t></w:r></w:p>
            </w:tc>
          </w:tr>
        </w:tbl>
      `;
      return await buildDocxBlob(body);
    }
  },
  {
    id: 'commercial-invoice',
    title: 'Commercial Business Invoice',
    description: 'Formatted financial invoice with items, billing table, tax & totals',
    filename: 'Commercial_Invoice_Sample.docx',
    create: async () => {
      const body = `
        <w:p>
          <w:pPr><w:pStyle w:val="Heading1"/></w:pPr>
          <w:r><w:t>INVOICE #INV-2026-09</w:t></w:r>
        </w:p>
        <w:p>
          <w:r><w:rPr><w:b/></w:rPr><w:t>Billed To: </w:t></w:r>
          <w:r><w:t>Acme Global Enterprises Inc.</w:t></w:r>
        </w:p>
        <w:p>
          <w:r><w:rPr><w:b/></w:rPr><w:t>Date: </w:t></w:r>
          <w:r><w:t>September 16, 2026</w:t></w:r>
        </w:p>
        <w:p>
          <w:r><w:rPr><w:b/></w:rPr><w:t>Payment Terms: </w:t></w:r>
          <w:r><w:t>Net 30 Days</w:t></w:r>
        </w:p>
        <w:p><w:pPr><w:spacing w:before="180"/></w:pPr></w:p>
        <w:tbl>
          <w:tblPr>
            <w:tblW w:w="9000" w:type="dxa"/>
            <w:tblBorders>
              <w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
              <w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/>
              <w:insideH w:val="single" w:sz="4" w:space="0" w:color="F1F5F9"/>
            </w:tblBorders>
          </w:tblPr>
          <w:tr>
            <w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="0F172A"/></w:tcPr><w:p><w:r><w:rPr><w:b/><w:color w:val="FFFFFF"/></w:rPr><w:t>Description</w:t></w:r></w:p></w:tc>
            <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="0F172A"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="FFFFFF"/></w:rPr><w:t>Qty</w:t></w:r></w:p></w:tc>
            <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="0F172A"/></w:tcPr><w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="FFFFFF"/></w:rPr><w:t>Rate</w:t></w:r></w:p></w:tc>
            <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="0F172A"/></w:tcPr><w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="FFFFFF"/></w:rPr><w:t>Amount</w:t></w:r></w:p></w:tc>
          </w:tr>
          <w:tr>
            <w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/></w:tcPr><w:p><w:r><w:t>Web Application Frontend Development</w:t></w:r></w:p></w:tc>
            <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:t>1</w:t></w:r></w:p></w:tc>
            <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:t>$2,400.00</w:t></w:r></w:p></w:tc>
            <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:t>$2,400.00</w:t></w:r></w:p></w:tc>
          </w:tr>
          <w:tr>
            <w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/></w:tcPr><w:p><w:r><w:t>Client-Side PDF Conversion Engine</w:t></w:r></w:p></w:tc>
            <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:t>1</w:t></w:r></w:p></w:tc>
            <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:t>$1,800.00</w:t></w:r></w:p></w:tc>
            <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:t>$1,800.00</w:t></w:r></w:p></w:tc>
          </w:tr>
          <w:tr>
            <w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/></w:tcPr><w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Total Due (USD)</w:t></w:r></w:p></w:tc>
            <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:t></w:t></w:p></w:tc>
            <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/></w:tcPr><w:p><w:t></w:t></w:p></w:tc>
            <w:tc><w:tcPr><w:tcW w:w="1500" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F8FAFC"/></w:tcPr><w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="1E3A8A"/></w:rPr><w:t>$4,200.00</w:t></w:r></w:p></w:tc>
          </w:tr>
        </w:tbl>
      `;
      return await buildDocxBlob(body);
    }
  },
  {
    id: 'multi-page-doc',
    title: 'Multi-Page Document with Page Break',
    description: 'Document spanning multiple distinct pages using explicit page break',
    filename: 'Multi_Page_Report.docx',
    create: async () => {
      const body = `
        <w:p>
          <w:pPr><w:pStyle w:val="Heading1"/><w:jc w:val="center"/></w:pPr>
          <w:r><w:t>Annual Privacy &amp; Security Review</w:t></w:r>
        </w:p>
        <w:p>
          <w:pPr><w:jc w:val="center"/><w:spacing w:after="400"/></w:pPr>
          <w:r><w:t>Volume 1 • Part A</w:t></w:r>
        </w:p>
        <w:p>
          <w:r><w:t>This is Page 1 of the multi-page document test. It tests the renderer's ability to recognize section boundaries and page break markers accurately.</w:t></w:r>
        </w:p>
        <w:p>
          <w:pPr><w:spacing w:before="240"/></w:pPr>
          <w:r><w:rPr><w:b/></w:rPr><w:t>Section 1: Local Browser Sandboxing</w:t></w:r>
        </w:p>
        <w:p>
          <w:r><w:t>Modern web browsers execute JavaScript within an isolated memory sandbox. By avoiding backend endpoints entirely, confidential files never traverse external routers or cloud infrastructure.</w:t></w:r>
        </w:p>
        <!-- Explicit Page Break -->
        <w:p>
          <w:r>
            <w:br w:type="page"/>
          </w:r>
        </w:p>
        <w:p>
          <w:pPr><w:pStyle w:val="Heading1"/></w:pPr>
          <w:r><w:t>Page 2: Verification Checklist</w:t></w:r>
        </w:p>
        <w:p>
          <w:r><w:t>This is Page 2, confirming that page breaks properly paginate into a separate PDF page.</w:t></w:r>
        </w:p>
        <w:p>
          <w:r><w:rPr><w:b/></w:rPr><w:t>• Network Verification: </w:t></w:r>
          <w:r><w:t>Zero document payload packets observed during conversion.</w:t></w:r>
        </w:p>
        <w:p>
          <w:r><w:rPr><w:b/></w:rPr><w:t>• Storage Verification: </w:t></w:r>
          <w:r><w:t>Local state cleared upon user session reset.</w:t></w:r>
        </w:p>
      `;
      return await buildDocxBlob(body);
    }
  }
];
