import React from 'react';
import { 
  Users, 
  Award, 
  Gift, 
  Repeat, 
  Clock, 
  ArrowUpRight, 
  CheckCircle2, 
  QrCode,
  ShieldCheck,
  Plus
} from 'lucide-react';
import { Business, LoyaltyProgramme, Customer, CustomerMembership, LoyaltyTransaction } from '../../types/index.ts';

interface OverviewViewProps {
  business: Business;
  programmes: LoyaltyProgramme[];
  customers: Customer[];
  memberships: CustomerMembership[];
  transactions: LoyaltyTransaction[];
  onNavigate: (tab: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  business,
  programmes,
  customers,
  memberships,
  transactions,
  onNavigate,
}) => {
  // Compute genuine metrics
  const totalCustomers = customers.length;
  const stampsAwarded = transactions
    .filter(t => t.type === 'stamp_awarded')
    .reduce((sum, t) => sum + t.stampChange, 0);
  const rewardsRedeemed = transactions.filter(t => t.type === 'reward_redeemed').length;
  
  // Second stamp within 30 days: the number that tells us if the card works.
  // Only people who joined 30+ days ago count, so new joiners do not drag it down.
  const DAY = 24 * 60 * 60 * 1000;
  const stampTimes = new Map<string, number[]>();
  for (const t of transactions) {
    if (t.type !== 'stamp_awarded') continue;
    const times = stampTimes.get(t.customerId) || [];
    times.push(new Date(t.timestamp).getTime());
    stampTimes.set(t.customerId, times);
  }
  const cohort = [...stampTimes.values()]
    .map(times => times.sort((a, b) => a - b))
    .filter(times => Date.now() - times[0] >= 30 * DAY);
  const cameBack = cohort.filter(times => times.length > 1 && times[1] - times[0] <= 30 * DAY).length;
  const returnRate = cohort.length > 0 ? Math.round((cameBack / cohort.length) * 100) : null;
  
  const totalEarnedRewards = memberships.reduce((sum, m) => sum + m.rewardsEarned, 0);
  const redemptionRate = totalEarnedRewards > 0 ? Math.round((rewardsRedeemed / totalEarnedRewards) * 100) : 0;

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-[#E8E8E4]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#141518]">{business.name}</h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#F6F6F4] text-[#4B5563] border border-[#E8E8E4] whitespace-nowrap">
              {business.isActive ? 'Sample business' : 'Suspended'}
            </span>
          </div>
          <p className="text-xs text-[#6B7280]">
            {business.area}, {business.city} · {business.tagline}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('standee')}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-white border border-[#E8E8E4] text-[#141518] hover:bg-[#F6F6F4] flex items-center gap-1.5 transition-colors"
          >
            <QrCode className="w-3.5 h-3.5" />
            Counter QR
          </button>
          <button
            onClick={() => onNavigate('terminal')}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#141518] text-white hover:bg-black flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Award className="w-3.5 h-3.5 text-[#D4FF00]" />
            Open terminal
          </button>
        </div>
      </div>

      {/* KPI Metric Strips */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        
        {/* KPI 1 */}
        <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#6B7280]">
            <span>Customers with a card</span>
            <Users className="w-4 h-4 text-[#141518]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#141518] tabular-nums">
            {totalCustomers}
          </div>
          <div className="text-[11px] text-[#6B7280]">
            Joined by QR, no app
          </div>
        </div>

        {/* KPI 2 */}
        <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#6B7280]">
            <span>Stamps given</span>
            <Award className="w-4 h-4 text-[#141518]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#141518] tabular-nums">
            {stampsAwarded}
          </div>
          <div className="text-[11px] text-[#6B7280]">
            Over {transactions.filter(t => t.type === 'stamp_awarded').length} visits
          </div>
        </div>

        {/* KPI 3 */}
        <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#6B7280]">
            <span>Rewards claimed</span>
            <Gift className="w-4 h-4 text-[#141518]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#141518] tabular-nums">
            {rewardsRedeemed}
          </div>
          <div className="text-[11px] text-[#6B7280]">
            <strong className="text-[#141518]">{redemptionRate}%</strong> of rewards earned
          </div>
        </div>

        {/* KPI 4 */}
        <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#6B7280]">
            <span>Back within 30 days</span>
            <Repeat className="w-4 h-4 text-[#141518]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#141518] tabular-nums">
            {returnRate === null ? 'n/a' : `${returnRate}%`}
          </div>
          <div className="text-[11px] text-[#6B7280]">
            {cohort.length > 0 ? `${cameBack} of ${cohort.length} got a second stamp` : 'Needs customers from 30+ days ago'}
          </div>
        </div>

      </div>

      {/* Grid: Active Programmes & Recent Append-Only Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Recent Transactions Activity Feed */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-[#E8E8E4] space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#141518]">Recent activity</h2>
              <p className="text-xs text-[#6B7280]">Every stamp and reward, and who gave it</p>
            </div>
            <button
              onClick={() => onNavigate('customers')}
              className="text-xs font-medium text-[#141518] hover:underline"
            >
              View All
            </button>
          </div>

          {transactions.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#6B7280]">
              No activity yet. Give a stamp from the terminal to start.
            </div>
          ) : (
            <div className="divide-y divide-[#F6F6F4]">
              {transactions.slice(0, 6).map((tx) => {
                const customer = customers.find(c => c.id === tx.customerId);
                return (
                  <div key={tx.id} className="py-3 flex items-center justify-between text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#141518]">
                          {customer?.displayName || 'Customer'}
                        </span>
                        <span className="hidden sm:inline font-mono text-[10px] text-[#9CA3AF]">
                          ({customer?.cardToken || tx.customerId})
                        </span>
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                          tx.type === 'reward_redeemed' 
                            ? 'bg-amber-100 text-amber-900' 
                            : 'bg-emerald-50 text-emerald-800'
                        }`}>
                          {tx.type === 'reward_redeemed' ? 'Reward claimed' : `+${tx.stampChange} stamp${tx.stampChange === 1 ? '' : 's'}`}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B7280]">
                        {tx.notes} · by <span className="font-medium text-[#141518]">{tx.staffName}</span>
                      </p>
                    </div>

                    <div className="text-right shrink-0 pl-3">
                      <span className="font-mono text-xs font-bold text-[#141518] tabular-nums">
                        {tx.stampsAfter} on card
                      </span>
                      <div className="text-[10px] text-[#9CA3AF] font-mono">
                        {new Date(tx.timestamp).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 1 Col: Active Programmes Summary */}
        <div className="p-5 rounded-2xl bg-white border border-[#E8E8E4] space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#141518]">Programmes</h2>
              <p className="text-xs text-[#6B7280]">{programmes.length} set up</p>
            </div>
            <button
              onClick={() => onNavigate('programmes')}
              className="text-xs font-medium text-[#141518] hover:underline"
            >
              Manage
            </button>
          </div>

          <div className="space-y-3">
            {programmes.map((p) => (
              <div key={p.id} className="p-3.5 rounded-xl border border-[#E8E8E4] bg-[#FBFBFA] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#141518] truncate">{p.name}</span>
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800">
                    {p.status}
                  </span>
                </div>
                <p className="text-[11px] text-[#6B7280] line-clamp-2">
                  {p.rewardDescription}
                </p>
                <div className="text-[11px] font-mono text-[#141518] pt-1">
                  Requires <strong>{p.stampsRequired} stamps</strong>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={() => onNavigate('programmes')}
            className="w-full py-2.5 rounded-xl border border-dashed border-[#141518]/30 hover:border-[#141518] text-xs font-semibold text-[#141518] flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New programme
          </button>
        </div>

      </div>

    </div>
  );
};
