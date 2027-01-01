import React, { useState } from 'react';
import { Sparkles, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Business, LoyaltyProgramme } from '../../types/index.ts';
import { store } from '../../lib/store.ts';

interface CustomerEnrollViewProps {
  business: Business;
  programme: LoyaltyProgramme;
  onEnrolled: (cardToken: string) => void;
}

export const CustomerEnrollView: React.FC<CustomerEnrollViewProps> = ({
  business,
  programme,
  onEnrolled,
}) => {
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;

    setIsSubmitting(true);
    const newCustomer = store.enrollNewCustomer(
      business.id,
      programme.id,
      displayName.trim(),
      phone.trim() || undefined
    );

    setIsSubmitting(false);
    onEnrolled(newCustomer.cardToken);
  };

  return (
    <div className="max-w-md mx-auto py-6 px-4 space-y-6 animate-in fade-in">
      
      {/* Brand Intro Header */}
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-[#141518] text-[#D4FF00] font-bold text-xl flex items-center justify-center mx-auto shadow-lg">
          {business.logoInitial || 'L'}
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[#141518]">
          Get your {business.name} card
        </h1>
        <p className="text-xs text-[#6B7280]">
          {business.area}, Mumbai · {business.tagline}
        </p>
      </div>

      {/* Proposition Card */}
      <div className="p-4 rounded-2xl bg-[#141518] text-white space-y-2">
        <div className="text-[10px] font-mono text-[#D4FF00] uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          The reward
        </div>
        <div className="text-sm font-bold text-white">
          Collect {programme.stampsRequired} stamps: {programme.rewardDescription}
        </div>
        <p className="text-[11px] text-neutral-400">
          Opens in your phone's browser, on Android and iPhone. No app to install.
        </p>
      </div>

      {/* Enrollment Form */}
      <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-white border border-[#E8E8E4] shadow-sm space-y-4 text-xs">
        <h2 className="font-semibold text-[#141518]">Create your card</h2>

        <div className="space-y-1">
          <label htmlFor="join-name" className="font-medium text-[#141518]">Your name</label>
          <input
            id="join-name"
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g. Aarav Mehta"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none text-xs"
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label htmlFor="join-phone" className="font-medium text-[#141518]">Phone (optional)</label>
            <span className="text-[10px] text-[#9CA3AF]">To recover a lost card</span>
          </div>
          <input
            id="join-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 00000 00000"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none font-mono text-xs"
          />
        </div>

        <div className="p-3 rounded-xl bg-[#FBFBFA] border border-[#E8E8E4] flex items-start gap-2 text-[11px] text-[#6B7280]">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            Demo: what you type stays in this browser and is not sent anywhere. Please use a made-up name and number.
          </span>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 rounded-xl bg-[#141518] text-white hover:bg-black font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] cursor-pointer"
        >
          <span>Get my card</span>
          <ArrowRight className="w-4 h-4 text-[#D4FF00]" />
        </button>
      </form>

    </div>
  );
};
