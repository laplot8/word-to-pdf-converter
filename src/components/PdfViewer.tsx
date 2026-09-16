import React, { useState } from 'react';
import { 
  ExternalLink, 
  Download, 
  Maximize2, 
  Minimize2, 
  ZoomIn, 
  ZoomOut, 
  ChevronLeft, 
  ChevronRight,
  Layers,
  FileCode
} from 'lucide-react';
import { ConversionResult } from '../services/docxConverter';

interface PdfViewerProps {
  result: ConversionResult;
}

export const PdfViewer: React.FC<PdfViewerProps> = ({ result }) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(100);
  const [viewMode, setViewMode] = useState<'visual' | 'iframe'>('visual');

  const totalPages = result.pageImages?.length || result.pageCount || 1;

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 20, 180));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 20, 60));
  };

  const handleResetZoom = () => {
    setZoom(100);
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden transition-all">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200/80 gap-2">
        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('visual')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'visual'
                  ? 'bg-white text-slate-800 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Document View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('iframe')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'iframe'
                  ? 'bg-white text-slate-800 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Native PDF</span>
            </button>
          </div>

          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700">
            {totalPages} {totalPages === 1 ? 'Page' : 'Pages'}
          </span>
        </div>

        {/* Center Page / Zoom controls for Visual View */}
        {viewMode === 'visual' && (
          <div className="flex items-center gap-1 sm:gap-2">
            {totalPages > 1 && (
              <div className="flex items-center gap-1 mr-2 text-xs font-medium text-slate-700">
                <button
                  type="button"
                  onClick={handlePrevPage}
                  disabled={currentPage === 0}
                  className="p-1 rounded hover:bg-slate-200/60 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                  title="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span>
                  {currentPage + 1} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages - 1}
                  className="p-1 rounded hover:bg-slate-200/60 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                  title="Next Page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= 60}
                className="p-1 text-slate-600 hover:bg-slate-200/60 rounded cursor-pointer disabled:opacity-30"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                className="text-[11px] font-mono font-medium px-1.5 py-0.5 rounded hover:bg-slate-200/60 text-slate-600 cursor-pointer"
                title="Reset Zoom"
              >
                {zoom}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= 180}
                className="p-1 text-slate-600 hover:bg-slate-200/60 rounded cursor-pointer disabled:opacity-30"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Right actions */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-md transition-colors cursor-pointer"
            title={isExpanded ? 'Collapse preview' : 'Expand preview'}
            aria-label={isExpanded ? 'Collapse preview height' : 'Expand preview height'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <a
            href={result.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-md transition-colors inline-flex items-center"
            title="Open in new browser tab"
            aria-label="Open PDF in new browser tab"
          >
            <ExternalLink className="w-4 h-4" />
          </a>

          <a
            href={result.pdfUrl}
            download={result.filename}
            className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors inline-flex items-center"
            title="Download PDF"
            aria-label="Download generated PDF"
          >
            <Download className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Main Preview Container */}
      <div
        className={`w-full bg-slate-200/60 overflow-auto p-4 flex justify-center items-start transition-all duration-300 ${
          isExpanded ? 'h-[800px]' : 'h-[520px]'
        }`}
      >
        {viewMode === 'visual' && result.pageImages && result.pageImages.length > 0 ? (
          <div className="flex flex-col items-center gap-6 py-2">
            {/* Display pages (either single page with pagination or all pages) */}
            {totalPages <= 3 ? (
              // Continuous scroll for up to 3 pages
              result.pageImages.map((imgSrc, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center transition-transform origin-top"
                  style={{ transform: `scale(${zoom / 100})` }}
                >
                  <div className="bg-white rounded-md shadow-lg border border-slate-300/80 overflow-hidden max-w-full">
                    <img
                      src={imgSrc}
                      alt={`Page ${index + 1} of converted PDF`}
                      className="max-w-full h-auto block select-none"
                    />
                  </div>
                  {totalPages > 1 && (
                    <span className="text-[11px] text-slate-500 mt-2 font-medium">
                      Page {index + 1} of {totalPages}
                    </span>
                  )}
                </div>
              ))
            ) : (
              // Paginated view for longer documents
              <div
                className="flex flex-col items-center transition-transform origin-top"
                style={{ transform: `scale(${zoom / 100})` }}
              >
                <div className="bg-white rounded-md shadow-lg border border-slate-300/80 overflow-hidden max-w-full">
                  <img
                    src={result.pageImages[currentPage]}
                    alt={`Page ${currentPage + 1} of converted PDF`}
                    className="max-w-full h-auto block select-none"
                  />
                </div>
                <span className="text-[11px] text-slate-500 mt-2 font-medium">
                  Page {currentPage + 1} of {totalPages}
                </span>
              </div>
            )}
          </div>
        ) : (
          <iframe
            src={`${result.pdfUrl}#toolbar=0&navpanes=0`}
            title={`PDF Preview for ${result.filename}`}
            className="w-full h-full border-0 rounded-lg bg-white shadow-xs"
          />
        )}
      </div>
    </div>
  );
};
