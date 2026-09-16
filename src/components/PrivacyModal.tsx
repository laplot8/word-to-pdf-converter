import React, { useEffect } from 'react';
import { 
  X, 
  ShieldCheck, 
  Cpu, 
  WifiOff, 
  EyeOff, 
  CheckCircle, 
  AlertCircle,
  FileCode,
  Lock
} from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ isOpen, onClose }) => {
  // Close on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-modal-title"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 id="privacy-modal-title" className="text-base font-bold text-slate-800">
                Privacy Architecture &amp; Technical Details
              </h3>
              <p className="text-xs text-slate-500">How your documents stay 100% private</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-600 text-sm leading-relaxed">
          {/* Main Privacy Guarantee */}
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-950">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-emerald-900 text-sm">
                  Non-Negotiable Privacy Promise
                </h4>
                <p className="mt-1 text-xs sm:text-sm text-emerald-800 leading-normal">
                  Your document <strong>never leaves your device</strong>. Conversion happens locally inside your browser and no files, text, images, or metadata are ever uploaded to any server or third-party service.
                </p>
              </div>
            </div>
          </div>

          {/* How conversion works */}
          <div>
            <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-600" />
              How In-Browser Conversion Works
            </h4>
            <ol className="space-y-2.5 text-xs sm:text-sm list-decimal list-inside text-slate-600">
              <li>
                <strong className="text-slate-800">Local ArrayBuffer:</strong> When you pick a file, the browser reads its binary data directly into local RAM using the standard HTML5 File API.
              </li>
              <li>
                <strong className="text-slate-800">OpenXML Decompression:</strong> In-browser WebAssembly and JSZip inspect the internal XML schema (<code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">word/document.xml</code>) and styles.
              </li>
              <li>
                <strong className="text-slate-800">DOM Rendering:</strong> The OpenXML styling engine (<code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">docx-preview</code>) renders paragraphs, headings, tables, and images into an isolated sandboxed DOM container.
              </li>
              <li>
                <strong className="text-slate-800">High-Fidelity PDF Assembly:</strong> Each page is captured at print resolution and compiled into an official PDF container using <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">jsPDF</code>.
              </li>
              <li>
                <strong className="text-slate-800">Local Blob URL:</strong> A <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">blob:</code> URI is generated on your machine for instant download. Memory is freed upon session reset.
              </li>
            </ol>
          </div>

          {/* Verification Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60">
              <div className="flex items-center gap-2 font-semibold text-slate-800 text-xs sm:text-sm">
                <WifiOff className="w-4 h-4 text-indigo-600" />
                <span>Works 100% Offline</span>
              </div>
              <p className="text-xs text-slate-500 mt-1.5">
                Turn off your Wi-Fi or disconnect from the internet after opening this page. Word to PDF conversion will continue working normally.
              </p>
            </div>

            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60">
              <div className="flex items-center gap-2 font-semibold text-slate-800 text-xs sm:text-sm">
                <EyeOff className="w-4 h-4 text-emerald-600" />
                <span>Zero Network Traffic</span>
              </div>
              <p className="text-xs text-slate-500 mt-1.5">
                Verify with DevTools Network tab: no outbound requests contain document text, base64 strings, or generated PDF bytes.
              </p>
            </div>
          </div>

          {/* Supported Features vs Limitations */}
          <div className="pt-2 border-t border-slate-100">
            <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
              <FileCode className="w-4 h-4 text-blue-600" />
              Technical Honesty &amp; Formatting Fidelity
            </h4>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-800">Supported Elements:</strong> Headings, font styling (bold, italic, underline, colors, sizes), text alignments, bulleted and numbered lists, tables (borders, background shading, cell widths), embedded images, page margins, and explicit page breaks.
                </div>
              </div>

              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-800">Known Limitations:</strong> Complex VBA macros, proprietary WordArt 3D shapes, and legacy binary Word 97-2003 (<code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">.doc</code>) files are not supported client-side to ensure strict local privacy.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white font-medium text-xs sm:text-sm hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Got it, close
          </button>
        </div>
      </div>
    </div>
  );
};
