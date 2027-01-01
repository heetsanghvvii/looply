import React from 'react';
import { Info, RotateCcw } from 'lucide-react';

interface DemoBannerProps {
  onOpenAbout: () => void;
  onReset: () => void;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({ onOpenAbout, onReset }) => {
  return (
    <div className="bg-[#141518] text-white border-b border-neutral-800 text-[11px] py-2 px-4 print:hidden">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-2">
          <span className="w-2 h-2 mt-1 sm:mt-0 rounded-full bg-[#D4FF00] shrink-0" />
          <span className="text-neutral-300">
            <strong className="text-[#D4FF00] font-semibold">Demo.</strong>{' '}
            All businesses and customers are made up. Changes stay in this browser.
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onOpenAbout}
            className="text-neutral-300 hover:text-white flex items-center gap-1 transition-colors underline font-medium"
          >
            <Info className="w-3 h-3 text-[#D4FF00]" />
            About
          </button>
          <button
            onClick={onReset}
            className="text-neutral-300 hover:text-white flex items-center gap-1 transition-colors underline font-medium"
          >
            <RotateCcw className="w-3 h-3 text-[#D4FF00]" />
            Reset<span className="hidden sm:inline"> demo</span>
          </button>
        </div>
      </div>
    </div>
  );
};
