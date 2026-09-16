import React from 'react';
import { FileText, Shield, Info } from 'lucide-react';

interface HeaderProps {
  onOpenPrivacyModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenPrivacyModal }) => {
  return (
    <header className="w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-sm sticky top-0 z-30 transition-all">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-500/20">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-900 tracking-tight text-base sm:text-lg">
                Word to PDF
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/60">
                Local
              </span>
            </div>
            <p className="text-xs text-slate-500 hidden sm:block">Client-side document converter</p>
          </div>
        </div>

        {/* Privacy Callout & Info */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200/60">
            <Shield className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-medium text-slate-700">Files never leave your device</span>
          </div>

          <button
            type="button"
            onClick={onOpenPrivacyModal}
            className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs transition-colors cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            aria-label="View security and privacy architecture"
          >
            <Info className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden xs:inline">Security Info</span>
          </button>
        </div>
      </div>
    </header>
  );
};
