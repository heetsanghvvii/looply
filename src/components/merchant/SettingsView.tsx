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
import { copyText } from '../../lib/links.ts';
import { fetchWalletStatus } from '../../lib/wallet.ts';
import schemaSql from '../../lib/schema.sql?raw';

interface SettingsViewProps {
  business: Business;
  onOpenAppleWalletModal: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  business,
  onOpenAppleWalletModal,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'wallet' | 'database'>('profile');
  
  // Profile form
  const [name, setName] = useState(business.name);
  const [tagline, setTagline] = useState(business.tagline);
  const [area, setArea] = useState(business.area);
  const [address, setAddress] = useState(business.address);
  const [phone, setPhone] = useState(business.phone);
  const [email, setEmail] = useState(business.email);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  // Apple Wallet status
  const [walletStatus, setWalletStatus] = useState<any>(null);
  const [loadingWallet, setLoadingWallet] = useState(true);

  useEffect(() => {
    if (activeTab !== 'wallet') return;
    setLoadingWallet(true);
    fetchWalletStatus().then(status => {
      setWalletStatus(status);
      setLoadingWallet(false);
    });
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

  const handleCopySql = async () => {
    setCopyState((await copyText(schemaSql)) ? 'copied' : 'failed');
    setTimeout(() => setCopyState('idle'), 3000);
  };

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#141518]">Settings</h1>
        <p className="text-xs text-[#6B7280]">
          Business details, Apple Wallet and database
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-[#E8E8E4] overflow-x-auto">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === 'profile'
              ? 'border-[#141518] text-[#141518]'
              : 'border-transparent text-[#6B7280] hover:text-[#141518]'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          Business
        </button>

        <button
          onClick={() => setActiveTab('wallet')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === 'wallet'
              ? 'border-[#141518] text-[#141518]'
              : 'border-transparent text-[#6B7280] hover:text-[#141518]'
          }`}
        >
          <Key className="w-3.5 h-3.5" />
          Apple Wallet
        </button>

        <button
          onClick={() => setActiveTab('database')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === 'database'
              ? 'border-[#141518] text-[#141518]'
              : 'border-transparent text-[#6B7280] hover:text-[#141518]'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          Database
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
            <label className="font-semibold text-[#141518]">Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-[#141518]">Area</label>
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
            <label className="font-semibold text-[#141518]">Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                <CheckCircle2 className="w-4 h-4" /> Saved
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
                <h3 className="text-sm font-bold text-[#141518]">Apple Wallet</h3>
                <p className="text-xs text-[#6B7280]">
                  An extra for iPhone users. The web card works without it.
                </p>
              </div>

              <button
                onClick={onOpenAppleWalletModal}
                className="px-4 py-2 text-xs font-semibold bg-[#141518] text-white rounded-xl hover:bg-black transition-colors flex items-center gap-1.5"
              >
                Details
              </button>
            </div>

            {loadingWallet ? (
              <div className="py-6 flex justify-center text-xs text-[#6B7280]">
                <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                Checking...
              </div>
            ) : (
              <div className="p-4 rounded-xl border bg-[#FBFBFA] space-y-2 text-xs">
                <div className="flex items-center gap-2 font-semibold">
                  {walletStatus?.isConfigured ? (
                    <span className="text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Certificates found on the server
                    </span>
                  ) : (
                    <span className="text-[#141518] flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-amber-600" /> Off in this demo
                    </span>
                  )}
                </div>
                <p className="text-[#4B5563] leading-relaxed">
                  {walletStatus
                    ? walletStatus.statusMessage
                    : 'Apple Wallet passes need a server and a paid Apple Developer certificate. This demo has neither, so customers use the web card.'}
                </p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 3: Database */}
      {activeTab === 'database' && (
        <div className="max-w-2xl space-y-4">
          
          <div className="p-6 rounded-2xl bg-white border border-[#E8E8E4] space-y-3 text-xs">
            <h3 className="text-sm font-bold text-[#141518]">Database: designed, not connected</h3>
            <p className="text-[#4B5563] leading-relaxed">
              This demo saves everything in your browser. A Postgres schema for Supabase is written, with each
              business's data kept separate, but the app does not use it yet.
            </p>
            <button
              type="button"
              onClick={handleCopySql}
              className="px-3 py-1.5 text-xs font-semibold border border-[#E8E8E4] rounded-xl hover:bg-[#F6F6F4] inline-flex items-center gap-1.5"
            >
              {copyState === 'copied' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Your browser blocked copying' : 'Copy the schema'}
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
