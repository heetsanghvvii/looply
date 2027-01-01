import React from 'react';
import { 
  Users, 
  Award, 
  Gift, 
  Repeat, 
  TrendingUp, 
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
  
  // Returning customers: customers with > 1 stamp or visits
  const returningCustomers = memberships.filter(m => m.totalLifetimeStamps > 1).length;
  const returningRate = totalCustomers > 0 ? Math.round((returningCustomers / totalCustomers) * 100) : 0;
  
  const totalEarnedRewards = memberships.reduce((sum, m) => sum + m.rewardsEarned, 0);
  const redemptionRate = totalEarnedRewards > 0 ? Math.round((rewardsRedeemed / totalEarnedRewards) * 100) : 0;

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-[#E8E8E4]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#141518]">{business.name}</h1>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              Active Tenant
            </span>
          </div>
          <p className="text-xs text-[#6B7280]">
            {business.area}, {business.city} · Currency: {business.currency} (₹)
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('standee')}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-white border border-[#E8E8E4] text-[#141518] hover:bg-[#F6F6F4] flex items-center gap-1.5 transition-colors"
          >
            <QrCode className="w-3.5 h-3.5" />
            Counter Standee
          </button>
          <button
            onClick={() => onNavigate('terminal')}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#141518] text-white hover:bg-black flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Award className="w-3.5 h-3.5 text-[#D4FF00]" />
            Open Cashier Terminal
          </button>
        </div>
      </div>

      {/* KPI Metric Strips */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        
        {/* KPI 1 */}
        <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#6B7280]">
            <span>Enrolled Customers</span>
            <Users className="w-4 h-4 text-[#141518]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#141518] tabular-nums">
            {totalCustomers}
          </div>
          <div className="text-[11px] text-emerald-700 flex items-center gap-1 font-medium">
            <TrendingUp className="w-3 h-3" />
            <span>App-free mobile enrollment</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#6B7280]">
            <span>Stamps Awarded</span>
            <Award className="w-4 h-4 text-[#141518]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#141518] tabular-nums">
            {stampsAwarded}
          </div>
          <div className="text-[11px] text-[#6B7280]">
            From {transactions.filter(t => t.type === 'stamp_awarded').length} store checkouts
          </div>
        </div>

        {/* KPI 3 */}
        <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#6B7280]">
            <span>Rewards Redeemed</span>
            <Gift className="w-4 h-4 text-[#141518]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#141518] tabular-nums">
            {rewardsRedeemed}
          </div>
          <div className="text-[11px] text-[#6B7280]">
            Redemption rate: <strong className="text-[#141518]">{redemptionRate}%</strong>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#6B7280]">
            <span>Returning Customer Rate</span>
            <Repeat className="w-4 h-4 text-[#141518]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#141518] tabular-nums">
            {returningRate}%
          </div>
          <div className="text-[11px] text-emerald-700 font-medium">
            {returningCustomers} repeat Mumbai patrons
          </div>
        </div>

      </div>

      {/* Grid: Active Programmes & Recent Append-Only Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Recent Transactions Activity Feed */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-[#E8E8E4] space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#141518]">Recent Loyalty Activity</h2>
              <p className="text-xs text-[#6B7280]">Append-only audit ledger of checkouts and redemptions</p>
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
              No transactions recorded yet. Award a stamp using the terminal to start the ledger.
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
                        <span className="font-mono text-[10px] text-[#9CA3AF]">
                          ({customer?.cardToken || tx.customerId})
                        </span>
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                          tx.type === 'reward_redeemed' 
                            ? 'bg-amber-100 text-amber-900' 
                            : 'bg-emerald-50 text-emerald-800'
                        }`}>
                          {tx.type === 'reward_redeemed' ? 'Reward Redeemed' : '+1 Stamp'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6B7280]">
                        {tx.notes} · Verified by <span className="font-medium text-[#141518]">{tx.staffName}</span>
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="font-mono text-xs font-bold text-[#141518] tabular-nums">
                        Balance: {tx.stampsAfter}
                      </span>
                      <div className="text-[10px] text-[#9CA3AF] font-mono">
                        {new Date(tx.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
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
              <h2 className="text-sm font-semibold text-[#141518]">Active Programmes</h2>
              <p className="text-xs text-[#6B7280]">{programmes.length} programmes configured</p>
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
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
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
            Create New Programme
          </button>
        </div>

      </div>

    </div>
  );
};
