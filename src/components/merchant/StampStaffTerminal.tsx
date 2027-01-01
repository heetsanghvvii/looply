import React, { useState } from 'react';
import { 
  QrCode, 
  Search, 
  CheckCircle2, 
  Sparkles, 
  AlertCircle, 
  User, 
  Plus, 
  Award, 
  Gift, 
  ArrowRight,
  ShieldAlert,
  Clock,
  RotateCcw
} from 'lucide-react';
import { Business, LoyaltyProgramme, Customer, StaffMember } from '../../types/index.ts';
import { store } from '../../lib/store.ts';

interface StampStaffTerminalProps {
  business: Business;
  programmes: LoyaltyProgramme[];
  customers: Customer[];
  currentStaff: StaffMember;
  onCustomerUpdated?: () => void;
}

export const StampStaffTerminal: React.FC<StampStaffTerminalProps> = ({
  business,
  programmes,
  customers,
  currentStaff,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedProgrammeId, setSelectedProgrammeId] = useState<string>(
    programmes[0]?.id || ''
  );
  const [stampCount, setStampCount] = useState<number>(1);
  const [orderNotes, setOrderNotes] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    details?: string;
  } | null>(null);

  // Quick lookup customers matching search query
  // Staff can search their own customers by name. A card from another Looply
  // business only shows up when its full code is entered.
  const exactMatch = store.getCustomerByToken(searchQuery);
  const filteredCustomers = exactMatch ? [exactMatch] : searchQuery.trim()
    ? customers.filter(
        c =>
          c.cardToken.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (c.phone && c.phone.includes(searchQuery))
      )
    : [];

  const activeProgramme = programmes.find(p => p.id === selectedProgrammeId) || programmes[0];
  const membership = selectedCustomer && activeProgramme
    ? store.getCustomerMembership(selectedCustomer.id, activeProgramme.id)
    : null;

  const currentStamps = membership ? membership.currentStamps : 0;
  const stampsRequired = activeProgramme ? activeProgramme.stampsRequired : 6;
  const isRewardEligible = currentStamps >= stampsRequired;

  // Handle Award Stamp
  const handleAwardStamps = async () => {
    if (!selectedCustomer || !activeProgramme) return;

    setIsProcessing(true);
    setFeedback(null);

    try {
      const res = await store.awardStamps(
        selectedCustomer.cardToken,
        activeProgramme.id,
        currentStaff.id,
        currentStaff.name,
        stampCount,
        orderNotes.trim() || undefined
      );

      if (res.success) {
        setFeedback({
          type: 'success',
          message: `${stampCount} ${stampCount === 1 ? 'stamp' : 'stamps'} added for ${selectedCustomer.displayName}`,
          details: res.rewardUnlocked 
            ? `Card full. Reward ready: ${activeProgramme.rewardDescription}.` 
            : `Now at ${res.newStamps} of ${activeProgramme.stampsRequired} stamps.`,
        });
        setOrderNotes('');
      } else {
        setFeedback({
          type: 'error',
          message: res.error || 'Failed to award stamp',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'System error processing transaction',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Redeem Reward
  const handleRedeemReward = async () => {
    if (!membership || !activeProgramme) return;

    setIsProcessing(true);
    setFeedback(null);

    try {
      const res = await store.redeemReward(
        membership.id,
        currentStaff.id,
        currentStaff.name
      );

      if (res.success) {
        setFeedback({
          type: 'success',
          message: `Reward claimed: ${res.rewardTitle}`,
          details: `${activeProgramme.stampsRequired} stamps used. ${res.remainingStamps} left on the card.`,
        });
      } else {
        setFeedback({
          type: 'error',
          message: res.error || 'Could not redeem reward',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'System error redeeming reward',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Select customer helper
  const handleSelectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    const held = programmes.filter(p => store.getCustomerMembership(customer.id, p.id));
    if (!held.some(p => p.id === selectedProgrammeId)) {
      setSelectedProgrammeId((held[0] || programmes[0])?.id || '');
    }
    setStampCount(1);
    setSearchQuery('');
    setFeedback(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Terminal Title & Active Cashier Badge */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#141518]">Counter terminal</h2>
          <p className="text-xs text-[#6B7280]">
            Find the customer, then add a stamp or redeem a reward
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-[#E8E8E4] text-xs">
          <User className="w-3.5 h-3.5 text-[#141518]" />
          <span className="text-[#6B7280]">Staff:</span>
          <span className="font-semibold text-[#141518]">{currentStaff.name}</span>
          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#F6F6F4] text-[#4B5563]">
            {currentStaff.role}
          </span>
        </div>
      </div>

      {/* Customer Identification Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] shadow-sm space-y-3">
        <label className="text-xs font-semibold text-[#141518] flex items-center justify-between">
          <span>Find customer</span>
          <span className="text-[11px] text-[#6B7280] font-normal">
            Card code or name
          </span>
        </label>

        <div className="relative">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Card code or customer name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="LPL-79FA-9B31 or Aarav"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] focus:bg-white text-xs outline-none transition-all font-mono"
          />
        </div>

        {/* Quick select chip list of demo customers */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1">
          <span className="text-[11px] text-[#6B7280]">Sample customers:</span>
          {customers.slice(0, 4).map((c) => (
            <button
              key={c.id}
              onClick={() => handleSelectCustomer(c)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors border ${
                selectedCustomer?.id === c.id
                  ? 'bg-[#141518] text-white border-[#141518]'
                  : 'bg-white hover:bg-[#F6F6F4] text-[#4B5563] border-[#E8E8E4]'
              }`}
            >
              {c.displayName} <span className="font-mono text-[10px] text-[#9CA3AF]">({c.cardToken.substring(4, 8)})</span>
            </button>
          ))}
        </div>

        {searchQuery.trim() && filteredCustomers.length === 0 && (
          <p className="text-xs text-[#6B7280]">No customer found. Check the code, or ask them to scan the counter QR to join.</p>
        )}

        {/* Search Results Dropdown */}
        {filteredCustomers.length > 0 && (
          <div className="mt-2 border border-[#E8E8E4] rounded-xl overflow-hidden divide-y divide-[#E8E8E4] bg-white shadow-lg">
            {filteredCustomers.map((cust) => (
              <button
                key={cust.id}
                onClick={() => handleSelectCustomer(cust)}
                className="w-full px-4 py-2.5 text-left flex items-center justify-between hover:bg-[#FBFBFA] transition-colors"
              >
                <div>
                  <div className="text-xs font-semibold text-[#141518]">{cust.displayName}</div>
                  <div className="text-[11px] font-mono text-[#6B7280]">{cust.cardToken} · {cust.phone || 'No phone'}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#9CA3AF]" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Customer Verification & Stamp Card */}
      {selectedCustomer ? (
        <div className="p-6 rounded-2xl bg-white border border-[#E8E8E4] shadow-sm space-y-5 animate-in fade-in duration-200">
          
          {/* Customer Header */}
          <div className="flex items-start justify-between border-b border-[#E8E8E4] pb-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-[#141518]">{selectedCustomer.displayName}</span>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#F6F6F4] text-[#4B5563] border border-[#E8E8E4]">
                  {selectedCustomer.cardToken}
                </span>
              </div>
              <p className="text-xs text-[#6B7280]">
                Last visit: {new Date(selectedCustomer.lastVisitAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            <button
              onClick={() => setSelectedCustomer(null)}
              className="text-xs text-[#6B7280] hover:text-[#141518] underline"
            >
              Change
            </button>
          </div>

          {/* Programme Selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#141518]">Programme</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {programmes.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedProgrammeId(p.id)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedProgrammeId === p.id
                      ? 'border-[#141518] bg-[#FBFBFA] shadow-sm'
                      : 'border-[#E8E8E4] bg-white hover:bg-[#F6F6F4]'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#141518] truncate">{p.name}</div>
                  <div className="text-[11px] text-[#6B7280] truncate mt-0.5">{p.rewardDescription}</div>
                  <div className="text-[10px] font-mono text-[#141518] mt-1">Goal: {p.stampsRequired} stamps</div>
                </button>
              ))}
            </div>
          </div>

          {/* Customer Status & Balance Indicator */}
          <div className="p-4 rounded-xl bg-[#141518] text-white space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-400 font-medium">Stamps on card</span>
              <span className="font-mono text-sm font-bold text-[#D4FF00] tabular-nums">
                {currentStamps} / {stampsRequired} stamps
              </span>
            </div>

            {/* Visual Mini Stamp Grid */}
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
              {Array.from({ length: stampsRequired }).map((_, idx) => {
                const filled = idx < currentStamps;
                return (
                  <div
                    key={idx}
                    className={`h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold transition-all ${
                      filled
                        ? 'bg-[#D4FF00] text-black shadow-sm'
                        : 'bg-neutral-800 text-neutral-500'
                    }`}
                  >
                    {idx + 1}
                  </div>
                );
              })}
            </div>

            {isRewardEligible && (
              <div className="p-2.5 rounded-lg bg-[#D4FF00] text-black text-xs font-semibold flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Reward ready: {activeProgramme.rewardDescription}
                </span>
              </div>
            )}
          </div>

          {/* Action 1: Award Stamp */}
          <div className="space-y-3 border-t border-[#E8E8E4] pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#141518]">Stamps to add</label>
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((num) => (
                  <button
                    key={num}
                    onClick={() => setStampCount(num)}
                    className={`w-7 h-7 rounded-lg text-xs font-mono font-semibold transition-colors ${
                      stampCount === num
                        ? 'bg-[#141518] text-white'
                        : 'bg-[#F6F6F4] text-[#4B5563] hover:bg-[#E8E8E4]'
                    }`}
                  >
                    +{num}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="Note, optional (e.g. 2 cortados)"
              className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] text-xs outline-none"
            />

            <button
              onClick={handleAwardStamps}
              disabled={isProcessing}
              className="w-full h-11 rounded-xl bg-[#141518] text-white hover:bg-black font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#D4FF00]" />
              Add {stampCount} {stampCount === 1 ? 'stamp' : 'stamps'}
            </button>
          </div>

          {/* Action 2: Redeem Eligible Reward */}
          {isRewardEligible && (
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
              <div className="flex items-start gap-2 text-xs text-amber-900">
                <Gift className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">Reward ready to claim</div>
                  <div className="opacity-90">{activeProgramme.rewardDescription}</div>
                </div>
              </div>

              <button
                onClick={handleRedeemReward}
                disabled={isProcessing}
                className="w-full h-10 rounded-xl bg-amber-700 text-white hover:bg-amber-800 font-semibold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <Award className="w-4 h-4 text-[#D4FF00]" />
                Redeem reward (uses {stampsRequired} stamps)
              </button>
            </div>
          )}

          {/* Feedback Banner */}
          {feedback && (
            <div className={`p-4 rounded-xl border text-xs space-y-1 animate-in fade-in duration-200 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}>
              <div className="font-semibold flex items-center gap-1.5">
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                )}
                {feedback.message}
              </div>
              {feedback.details && (
                <div className="opacity-90 pl-5.5">{feedback.details}</div>
              )}
            </div>
          )}

        </div>
      ) : (
        <div className="p-8 rounded-2xl bg-white border border-[#E8E8E4] text-center space-y-3 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#F6F6F4] flex items-center justify-center text-[#141518] mx-auto">
            <QrCode className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#141518]">Ready for the next customer</h3>
            <p className="text-xs text-[#6B7280] max-w-sm mx-auto">
              Type the code shown on the customer's card, or pick a sample customer above.
            </p>
          </div>
        </div>
      )}

    </div>
  );
};
