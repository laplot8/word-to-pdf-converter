import React from 'react';
import { ShieldCheck, Lock } from 'lucide-react';

interface FooterProps {
  onOpenPrivacyModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenPrivacyModal }) => {
  return (
    <footer className="w-full border-t border-slate-200/80 bg-white/60 py-8 px-4 text-center mt-auto">
      <div className="max-w-4xl mx-auto space-y-3">
        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-700">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>100% browser based. Your files are never uploaded.</span>
        </div>

        <p className="text-xs text-slate-500 max-w-xl mx-auto leading-relaxed">
          Your document never leaves your device. All OpenXML parsing, DOM rendering, and PDF generation happen locally inside your browser memory.
        </p>

        <div className="pt-2 flex items-center justify-center gap-4 text-xs text-slate-400">
          <button
            type="button"
            onClick={onOpenPrivacyModal}
            className="hover:text-blue-600 transition-colors flex items-center gap-1 cursor-pointer font-medium"
          >
            <Lock className="w-3 h-3 text-slate-400" />
            <span>Privacy Architecture &amp; Security Specs</span>
          </button>
          <span>•</span>
          <span>Zero Server Uploads Guaranteed</span>
        </div>
      </div>
    </footer>
  );
};
