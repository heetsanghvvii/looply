import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Key, 
  Database, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Copy, 
  Check, 
  ExternalLink,
  Save,
  Download,
  ShieldAlert
} from 'lucide-react';
import { Business } from '../../types/index.ts';
import { store } from '../../lib/store.ts';
import { getStoredSupabaseConfig, saveSupabaseConfig } from '../../lib/supabase.ts';

interface SettingsViewProps {
  business: Business;
  onOpenAppleWalletModal: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  business,
  onOpenAppleWalletModal,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'wallet' | 'supabase'>('profile');
  
  // Profile form
  const [name, setName] = useState(business.name);
  const [tagline, setTagline] = useState(business.tagline);
  const [area, setArea] = useState(business.area);
  const [address, setAddress] = useState(business.address);
  const [phone, setPhone] = useState(business.phone);
  const [email, setEmail] = useState(business.email);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Supabase form
  const storedConfig = getStoredSupabaseConfig();
  const [supabaseUrl, setSupabaseUrl] = useState(storedConfig.url);
  const [supabaseKey, setSupabaseKey] = useState(storedConfig.key);
  const [supabaseStatus, setSupabaseStatus] = useState<string | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  // Apple Wallet status
  const [walletStatus, setWalletStatus] = useState<any>(null);
  const [loadingWallet, setLoadingWallet] = useState(false);

