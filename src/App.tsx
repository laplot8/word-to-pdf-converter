import { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { NetworkMonitorBadge } from './components/NetworkMonitorBadge';
import { FileDropzone } from './components/FileDropzone';
import { ConversionCard } from './components/ConversionCard';
import { PdfViewer } from './components/PdfViewer';
import { PrivacyModal } from './components/PrivacyModal';
import { Footer } from './components/Footer';
import { 
  convertDocxToPdf, 
  ConversionProgress, 
  ConversionResult 
} from './services/docxConverter';
import { SampleDoc } from './services/sampleDocuments';
import { ShieldCheck, Lock, Zap, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [progress, setProgress] = useState<ConversionProgress | null>(null);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(true);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState<boolean>(false);

  // Clean up object URLs to prevent memory leaks
  const cleanupResult = useCallback(() => {
    if (result?.pdfUrl) {
      URL.revokeObjectURL(result.pdfUrl);
    }
  }, [result]);

  useEffect(() => {
    return () => {
      cleanupResult();
    };
  }, [cleanupResult]);

  const handleFileSelect = (selectedFile: File) => {
    cleanupResult();
    setFile(selectedFile);
    setResult(null);
    setError(null);
    setProgress(null);
  };

  const handleSelectSample = async (sample: SampleDoc) => {
    try {
      const blob = await sample.create();
      const sampleFile = new File([blob], sample.filename, {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        lastModified: Date.now()
      });
      handleFileSelect(sampleFile);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not generate sample document.';
      setError(msg);
    }
  };

  const handleConvert = async () => {
    if (!file || isConverting) return;

    setIsConverting(true);
    setError(null);
    setProgress({
      percent: 5,
      stage: 'validating',
      message: 'Initializing conversion...'
    });

    try {
      const res = await convertDocxToPdf(file, (p) => {
        setProgress(p);
      });
      setResult(res);
      setIsPreviewOpen(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An unexpected error occurred during conversion.';
      setError(msg);
    } finally {
      setIsConverting(false);
    }
  };

  const handleRemove = () => {
    cleanupResult();
    setFile(null);
    setResult(null);
    setError(null);
    setProgress(null);
  };

  const handleReset = () => {
    handleRemove();
  };

  const togglePreview = () => {
    setIsPreviewOpen(!isPreviewOpen);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-800">
      {/* Navigation Header */}
      <Header onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col items-center">
        {/* Network & Offline Status Pill */}
        <div className="mb-6 sm:mb-8">
          <NetworkMonitorBadge onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)} />
        </div>

        {/* Hero Title & Subtitle */}
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Word to PDF
          </h1>
          <p className="mt-2.5 text-base sm:text-lg text-slate-500 leading-relaxed">
            Convert Word documents to PDF securely in your browser.
          </p>
        </div>

        {/* Primary Functional Card */}
        <div className="w-full max-w-2xl">
          {!file ? (
            <FileDropzone
              onFileSelect={handleFileSelect}
              onSelectSample={handleSelectSample}
              disabled={isConverting}
            />
          ) : (
            <div className="space-y-6">
              <ConversionCard
                file={file}
                isConverting={isConverting}
                progress={progress}
                result={result}
                error={error}
                onConvert={handleConvert}
                onRemove={handleRemove}
                onReset={handleReset}
                onTogglePreview={togglePreview}
                isPreviewOpen={isPreviewOpen}
              />

              {/* PDF Preview when available */}
              {result && isPreviewOpen && (
                <PdfViewer result={result} />
              )}
            </div>
          )}
        </div>

        {/* Feature Highlights / Privacy Pillars Grid */}
        <div className="w-full max-w-2xl mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2.5">
              <Lock className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              100% Client-Side
            </h4>
            <p className="text-xs text-slate-500 mt-1 leading-normal">
              Your file never leaves your browser. Zero backend servers and zero telemetry.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-2.5">
              <Zap className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Instant Processing
            </h4>
            <p className="text-xs text-slate-500 mt-1 leading-normal">
              No upload queues or remote waiting. Local WebAssembly processes your files in seconds.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2.5">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Formatting Fidelity
            </h4>
            <p className="text-xs text-slate-500 mt-1 leading-normal">
              Preserves styles, tables, headings, lists, margins, and page breaks cleanly.
            </p>
          </div>
        </div>

        {/* Privacy Note Banner */}
        <div className="w-full max-w-2xl mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p>
            <strong>Technical Privacy Guarantee:</strong> Your document never leaves your device. Conversion happens locally in your browser and no files are uploaded to our servers.
          </p>
        </div>
      </main>

      {/* Footer */}
      <Footer onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)} />

      {/* Privacy & Architecture Modal */}
      <PrivacyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />
    </div>
  );
}
