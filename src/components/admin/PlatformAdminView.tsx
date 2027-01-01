import React from 'react';
import { 
  Building2, 
  Users, 
  Award, 
  ShieldCheck, 
  Power, 
  TrendingUp, 
  MapPin, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';
import { Business } from '../../types/index.ts';
import { store } from '../../lib/store.ts';

interface PlatformAdminViewProps {
  businesses: Business[];
  onSelectBusiness: (bizId: string) => void;
}

export const PlatformAdminView: React.FC<PlatformAdminViewProps> = ({
  businesses,
  onSelectBusiness,
}) => {
  const totalBusinesses = businesses.length;
  const activeBusinesses = businesses.filter(b => b.isActive).length;
  const totalCustomers = store.customers.length;
  const totalTransactions = store.transactions.length;

  const handleToggle = (bizId: string) => {
    store.toggleBusinessActive(bizId);
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-[#141518]">Platform Control Plane</h1>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black text-[#D4FF00] uppercase font-bold">
            SaaS Owner
          </span>
        </div>
        <p className="text-xs text-[#6B7280]">
          Looply multi-tenant overview across Mumbai districts (Bandra, Colaba, Byculla, Juhu)
        </p>
      </div>

      {/* Platform-level KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-1">
          <div className="text-xs text-[#6B7280]">Registered Merchants</div>
          <div className="text-2xl font-bold font-mono text-[#141518] tabular-nums">{totalBusinesses}</div>
          <div className="text-[11px] text-emerald-700 font-medium">{activeBusinesses} currently active</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-1">
          <div className="text-xs text-[#6B7280]">Total Patrons Enrolled</div>
          <div className="text-2xl font-bold font-mono text-[#141518] tabular-nums">{totalCustomers}</div>
          <div className="text-[11px] text-[#6B7280]">Across all merchant programs</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-1">
          <div className="text-xs text-[#6B7280]">Total Transactions</div>
          <div className="text-2xl font-bold font-mono text-[#141518] tabular-nums">{totalTransactions}</div>
          <div className="text-[11px] text-[#6B7280]">Append-only verified events</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E8E8E4] space-y-1">
          <div className="text-xs text-[#6B7280]">Operating Market</div>
          <div className="text-lg font-bold text-[#141518]">Mumbai, India</div>
          <div className="text-[11px] font-mono text-[#6B7280]">Currency: INR (₹)</div>
        </div>
      </div>

      {/* Businesses Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="p-4 border-b border-[#E8E8E4] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#141518]">Registered Merchant Tenants</h2>
          <span className="text-xs text-[#6B7280]">{businesses.length} Total</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E8E8E4] bg-[#FBFBFA] text-[#6B7280] text-[11px] font-medium">
                <th className="py-3 px-4">Business Name</th>
                <th className="py-3 px-4">Location (Mumbai)</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Created Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F6F6F4]">
              {businesses.map((biz) => (
                <tr key={biz.id} className="hover:bg-[#FBFBFA] transition-colors">
                  <td className="py-3 px-4 font-semibold text-[#141518]">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-[#141518] text-[#D4FF00] flex items-center justify-center font-bold text-xs">
                        {biz.logoInitial || 'B'}
                      </div>
                      <div>
                        <div>{biz.name}</div>
                        <div className="text-[10px] text-[#9CA3AF] font-mono">{biz.slug}</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-4 text-[#4B5563]">
                    {biz.area}, {biz.city}
                  </td>

                  <td className="py-3 px-4 text-[#4B5563] capitalize">
                    {biz.category.replace('_', ' ')}
                  </td>

                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase font-semibold ${
                      biz.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                    }`}>
                      {biz.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-[#6B7280]">
                    {new Date(biz.createdAt).toLocaleDateString()}
                  </td>

                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => onSelectBusiness(biz.id)}
                      className="px-2.5 py-1 rounded-lg border border-[#E8E8E4] text-[#141518] hover:bg-[#F6F6F4] font-medium transition-colors"
                    >
                      Inspect Dashboard
                    </button>
                    <button
                      onClick={() => handleToggle(biz.id)}
                      className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                        biz.isActive
                          ? 'border border-rose-200 text-rose-700 hover:bg-rose-50'
                          : 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      {biz.isActive ? 'Suspend' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
