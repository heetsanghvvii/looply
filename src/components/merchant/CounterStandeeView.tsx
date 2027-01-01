import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Printer, Download, Sparkles, Smartphone, Check, Coffee } from 'lucide-react';
import { joinLink } from '../../lib/links.ts';
import { Business, LoyaltyProgramme } from '../../types/index.ts';

interface CounterStandeeViewProps {
  business: Business;
  programme: LoyaltyProgramme;
}

export const CounterStandeeView: React.FC<CounterStandeeViewProps> = ({
  business,
  programme,
}) => {
  const [standeeQrUrl, setStandeeQrUrl] = useState('');

  const joinUrl = joinLink(business.id);

  useEffect(() => {
    QRCode.toDataURL(joinUrl, {
      width: 400,
      margin: 1,
      color: {
        dark: '#141518',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H',
    }).then(setStandeeQrUrl).catch(console.error);
  }, [joinUrl]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Action Header */}
      <div className="flex items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141518]">Counter QR poster</h1>
          <p className="text-xs text-[#6B7280]">
            Print this for the counter. Customers scan it to get their card.
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="shrink-0 px-4 py-2 text-xs font-semibold rounded-xl bg-[#141518] text-white hover:bg-black flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5 text-[#D4FF00]" />
          Print poster
        </button>
      </div>

      {/* =========================================================================
          THE PRINTABLE COUNTER POSTER (A5 / Table Tent Proportions)
          ========================================================================= */}
      <div className="p-8 sm:p-12 rounded-3xl bg-[#141518] text-white shadow-2xl border border-neutral-800 text-center space-y-8 relative overflow-hidden print:p-8 print:border-none print:shadow-none">
        
        {/* Glow */}
        <div className="absolute -top-16 -right-16 w-60 h-60 bg-[#D4FF00]/15 rounded-full blur-3xl pointer-events-none" />

        {/* Business Branding */}
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-[11px] font-mono uppercase tracking-wider text-[#D4FF00]">
            <Sparkles className="w-3.5 h-3.5" />
            Stamp card
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {business.name}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            {business.area}, Mumbai · {business.tagline}
          </p>
        </div>

        {/* The Reward Proposition */}
        <div className="p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-1 relative z-10 max-w-md mx-auto">
          <div className="text-xs font-mono uppercase tracking-wider text-[#D4FF00]">
            Collect {programme.stampsRequired} stamps
          </div>
          <div className="text-base sm:text-lg font-bold text-white">
            {programme.rewardDescription}
          </div>
          <p className="text-xs text-neutral-400">
            Ask for your stamp when you pay.
          </p>
        </div>

        {/* The Centerpiece QR Code */}
        <div className="relative z-10 flex flex-col items-center justify-center space-y-3">
          <div className="p-4 rounded-3xl bg-white shadow-xl">
            {standeeQrUrl ? (
              <img 
                src={standeeQrUrl} 
                alt="Scan to join Looply" 
                className="w-56 h-56 sm:w-64 sm:h-64 rounded-2xl"
              />
            ) : (
              <div className="w-56 h-56 rounded-2xl bg-neutral-100 animate-pulse" />
            )}
          </div>
          
          <div className="space-y-1">
            <div className="text-sm font-bold text-white tracking-wide">
              Scan with your phone camera
            </div>
            <div className="text-xs text-neutral-400 flex items-center justify-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-[#D4FF00]" />
              No app to install
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-4 border-t border-neutral-800/80 flex items-center justify-center gap-4 text-[11px] text-neutral-400">
          <span className="flex items-center gap-1">
            <Check className="w-3.5 h-3.5 text-[#D4FF00]" />
            Works on iPhone &amp; Android
          </span>
        </div>

      </div>

      <p className="text-xs text-[#6B7280] text-center leading-relaxed print:hidden">
        Scanning this opens the join page at{' '}
        <a href={joinUrl} className="underline break-all text-[#141518]">{joinUrl}</a>.
        In this demo, a card made on your phone stays on your phone.
      </p>

    </div>
  );
};
