import React, { useState, useEffect } from 'react';
import { Navbar } from './components/common/Navbar.tsx';
import { DemoBanner } from './components/common/DemoBanner.tsx';
import { OverviewView } from './components/merchant/OverviewView.tsx';
import { StampStaffTerminal } from './components/merchant/StampStaffTerminal.tsx';
import { ProgrammesView } from './components/merchant/ProgrammesView.tsx';
import { CustomersView } from './components/merchant/CustomersView.tsx';
import { CounterStandeeView } from './components/merchant/CounterStandeeView.tsx';
import { StaffTeamView } from './components/merchant/StaffTeamView.tsx';
import { SettingsView } from './components/merchant/SettingsView.tsx';
import { CustomerLoyaltyCard } from './components/customer/CustomerLoyaltyCard.tsx';
import { CustomerEnrollView } from './components/customer/CustomerEnrollView.tsx';
import { PlatformAdminView } from './components/admin/PlatformAdminView.tsx';
import { AppleWalletDiagnosticsModal } from './components/wallet/AppleWalletDiagnosticsModal.tsx';
import { SetupGuideModal } from './components/docs/SetupGuideModal.tsx';
import { store } from './lib/store.ts';
import { getStoredSupabaseConfig } from './lib/supabase.ts';
import { Business, StaffMember, Customer } from './types/index.ts';
import { ChevronDown, Sparkles, Building2 } from 'lucide-react';

