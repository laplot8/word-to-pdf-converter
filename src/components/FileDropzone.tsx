import React, { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { UploadCloud, FileSpreadsheet, Sparkles, AlertTriangle } from 'lucide-react';
import { SAMPLE_DOCUMENTS, SampleDoc } from '../services/sampleDocuments';

interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  onSelectSample: (sample: SampleDoc) => void;
  disabled?: boolean;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  onFileSelect,
  onSelectSample,
  disabled = false
}) => {
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [dragError, setDragError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setIsDragOver(true);
    setDragError(null);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const processSelectedFile = (file: File) => {
    setDragError(null);
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.doc')) {
      setDragError(
        'Legacy .doc binary format cannot be securely converted client-side. Please re-save as modern .docx format.'
      );
      return;
    }
    if (!lower.endsWith('.docx')) {
      setDragError('Only Microsoft Word (.docx) files are supported.');
      return;
    }
    onFileSelect(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processSelectedFile(e.target.files[0]);
    }
    // Reset file input so selecting the same file again works
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileInput = () => {
    if (disabled) return;
    fileInputRef.current?.click();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerFileInput();
    }
  };

  return (
    <div className="w-full">
      {/* Drop Zone Area */}
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={triggerFileInput}
        onKeyDown={handleKeyDown}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        aria-label="Upload Microsoft Word DOCX document by dragging and dropping or clicking to browse"
        className={`relative w-full rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-all cursor-pointer focus:outline-hidden focus:ring-4 focus:ring-blue-500/20 ${
          isDragOver
            ? 'border-blue-500 bg-blue-50/60 scale-[1.008]'
            : 'border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50/50'
        } ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileInputChange}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        />

        <div className="flex flex-col items-center justify-center pointer-events-none">
          {/* Animated upload icon circle */}
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-transform duration-200 ${
              isDragOver
                ? 'bg-blue-600 text-white scale-110 shadow-lg shadow-blue-500/30'
                : 'bg-blue-50 text-blue-600 shadow-xs'
            }`}
          >
            <UploadCloud className="w-8 h-8" />
          </div>

          <h3 className="text-lg sm:text-xl font-semibold text-slate-800 tracking-tight">
            Drop your Word file here
          </h3>

          <p className="text-sm text-slate-500 mt-1 mb-4">
            or <span className="font-semibold text-blue-600 underline underline-offset-2">Choose File</span> from your computer
          </p>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100/80 border border-slate-200 text-xs font-medium text-slate-600">
            <span>Accepted format:</span>
            <span className="font-semibold text-slate-800">.DOCX</span>
            <span className="text-slate-400">•</span>
            <span>Up to 60MB</span>
          </div>
        </div>
      </div>

      {/* Drag error banner if invalid file dropped */}
      {dragError && (
        <div className="mt-3 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm rounded-xl flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <p className="font-medium leading-relaxed">{dragError}</p>
        </div>
      )}

      {/* Built-in Sample Documents for quick testing */}
      <div className="mt-6 pt-6 border-t border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            No document at hand? Try a sample:
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {SAMPLE_DOCUMENTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={disabled}
              onClick={(e) => {
                e.stopPropagation();
                onSelectSample(sample);
              }}
              className="text-left p-3 rounded-xl border border-slate-200/90 bg-white hover:bg-blue-50/40 hover:border-blue-300 transition-all group cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            >
              <div className="flex items-start gap-2">
                <FileSpreadsheet className="w-4 h-4 text-blue-600 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                <div>
                  <div className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 line-clamp-1">
                    {sample.title}
                  </div>
                  <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                    {sample.description}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
