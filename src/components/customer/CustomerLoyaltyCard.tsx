import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { 
  Check, 
  Sparkles, 
  Share2, 
  Bookmark, 
  Clock, 
  MapPin, 
  Phone, 
  ShieldCheck, 
  ChevronRight, 
  Gift, 
  Coffee, 
  Scissors, 
  Cake, 
  Dumbbell, 
  Star,
  Download,
  Info
} from 'lucide-react';
import { Business, LoyaltyProgramme, Customer, CustomerMembership, LoyaltyTransaction } from '../../types/index.ts';
import { AppleWalletDiagnosticsModal } from '../wallet/AppleWalletDiagnosticsModal.tsx';

interface CustomerLoyaltyCardProps {
  business: Business;
  programme: LoyaltyProgramme;
  customer: Customer;
  membership: CustomerMembership;
  transactions: LoyaltyTransaction[];
  onOpenScanner?: () => void;
}

export const CustomerLoyaltyCard: React.FC<CustomerLoyaltyCardProps> = ({
  business,
  programme,
  customer,
  membership,
  transactions,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showHomePrompt, setShowHomePrompt] = useState(false);

  const stampsEarned = membership.currentStamps;
  const stampsRequired = programme.stampsRequired;
  const isRewardReady = stampsEarned >= stampsRequired;
  const progressPercent = Math.min(100, Math.round((stampsEarned / stampsRequired) * 100));

  const cardUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/?card=${customer.cardToken}` 
    : `https://looply.in/card/${customer.cardToken}`;

  // Generate dynamic crisp QR code
  useEffect(() => {
    QRCode.toDataURL(customer.cardToken, {
      width: 280,
      margin: 1,
      color: {
        dark: '#141518',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    }).then(setQrDataUrl).catch(console.error);
  }, [customer.cardToken]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(cardUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleWalletButtonClick = async () => {
    try {
      // First check config status on server
      const res = await fetch('/api/wallet/config-status');
      const data = await res.json();
      if (data.isConfigured) {
        // Direct download of genuine signed .pkpass
        window.location.href = `/api/wallet/passes/${customer.cardToken}/download`;
      } else {
        // Open diagnostic modal showing missing credentials & setup guide
        setShowWalletModal(true);
      }
    } catch {
      setShowWalletModal(true);
    }
  };

  const getIcon = () => {
    switch (programme.iconType) {
      case 'coffee': return <Coffee className="w-5 h-5" />;
      case 'scissors': return <Scissors className="w-5 h-5" />;
      case 'cake': return <Cake className="w-5 h-5" />;
      case 'dumbbell': return <Dumbbell className="w-5 h-5" />;
      default: return <Gift className="w-5 h-5" />;
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4 pb-12 animate-in fade-in duration-300">
      
      {/* Home Screen Pin Banner (Mobile Web Pass) */}
      {showHomePrompt && (
        <div className="p-3.5 bg-white border border-[#E8E8E4] rounded-2xl shadow-sm flex items-start justify-between gap-3 text-xs">
          <div className="space-y-1">
            <span className="font-semibold text-[#141518] flex items-center gap-1.5">
              <Bookmark className="w-4 h-4 text-[#D4FF00] fill-black" />
              Save to your Phone's Home Screen
            </span>
            <p className="text-[#6B7280]">
              In Safari, tap the <strong>Share</strong> button at bottom, then choose <strong>"Add to Home Screen"</strong> for instant 1-tap counter access without an app download.
            </p>
          </div>
          <button 
            onClick={() => setShowHomePrompt(false)} 
            className="text-[#9CA3AF] hover:text-[#141518] p-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* =========================================================================
          THE LUXURY DIGITAL LOYALTY CARD (Apple Wallet / Titanium Card Feel)
          ========================================================================= */}
      <div className="relative rounded-3xl bg-[#141518] text-white p-6 shadow-2xl border border-neutral-800 overflow-hidden">
        
        {/* Subtle Ambient Glow and Geometric Notch */}
        <div className="absolute top-0 right-0 w-44 h-44 bg-[#D4FF00]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/5 rounded-full blur-2xl pointer-events-none" />

        {/* Card Header: Business Identity & Monogram */}
        <div className="relative z-10 flex items-start justify-between gap-3 mb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono tracking-widest uppercase text-[#D4FF00]">
                Digital Loyalty Pass
              </span>
              <span className="text-neutral-500">·</span>
              <span className="text-[10px] text-neutral-400 font-medium">
                {business.area}, Mumbai
              </span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white leading-tight">
              {business.name}
            </h1>
            <p className="text-xs text-neutral-400 line-clamp-1">
              {programme.name}
            </p>
          </div>

          <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-700/80 flex items-center justify-center text-[#D4FF00] font-bold text-lg shadow-inner shrink-0">
            {business.logoInitial || 'L'}
          </div>
        </div>

        {/* Reward Target & Progress Bar */}
        <div className="relative z-10 p-4 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-3 mb-6">
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-400 flex items-center gap-1.5 font-medium">
              {getIcon()}
              Next Reward Goal
            </span>
            <span className="font-mono text-sm font-bold text-[#D4FF00] tabular-nums">
              {stampsEarned} / {stampsRequired} stamps
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2.5 rounded-full bg-neutral-800 overflow-hidden p-0.5">
            <div 
              className="h-full rounded-full bg-[#D4FF00] transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="text-xs font-semibold text-white flex items-center justify-between">
            <span className="truncate">{programme.rewardDescription}</span>
            {isRewardReady && (
              <span className="shrink-0 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#D4FF00] text-black">
                Reward Ready!
              </span>
            )}
          </div>
        </div>

        {/* Visual Stamp Grid */}
        <div className="relative z-10 mb-6">
          <div className="flex items-center justify-between text-[11px] text-neutral-400 uppercase font-mono tracking-wider mb-2.5">
            <span>Stamp Collection Grid</span>
            <span>{stampsRequired - stampsEarned > 0 ? `${stampsRequired - stampsEarned} more needed` : 'Unlocked!'}</span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
            {Array.from({ length: stampsRequired }).map((_, index) => {
              const isFilled = index < stampsEarned;
              const isNext = index === stampsEarned;

              return (
                <div
                  key={index}
                  className={`relative aspect-square rounded-xl flex items-center justify-center border transition-all duration-300 ${
                    isFilled
                      ? 'bg-[#D4FF00] border-[#D4FF00] text-black shadow-md shadow-[#D4FF00]/10'
                      : isNext
                      ? 'bg-neutral-800/80 border-dashed border-[#D4FF00]/60 text-[#D4FF00]'
                      : 'bg-neutral-900/50 border-neutral-800 text-neutral-600'
                  }`}
                >
                  {isFilled ? (
                    <div className="flex flex-col items-center justify-center scale-100 animate-in zoom-in-75 duration-200">
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span className="text-[9px] font-mono font-bold">{index + 1}</span>
                    </div>
                  ) : isNext ? (
                    <div className="text-center font-mono">
                      <span className="text-xs font-bold animate-pulse">{index + 1}</span>
                    </div>
                  ) : (
                    <span className="text-xs font-mono">{index + 1}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Reward Unlocked Callout Banner */}
        {isRewardReady && (
          <div className="relative z-10 mb-6 p-4 rounded-2xl bg-gradient-to-r from-[#D4FF00] to-[#b3e600] text-black shadow-lg animate-in slide-in-from-bottom duration-300">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-black text-[#D4FF00] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="space-y-0.5 flex-1">
                <div className="text-xs font-black uppercase tracking-wider">
                  Complimentary Reward Unlocked
                </div>
                <p className="text-xs font-medium leading-snug">
                  Show this card to the barista or stylist at the counter to redeem your <strong>{programme.rewardDescription}</strong>!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Customer Identifier & Counter QR Box */}
        <div className="relative z-10 p-5 rounded-2xl bg-white text-[#141518] shadow-inner text-center space-y-3">
          <div className="flex items-center justify-between text-xs border-b border-neutral-100 pb-2">
            <span className="text-neutral-500 font-medium">Customer Member</span>
            <span className="font-semibold text-[#141518]">{customer.displayName}</span>
          </div>

          {/* QR Code */}
          <div className="flex justify-center py-1">
            {qrDataUrl ? (
              <img 
                src={qrDataUrl} 
                alt={`Loyalty QR Code for ${customer.cardToken}`} 
                className="w-48 h-48 rounded-xl border border-neutral-200 p-2 shadow-sm bg-white"
              />
            ) : (
              <div className="w-48 h-48 rounded-xl bg-neutral-100 animate-pulse" />
            )}
          </div>

          {/* Token display */}
          <div className="space-y-1">
            <div className="text-[11px] text-neutral-400 font-mono tracking-wide uppercase">
              Secure Member Token
            </div>
            <div className="font-mono text-base font-bold tracking-widest text-[#141518] select-all">
              {customer.cardToken}
            </div>
            <p className="text-[11px] text-neutral-500">
              Cashier scans this code to award stamps or verify rewards
            </p>
          </div>
        </div>

        {/* Card Footer */}
        <div className="relative z-10 mt-5 pt-4 border-t border-neutral-800 flex items-center justify-between text-[11px] text-neutral-400">
          <span>Member since {new Date(customer.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
          <span className="font-mono tabular-nums text-neutral-300">{membership.totalLifetimeStamps} Lifetime Stamps</span>
        </div>

      </div>

      {/* =========================================================================
          ACTIONS STRIP: APPLE WALLET, SAVE TO HOME, SHARE
          ========================================================================= */}
      <div className="space-y-2.5">
        
        {/* Official Style Add to Apple Wallet Button */}
        <button
          onClick={handleWalletButtonClick}
          className="w-full h-13 rounded-2xl bg-[#000000] text-white hover:bg-neutral-900 border border-neutral-800 flex items-center justify-center gap-3 shadow-lg active:scale-[0.99] transition-all px-4 cursor-pointer"
        >
          {/* Apple Wallet Icon Mark */}
          <div className="w-6 h-6 flex items-center justify-center">
            <svg className="w-5 h-5 fill-current text-white" viewBox="0 0 170 170">
              <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.08-7.77-7.93-12.23-14.54-6.3-9.27-11.3-20.08-14.99-32.42-3.7-12.35-5.54-23.77-5.54-34.28 0-14.77 3.73-26.78 11.19-36.03 7.46-9.25 16.76-13.97 27.91-14.15 4.35 0 9.28 1.15 14.79 3.44 5.51 2.3 9.4 3.51 11.66 3.65 1.77-.24 5.76-1.5 11.96-3.78 6.2-2.28 11.25-3.32 15.15-3.12 11.45.58 20.67 4.7 27.67 12.35-9.87 5.96-14.7 14.17-14.49 24.64.21 8.27 3.36 15.34 9.46 21.2 6.1 5.86 13.41 9.24 21.94 10.15-2.29 7.02-5.1 14.37-8.43 22.04zM119.22 33.55c0-6.84 2.5-13.3 7.51-19.38 5.01-6.08 11.28-10.22 18.82-12.42.54 3.01.81 5.9.81 8.68 0 6.64-2.58 13.16-7.75 19.57-5.17 6.4-11.41 10.36-18.72 11.87-.27-2.6-.67-5.38-.67-8.32z" />
            </svg>
          </div>
          <span className="text-sm font-semibold tracking-wide">
            Add to Apple Wallet
          </span>
          <span className="text-[10px] text-neutral-400 bg-neutral-800 px-2 py-0.5 rounded font-mono">
            .pkpass
          </span>
        </button>

        {/* Secondary Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={handleCopyLink}
            className="py-2.5 px-3 rounded-xl bg-white border border-[#E8E8E4] hover:bg-[#F6F6F4] text-xs font-semibold text-[#141518] flex items-center justify-center gap-1.5 transition-colors"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            {copiedLink ? 'Card Link Copied!' : 'Copy Card Link'}
          </button>

          <button
            onClick={() => setShowHomePrompt(true)}
            className="py-2.5 px-3 rounded-xl bg-white border border-[#E8E8E4] hover:bg-[#F6F6F4] text-xs font-semibold text-[#141518] flex items-center justify-center gap-1.5 transition-colors"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#141518]" />
            Add to Phone
          </button>
        </div>

      </div>

      {/* Outlet Details & Terms */}
      <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-3 text-xs">
        <div className="font-semibold text-[#141518] flex items-center justify-between border-b border-[#E8E8E4] pb-2">
          <span>Outlet &amp; Programme Details</span>
          <span className="text-[11px] text-[#6B7280] font-normal">{business.city}</span>
        </div>

        <div className="space-y-2 text-[#4B5563]">
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#141518] shrink-0 mt-0.5" />
            <span>{business.address}, {business.area}</span>
          </div>
          {business.phone && (
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#141518] shrink-0" />
              <span>{business.phone}</span>
            </div>
          )}
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
            <span>Stamps are verified atomically by verified staff at checkout. No app download needed.</span>
          </div>
        </div>
      </div>

      {/* Chronological Visit Ledger for Customer */}
      <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-3 text-xs">
        <div className="font-semibold text-[#141518] flex items-center justify-between border-b border-[#E8E8E4] pb-2">
          <span>Your Activity History</span>
          <span className="text-[11px] text-[#6B7280] font-mono tabular-nums">{transactions.length} entries</span>
        </div>

        {transactions.length === 0 ? (
          <div className="py-6 text-center text-[#9CA3AF] text-xs">
            No stamps recorded yet. Present your card at checkout to start earning!
          </div>
        ) : (
          <div className="space-y-2 divide-y divide-[#F6F6F4]">
            {transactions.slice(0, 5).map((tx) => (
              <div key={tx.id} className="pt-2 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="font-semibold text-[#141518] flex items-center gap-1.5">
                    {tx.type === 'reward_redeemed' ? (
                      <span className="text-amber-700">Reward Redeemed</span>
                    ) : (
                      <span className="text-emerald-700">+1 Stamp Earned</span>
                    )}
                    <span className="text-[10px] text-[#9CA3AF]">by {tx.staffName}</span>
                  </div>
                  <p className="text-[11px] text-[#6B7280] line-clamp-1">{tx.notes}</p>
                </div>
                <div className="text-right">
                  <div className="font-mono text-xs font-bold text-[#141518]">
                    {tx.stampChange > 0 ? `+${tx.stampChange}` : tx.stampChange}
                  </div>
                  <div className="text-[10px] text-[#9CA3AF]">
                    {new Date(tx.timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Apple Wallet Diagnostics Modal */}
      <AppleWalletDiagnosticsModal
        isOpen={showWalletModal}
        onClose={() => setShowWalletModal(false)}
        cardToken={customer.cardToken}
      />

    </div>
  );
};
