import React from 'react';
import { Info, ExternalLink, Key, Database, BookOpen } from 'lucide-react';

interface DemoBannerProps {
  onOpenWalletDiagnostics: () => void;
  onOpenDocs: () => void;
  isSupabaseLive: boolean;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({
  onOpenWalletDiagnostics,
  onOpenDocs,
  isSupabaseLive,
}) => {
  return (
    <div className="bg-[#141518] text-white border-b border-neutral-800 text-[11px] py-2 px-4">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#D4FF00] shrink-0" />
          <span className="font-semibold text-[#D4FF00]">Looply Mumbai Sandbox</span>
          <span className="text-neutral-400">·</span>
          <span className="text-neutral-300">
            {isSupabaseLive 
              ? 'Connected to live Supabase PostgreSQL' 
              : 'Interactive seed data mode (Bandra & Colaba cafes). Real Apple Wallet PassKit server active.'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenWalletDiagnostics}
            className="text-neutral-300 hover:text-white flex items-center gap-1 transition-colors underline font-medium"
          >
            <Key className="w-3 h-3 text-[#D4FF00]" />
            Apple Wallet Certificate Status
          </button>

          <button
            onClick={onOpenDocs}
            className="text-neutral-300 hover:text-white flex items-center gap-1 transition-colors underline font-medium"
          >
            <BookOpen className="w-3 h-3 text-[#D4FF00]" />
            Manual Setup Guide
          </button>
        </div>

      </div>
    </div>
  );
};
