import React from 'react';
import { 
  FileText, 
  Trash2, 
  ArrowRight, 
  Download, 
  RefreshCw, 
  CheckCircle2, 
  Eye, 
  AlertCircle,
  Loader2,
  ShieldCheck
} from 'lucide-react';
import { ConversionProgress, ConversionResult } from '../services/docxConverter';

interface ConversionCardProps {
  file: File;
  isConverting: boolean;
  progress: ConversionProgress | null;
  result: ConversionResult | null;
  error: string | null;
  onConvert: () => void;
  onRemove: () => void;
  onReset: () => void;
  onTogglePreview: () => void;
  isPreviewOpen: boolean;
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export const ConversionCard: React.FC<ConversionCardProps> = ({
  file,
  isConverting,
  progress,
  result,
  error,
  onConvert,
  onRemove,
  onReset,
  onTogglePreview,
  isPreviewOpen
}) => {
  const isCompleted = !!result;

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 transition-all">
      {/* File Info Bar */}
      <div className="flex items-start justify-between gap-4 pb-6 border-b border-slate-100">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm sm:text-base font-semibold text-slate-800 truncate" title={file.name}>
              {file.name}
            </h4>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
              <span>{formatBytes(file.size)}</span>
              <span>•</span>
              <span className="text-blue-600 font-medium uppercase">Word Document</span>
            </div>
          </div>
        </div>

        {!isConverting && !isCompleted && (
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove selected document"
            className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition-colors cursor-pointer"
            title="Remove file"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="my-6 p-4 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-700 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div className="text-sm">
            <h5 className="font-semibold text-rose-800">Conversion could not be completed</h5>
            <p className="mt-1 leading-relaxed text-rose-700">{error}</p>
            <div className="mt-3">
              <button
                type="button"
                onClick={onReset}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-100 text-rose-800 hover:bg-rose-200 transition-colors cursor-pointer"
              >
                Try another document
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Converting Progress state */}
      {isConverting && (
        <div className="my-6 py-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-2">
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
              <span>{progress?.message || 'Converting locally...'}</span>
            </div>
            <span className="font-semibold text-blue-600 tabular-nums">
              {progress?.percent ?? 0}%
            </span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${progress?.percent ?? 10}%` }}
              role="progressbar"
              aria-valuenow={progress?.percent ?? 0}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-xs text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Processing strictly in browser memory • Zero network requests</span>
          </div>
        </div>
      )}

      {/* Completed State Details */}
      {isCompleted && result && (
        <div className="my-6 p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-emerald-900">
                Conversion Successful!
              </div>
              <div className="text-xs text-emerald-700 mt-0.5">
                {result.pageCount} {result.pageCount === 1 ? 'Page' : 'Pages'} • {formatBytes(result.fileSize)} PDF generated
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
        {!isConverting && !isCompleted && !error && (
          <button
            type="button"
            onClick={onConvert}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer focus:outline-hidden focus:ring-4 focus:ring-blue-500/20"
          >
            <span>Convert to PDF</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}

        {isCompleted && result && (
          <>
            <a
              href={result.pdfUrl}
              download={result.filename}
              className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer focus:outline-hidden focus:ring-4 focus:ring-blue-500/20"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </a>

            <button
              type="button"
              onClick={onTogglePreview}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                isPreviewOpen
                  ? 'bg-slate-100 text-slate-800 border-slate-300'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Eye className="w-4 h-4 text-slate-500" />
              <span>{isPreviewOpen ? 'Hide Preview' : 'Preview PDF'}</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 text-sm font-medium transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-slate-400" />
              <span>Convert Another</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
