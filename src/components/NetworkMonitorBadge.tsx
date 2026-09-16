import React, { useState, useEffect } from 'react';
import { ShieldCheck, Wifi, WifiOff } from 'lucide-react';

interface NetworkMonitorProps {
  onOpenPrivacyModal: () => void;
}

export const NetworkMonitorBadge: React.FC<NetworkMonitorProps> = ({ onOpenPrivacyModal }) => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs text-slate-600">
      <button
        onClick={onOpenPrivacyModal}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-100/70 transition-colors cursor-pointer font-medium"
        title="Click to view privacy architecture details"
      >
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
        <span>0 bytes sent to server • 100% Private</span>
      </button>

      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200/80">
        {isOnline ? (
          <>
            <Wifi className="w-3.5 h-3.5 text-slate-400" />
            <span>Browser-only Sandbox</span>
          </>
        ) : (
          <>
            <WifiOff className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-amber-700 font-medium">Offline Mode Active</span>
          </>
        )}
      </div>
    </div>
  );
};