export default function App() {
  // Navigation & User Type state
  const [userType, setUserType] = useState<'merchant' | 'customer' | 'admin'>('merchant');
  const [merchantTab, setMerchantTab] = useState<string>('overview');
  
  // Selected tenant business
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>(store.businesses[0]?.id || 'biz-1');
  
  // Selected customer card for customer pass view
  const [selectedCardToken, setSelectedCardToken] = useState<string>(store.customers[0]?.cardToken || 'LPL-79FA-9B31');
  
  // Active cashier staff
  const [currentStaff, setCurrentStaff] = useState<StaffMember>(store.staff[0]);

  // Modals
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showDocsModal, setShowDocsModal] = useState(false);

  // Sync state with store updates
  const [, setTick] = useState(0);
  useEffect(() => {
    return store.subscribe(() => setTick(t => t + 1));
  }, []);

  // Parse URL query params if opened as a customer card link or standee join link
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const cardParam = params.get('card');
      const joinParam = params.get('join');

      if (cardParam) {
        setSelectedCardToken(cardParam);
        setUserType('customer');
      } else if (joinParam) {
        setSelectedBusinessId(joinParam);
        setUserType('customer');
        setMerchantTab('customer_enroll');
      }
    }
  }, []);

  const business = store.getBusiness(selectedBusinessId) || store.businesses[0];
  const programmes = store.programmes.filter(p => p.businessId === business.id);
  const customers = store.customers;
  const memberships = store.getMembershipsForBusiness(business.id);
  const transactions = store.getTransactionsForBusiness(business.id);
  const businessStaff = store.staff.filter(s => s.businessId === business.id);

  // Customer pass data
  const currentCustomer = store.getCustomerByToken(selectedCardToken) || store.customers[0];
  const activeProgramme = programmes[0] || store.programmes[0];
  const currentMembership = store.getCustomerMembership(currentCustomer.id, activeProgramme.id) || {
    id: 'mem-fallback',
    businessId: business.id,
    programmeId: activeProgramme.id,
    customerId: currentCustomer.id,
    currentStamps: 4,
    totalLifetimeStamps: 14,
    rewardsEarned: 2,
    rewardsRedeemed: 2,
    activeRewardAvailable: false,
    enrolledAt: new Date().toISOString(),
  };
  const customerTransactions = store.getTransactionsForCustomer(currentCustomer.id);

  const supabaseConfig = getStoredSupabaseConfig();

  const handleSelectCustomerFromAdmin = (token: string) => {
    setSelectedCardToken(token);
    setUserType('customer');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA] text-[#141518]">
      
      {/* Sandbox / Demo Status Banner */}
      <DemoBanner
        onOpenWalletDiagnostics={() => setShowWalletModal(true)}
        onOpenDocs={() => setShowDocsModal(true)}
        isSupabaseLive={supabaseConfig.isConfigured}
      />

      {/* Top Bar Navigation */}
      <Navbar
        activeView={userType === 'customer' ? 'customer_card' : merchantTab}
        onNavigate={(tab) => {
          if (tab.startsWith('customer_')) {
            setUserType('customer');
          } else {
            setMerchantTab(tab);
          }
        }}
        userType={userType}
        onChangeUserType={(type) => setUserType(type)}
        businessName={business.name}
      />

      {/* Main Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* =====================================================================
            A. MERCHANT & STAFF DASHBOARD
            ===================================================================== */}
        {userType === 'merchant' && (
          <div className="space-y-6">
            
            {/* Merchant Sub-Header: Business Switcher & District Tag */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E8E4]">
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#6B7280] font-medium">Active Store Outlet:</span>
                <div className="relative">
                  <select
                    value={selectedBusinessId}
                    onChange={(e) => setSelectedBusinessId(e.target.value)}
                    className="appearance-none pl-3 pr-8 py-1.5 rounded-xl bg-white border border-[#E8E8E4] text-xs font-semibold text-[#141518] shadow-sm cursor-pointer outline-none focus:border-[#141518]"
                  >
                    {store.businesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.area}, Mumbai)
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Cashier Badge */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#6B7280]">Logged in Cashier:</span>
                <span className="font-semibold text-[#141518] bg-white px-2.5 py-1 rounded-lg border border-[#E8E8E4]">
                  {currentStaff.name} ({currentStaff.role})
                </span>
              </div>
            </div>

            {/* Merchant Navigation Sub-Bar (Mobile & Touch Accessible) */}
            <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-2 text-xs font-semibold">
              <button
                onClick={() => setMerchantTab('overview')}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors ${
                  merchantTab === 'overview' ? 'bg-[#141518] text-white' : 'bg-white text-[#6B7280] border border-[#E8E8E4]'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setMerchantTab('terminal')}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors ${
                  merchantTab === 'terminal' ? 'bg-[#141518] text-white' : 'bg-white text-[#6B7280] border border-[#E8E8E4]'
                }`}
              >
                Terminal
              </button>
              <button
                onClick={() => setMerchantTab('programmes')}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors ${
                  merchantTab === 'programmes' ? 'bg-[#141518] text-white' : 'bg-white text-[#6B7280] border border-[#E8E8E4]'
                }`}
              >
                Programmes
              </button>
              <button
                onClick={() => setMerchantTab('customers')}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors ${
                  merchantTab === 'customers' ? 'bg-[#141518] text-white' : 'bg-white text-[#6B7280] border border-[#E8E8E4]'
                }`}
              >
                Customers
              </button>
              <button
                onClick={() => setMerchantTab('standee')}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors ${
                  merchantTab === 'standee' ? 'bg-[#141518] text-white' : 'bg-white text-[#6B7280] border border-[#E8E8E4]'
                }`}
              >
                Standee
              </button>
              <button
                onClick={() => setMerchantTab('settings')}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-colors ${
                  merchantTab === 'settings' ? 'bg-[#141518] text-white' : 'bg-white text-[#6B7280] border border-[#E8E8E4]'
                }`}
              >
                Settings
              </button>
            </div>

            {/* Active Tab Screen */}
            {merchantTab === 'overview' && (
              <OverviewView
                business={business}
                programmes={programmes}
                customers={customers}
                memberships={memberships}
                transactions={transactions}
                onNavigate={(t) => setMerchantTab(t)}
              />
            )}

            {merchantTab === 'terminal' && (
              <StampStaffTerminal
                business={business}
                programmes={programmes}
                customers={customers}
                staffMembers={businessStaff}
                currentStaff={currentStaff}
              />
            )}

            {merchantTab === 'programmes' && (
              <ProgrammesView
                business={business}
                programmes={programmes}
              />
            )}

            {merchantTab === 'customers' && (
              <CustomersView
                business={business}
                customers={customers}
                memberships={memberships}
                transactions={transactions}
                programmes={programmes}
                onSelectCustomerCard={handleSelectCustomerFromAdmin}
              />
            )}

            {merchantTab === 'standee' && (
              <CounterStandeeView
                business={business}
                programme={activeProgramme}
              />
            )}

            {merchantTab === 'staff' && (
              <StaffTeamView
                business={business}
                staff={businessStaff}
                currentStaff={currentStaff}
                onSwitchStaff={(m) => setCurrentStaff(m)}
              />
            )}

            {merchantTab === 'settings' && (
              <SettingsView
                business={business}
                onOpenAppleWalletModal={() => setShowWalletModal(true)}
              />
            )}

          </div>
        )}

        {/* =====================================================================
            B. CUSTOMER DIGITAL PASS (MOBILE-FIRST)
            ===================================================================== */}
        {userType === 'customer' && (
          <div className="space-y-6">
            
            {/* Customer Switcher Strip (For demo testing) */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-white border border-[#E8E8E4] text-xs">
              <span className="text-[#6B7280]">Previewing as Customer:</span>
              <div className="flex items-center gap-2">
                <select
                  value={selectedCardToken}
                  onChange={(e) => setSelectedCardToken(e.target.value)}
                  className="px-2.5 py-1 rounded-xl bg-[#F6F6F4] border border-[#E8E8E4] text-xs font-semibold outline-none cursor-pointer"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.cardToken}>
                      {c.displayName} ({c.cardToken})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {merchantTab === 'customer_enroll' ? (
              <CustomerEnrollView
                business={business}
                programme={activeProgramme}
                onEnrolled={(token) => {
                  setSelectedCardToken(token);
                  setMerchantTab('customer_card');
                }}
              />
            ) : (
              <CustomerLoyaltyCard
                business={business}
                programme={activeProgramme}
                customer={currentCustomer}
                membership={currentMembership}
                transactions={customerTransactions}
              />
            )}

          </div>
        )}

        {/* =====================================================================
            C. PLATFORM ADMINISTRATOR (SAAS OWNER)
            ===================================================================== */}
        {userType === 'admin' && (
          <PlatformAdminView
            businesses={store.businesses}
            onSelectBusiness={(bizId) => {
              setSelectedBusinessId(bizId);
              setUserType('merchant');
              setMerchantTab('overview');
            }}
          />
        )}

      </main>

      {/* Global Apple Wallet PassKit Diagnostics Modal */}
      <AppleWalletDiagnosticsModal
        isOpen={showWalletModal}
        onClose={() => setShowWalletModal(false)}
        cardToken={selectedCardToken}
      />

      {/* Global Founder Setup & Manual Steps Guide Modal */}
      <SetupGuideModal
        isOpen={showDocsModal}
        onClose={() => setShowDocsModal(false)}
      />

      {/* Footer */}
      <footer className="mt-auto py-6 border-t border-[#E8E8E4] text-center text-xs text-[#6B7280] space-y-1 bg-[#FFFFFF]">
        <div>
          LOOPLY · Digital Loyalty Platform for Mumbai Businesses · Currency: INR (₹)
        </div>
        <div className="text-[11px] text-[#9CA3AF]">
          Subko Coffee, Bandra · Truefitt &amp; Hill, Colaba · Bombay Sweet Shop, Byculla · Reset Fitness, Bandra
        </div>
      </footer>

    </div>
  );
}