  const fetchWalletStatus = async () => {
    setLoadingWallet(true);
    try {
      const res = await fetch('/api/wallet/config-status');
      const data = await res.json();
      setWalletStatus(data);
    } catch {
      // ignore
    } finally {
      setLoadingWallet(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'wallet') {
      fetchWalletStatus();
    }
  }, [activeTab]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    store.updateBusiness(business.id, {
      name,
      tagline,
      area,
      address,
      phone,
      email,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleSaveSupabase = (e: React.FormEvent) => {
    e.preventDefault();
    if (supabaseUrl && supabaseKey) {
      saveSupabaseConfig(supabaseUrl, supabaseKey);
      setSupabaseStatus('Credentials saved to browser session.');
    } else {
      saveSupabaseConfig('', '');
      setSupabaseStatus('Reverted to persistent Demo Mode.');
    }
    setTimeout(() => setSupabaseStatus(null), 3000);
  };

  const handleCopySql = () => {
    // Fetch schema.sql or copy standard schema
    fetch('/src/lib/schema.sql')
      .then(res => res.text())
      .then(sql => {
        navigator.clipboard.writeText(sql);
        setCopiedSql(true);
        setTimeout(() => setCopiedSql(false), 2000);
      })
      .catch(() => {
        navigator.clipboard.writeText('-- Run full migration from /src/lib/schema.sql');
        setCopiedSql(true);
      });
  };

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#141518]">Settings &amp; Integrations</h1>
        <p className="text-xs text-[#6B7280]">
          Business profile, Apple Wallet PassKit credentials and Supabase PostgreSQL connection
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-[#E8E8E4]">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'profile'
              ? 'border-[#141518] text-[#141518]'
              : 'border-transparent text-[#6B7280] hover:text-[#141518]'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          Business Profile
        </button>

        <button
          onClick={() => setActiveTab('wallet')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'wallet'
              ? 'border-[#141518] text-[#141518]'
              : 'border-transparent text-[#6B7280] hover:text-[#141518]'
          }`}
        >
          <Key className="w-3.5 h-3.5" />
          Apple Wallet PassKit
        </button>

        <button
          onClick={() => setActiveTab('supabase')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'supabase'
              ? 'border-[#141518] text-[#141518]'
              : 'border-transparent text-[#6B7280] hover:text-[#141518]'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          Supabase Database
        </button>
      </div>

      {/* TAB 1: Profile */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="max-w-2xl bg-white p-6 rounded-2xl border border-[#E8E8E4] space-y-4 text-xs">
          
          <div className="space-y-1">
            <label className="font-semibold text-[#141518]">Business Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-[#141518]">Brand Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-[#141518]">Neighborhood / Area (Mumbai)</label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. Bandra West, Colaba, Khar"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-[#141518]">Currency</label>
              <input
                type="text"
                disabled
                value="INR (₹) - Indian Rupee"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent text-[#6B7280] font-mono"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-[#141518]">Physical Outlet Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-[#141518]">Contact Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-[#141518]">Contact Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none font-mono"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E8E8E4] flex items-center justify-between">
            {savedSuccess ? (
              <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Profile Updated
              </span>
            ) : <span />}
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#141518] text-white font-semibold hover:bg-black transition-colors flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5 text-[#D4FF00]" />
              Save Changes
            </button>
          </div>

        </form>
      )}

      {/* TAB 2: Apple Wallet PassKit */}
      {activeTab === 'wallet' && (
        <div className="max-w-3xl space-y-4">
          
          <div className="p-5 rounded-2xl bg-white border border-[#E8E8E4] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#141518]">Apple Wallet Integration &amp; Server Cryptography</h3>
                <p className="text-xs text-[#6B7280]">
                  Official PassKit storeCard generator, PKCS#7 manifest signatures and APNs push service
                </p>
              </div>

              <button
                onClick={onOpenAppleWalletModal}
                className="px-4 py-2 text-xs font-semibold bg-[#141518] text-white rounded-xl hover:bg-black transition-colors flex items-center gap-1.5"
              >
                Open Wallet Diagnostics &rarr;
              </button>
            </div>

            {loadingWallet ? (
              <div className="py-6 flex justify-center text-xs text-[#6B7280]">
                <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                Validating server certificates...
              </div>
            ) : (
              <div className="p-4 rounded-xl border bg-[#FBFBFA] space-y-2 text-xs">
                <div className="flex items-center gap-2 font-semibold">
                  {walletStatus?.isConfigured ? (
                    <span className="text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Apple Developer Certificates Active
                    </span>
                  ) : (
                    <span className="text-amber-800 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4" /> Setup Action Required: Apple Developer Account
                    </span>
                  )}
                </div>
                <p className="text-[#4B5563] leading-relaxed">
                  {walletStatus?.statusMessage}
                </p>
                <div className="pt-2 text-[11px] text-[#6B7280] font-mono">
                  Endpoint: <code className="bg-white px-2 py-0.5 rounded border border-[#E8E8E4]">GET /api/wallet/passes/:cardToken/download</code>
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 3: Supabase */}
      {activeTab === 'supabase' && (
        <div className="max-w-2xl space-y-4">
          
          <form onSubmit={handleSaveSupabase} className="p-6 rounded-2xl bg-white border border-[#E8E8E4] space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#141518]">Supabase PostgreSQL Connection</h3>
                <p className="text-xs text-[#6B7280]">
                  Multi-tenant database with Row Level Security (RLS) &amp; append-only audit ledger
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopySql}
                className="px-3 py-1.5 text-xs font-semibold border border-[#E8E8E4] rounded-xl hover:bg-[#F6F6F4] flex items-center gap-1.5"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                Copy SQL Migration
              </button>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[#141518]">Supabase Project URL</label>
              <input
                type="text"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                placeholder="https://xyzcompany.supabase.co"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-[#141518]">Supabase Anon Public API Key</label>
              <input
                type="password"
                value={supabaseKey}
                onChange={(e) => setSupabaseKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsIn..."
                className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none font-mono"
              />
            </div>

            {supabaseStatus && (
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs">
                {supabaseStatus}
              </div>
            )}

            <div className="pt-3 border-t border-[#E8E8E4] flex items-center justify-between">
              <span className="text-[11px] text-[#6B7280]">
                Leave empty to run in persistent local demo mode.
              </span>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#141518] text-white font-semibold hover:bg-black transition-colors"
              >
                Save Connection
              </button>
            </div>
          </form>

        </div>
      )}

    </div>
  );
};
