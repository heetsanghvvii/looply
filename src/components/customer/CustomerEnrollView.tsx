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
          Join {business.name} Loyalty
        </h1>
        <p className="text-xs text-[#6B7280]">
          {business.area}, Mumbai · {business.tagline}
        </p>
      </div>

      {/* Proposition Card */}
      <div className="p-4 rounded-2xl bg-[#141518] text-white space-y-2">
        <div className="text-[10px] font-mono text-[#D4FF00] uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          Member Reward Milestone
        </div>
        <div className="text-sm font-bold text-white">
          Collect {programme.stampsRequired} Stamps &rarr; {programme.rewardDescription}
        </div>
        <p className="text-[11px] text-neutral-400">
          Earn stamps at checkout. No mobile app download needed. Works with Apple Wallet.
        </p>
      </div>

      {/* Enrollment Form */}
      <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-white border border-[#E8E8E4] shadow-sm space-y-4 text-xs">
        <h2 className="font-semibold text-[#141518]">Create Your Digital Card</h2>

        <div className="space-y-1">
          <label className="font-medium text-[#141518]">Your Name</label>
          <input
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
            <label className="font-medium text-[#141518]">Phone Number (Optional)</label>
            <span className="text-[10px] text-[#9CA3AF]">For account recovery</span>
          </div>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98200 •••••"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none font-mono text-xs"
          />
        </div>

        <div className="p-3 rounded-xl bg-[#FBFBFA] border border-[#E8E8E4] flex items-start gap-2 text-[11px] text-[#6B7280]">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            We respect your privacy. You receive a unique, unguessable card URL. Your phone number is never shared publicly.
          </span>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 rounded-xl bg-[#141518] text-white hover:bg-black font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] cursor-pointer"
        >
          <span>Issue My Digital Pass</span>
          <ArrowRight className="w-4 h-4 text-[#D4FF00]" />
        </button>
      </form>

    </div>
  );
};
