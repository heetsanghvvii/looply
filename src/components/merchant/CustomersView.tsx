import React, { useState } from 'react';
import { 
  Search, 
  User, 
  ExternalLink, 
  Clock, 
  Award, 
  Gift, 
  ChevronRight, 
  X, 
  ShieldCheck, 
  Share2,
  Check
} from 'lucide-react';
import { Customer, CustomerMembership, LoyaltyTransaction, Business, LoyaltyProgramme } from '../../types/index.ts';
import { store } from '../../lib/store.ts';

interface CustomersViewProps {
  business: Business;
  customers: Customer[];
  memberships: CustomerMembership[];
  transactions: LoyaltyTransaction[];
  programmes: LoyaltyProgramme[];
  onSelectCustomerCard: (cardToken: string) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  business,
  customers,
  memberships,
  transactions,
  programmes,
  onSelectCustomerCard,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const filtered = customers.filter(c =>
    c.displayName.toLowerCase().includes(search.toLowerCase()) ||
    c.cardToken.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone && c.phone.includes(search))
  );

  const customerMemberships = selectedCustomer 
    ? store.getMembershipsForCustomer(selectedCustomer.id) 
    : [];

  const customerTransactions = selectedCustomer
    ? store.getTransactionsForCustomer(selectedCustomer.id)
    : [];

  const handleCopy = (token: string) => {
    navigator.clipboard.writeText(token);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141518]">Customer Directory</h1>
          <p className="text-xs text-[#6B7280]">
            Enrolled digital loyalty patrons, stamp balances and chronological transaction ledger
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or card token..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-[#E8E8E4] text-xs outline-none focus:border-[#141518]"
          />
        </div>
      </div>

      {/* High-Density Customer Data Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E8E8E4] bg-[#FBFBFA] text-[#6B7280] font-medium text-[11px]">
                <th className="py-3 px-4">Member Name</th>
                <th className="py-3 px-4">Card Token</th>
                <th className="py-3 px-4">Phone (Voluntary)</th>
                <th className="py-3 px-4">Active Programme</th>
                <th className="py-3 px-4 text-center">Current Stamps</th>
                <th className="py-3 px-4 text-center">Rewards Redeemed</th>
                <th className="py-3 px-4">Last Visit</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F6F6F4]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#9CA3AF]">
                    No matching customers found.
                  </td>
                </tr>
              ) : (
                filtered.map((customer) => {
                  const m = memberships.find(mem => mem.customerId === customer.id);
                  const prog = programmes.find(p => p.id === m?.programmeId) || programmes[0];
                  const currentStamps = m ? m.currentStamps : 0;
                  const stampsRequired = prog ? prog.stampsRequired : 6;
                  const isReady = currentStamps >= stampsRequired;

                  return (
                    <tr 
                      key={customer.id} 
                      className="hover:bg-[#FBFBFA] transition-colors cursor-pointer"
                      onClick={() => setSelectedCustomer(customer)}
                    >
                      <td className="py-3 px-4 font-semibold text-[#141518]">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-[#141518] text-[#D4FF00] flex items-center justify-center font-bold text-[10px]">
                            {customer.displayName[0] || 'G'}
                          </div>
                          <span>{customer.displayName}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono text-[11px] text-[#4B5563]">
                        {customer.cardToken}
                      </td>

                      <td className="py-3 px-4 font-mono text-[11px] text-[#6B7280]">
                        {customer.phone || '—'}
                      </td>

                      <td className="py-3 px-4 text-[#4B5563] truncate max-w-[150px]">
                        {prog ? prog.name : 'Standard Pass'}
                      </td>

                      <td className="py-3 px-4 text-center font-mono font-bold">
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] tabular-nums ${
                          isReady 
                            ? 'bg-[#D4FF00] text-black font-extrabold shadow-sm' 
                            : 'bg-[#F6F6F4] text-[#141518]'
                        }`}>
                          {currentStamps} / {stampsRequired}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center font-mono tabular-nums text-[#4B5563]">
                        {m?.rewardsRedeemed || 0}
                      </td>

                      <td className="py-3 px-4 text-[#6B7280]">
                        {new Date(customer.lastVisitAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectCustomerCard(customer.cardToken);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold text-[#141518] hover:bg-[#F6F6F4] rounded-lg border border-[#E8E8E4] transition-colors inline-flex items-center gap-1"
                        >
                          View Card
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Drawer / Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-2xl bg-white rounded-2xl border border-[#E8E8E4] shadow-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-start justify-between border-b border-[#E8E8E4] pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[#141518]">{selectedCustomer.displayName}</h2>
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#F6F6F4] text-[#4B5563]">
                    {selectedCustomer.cardToken}
                  </span>
                </div>
                <p className="text-xs text-[#6B7280]">
                  Phone: {selectedCustomer.phone || 'Voluntarily withheld'} · Enrolled {new Date(selectedCustomer.createdAt).toLocaleDateString()}
                </p>
              </div>

              <button 
                onClick={() => setSelectedCustomer(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-[#141518]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Memberships Progress */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-[#141518]">Active Programme Balances</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {customerMemberships.map((mem) => {
                  const prog = programmes.find(p => p.id === mem.programmeId);
                  return (
                    <div key={mem.id} className="p-3.5 rounded-xl border border-[#E8E8E4] bg-[#FBFBFA] space-y-2 text-xs">
                      <div className="font-semibold text-[#141518]">{prog?.name || 'Programme'}</div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#6B7280]">Current Stamps:</span>
                        <span className="font-mono font-bold text-[#141518]">{mem.currentStamps} / {prog?.stampsRequired || 6}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[#6B7280]">
                        <span>Lifetime Stamps: {mem.totalLifetimeStamps}</span>
                        <span>Redeemed: {mem.rewardsRedeemed}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chronological Append-Only Ledger for this Customer */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-[#141518]">Chronological Transaction Ledger (Append-Only)</h3>
              {customerTransactions.length === 0 ? (
                <div className="py-4 text-center text-xs text-[#9CA3AF]">
                  No historical transactions recorded.
                </div>
              ) : (
                <div className="border border-[#E8E8E4] rounded-xl overflow-hidden divide-y divide-[#E8E8E4] text-xs">
                  {customerTransactions.map((tx) => (
                    <div key={tx.id} className="p-3 flex items-center justify-between bg-white hover:bg-[#FBFBFA]">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#141518]">
                            {tx.type === 'reward_redeemed' ? 'Reward Redeemed' : `+${tx.stampChange} Stamp(s)`}
                          </span>
                          <span className="text-[10px] text-[#9CA3AF]">by {tx.staffName}</span>
                        </div>
                        <p className="text-[11px] text-[#6B7280]">{tx.notes}</p>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-bold text-xs text-[#141518]">
                          After: {tx.stampsAfter} stamps
                        </div>
                        <div className="text-[10px] text-[#9CA3AF]">
                          {new Date(tx.timestamp).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8E8E4]">
              <button
                onClick={() => {
                  onSelectCustomerCard(selectedCustomer.cardToken);
                  setSelectedCustomer(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#141518] text-white text-xs font-semibold hover:bg-black transition-colors flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#D4FF00]" />
                Open Customer Web Pass
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
