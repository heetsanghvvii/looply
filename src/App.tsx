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
import { AboutDemoModal } from './components/docs/AboutDemoModal.tsx';
import { store } from './lib/store.ts';
import { cardLink, homeLink, joinLink } from './lib/links.ts';
import { CustomerMembership } from './types/index.ts';
import { ChevronDown } from 'lucide-react';

const MERCHANT_TABS = [
  ['overview', 'Overview'],
  ['terminal', 'Terminal'],
  ['programmes', 'Programmes'],
  ['customers', 'Customers'],
  ['standee', 'Counter QR'],
  ['staff', 'Team'],
  ['settings', 'Settings'],
];

// Card links open with ?card=CODE and the counter QR with ?join=BUSINESS_ID
function readLink() {
  const params = new URLSearchParams(window.location.search);
  const card = params.get('card');
  const join = params.get('join');
  return { card, join: join && store.getBusiness(join) ? join : null };
}

export default function App() {
  const [link] = useState(readLink);

  const [userType, setUserType] = useState<'merchant' | 'customer' | 'admin'>(
    link.card || link.join ? 'customer' : 'merchant'
  );
  const [merchantTab, setMerchantTab] = useState<string>('overview');
  const [customerTab, setCustomerTab] = useState<'customer_card' | 'customer_enroll'>(
    link.join && !link.card ? 'customer_enroll' : 'customer_card'
  );

  const [selectedBusinessId, setSelectedBusinessId] = useState<string>(link.join || store.businesses[0].id);
  const [selectedCardToken, setSelectedCardToken] = useState<string>(link.card || store.customers[0].cardToken);
  const [selectedStaffId, setSelectedStaffId] = useState<string>('');

  // Modals
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  // Sync state with store updates
  const [, setTick] = useState(0);
  useEffect(() => {
    return store.subscribe(() => setTick(t => t + 1));
  }, []);

  // Keep the address bar in step, so refresh, bookmark and "Add to Home Screen"
  // all come back to the same card.
  useEffect(() => {
    const url =
      userType !== 'customer' ? homeLink()
      : customerTab === 'customer_enroll' ? joinLink(selectedBusinessId)
      : cardLink(selectedCardToken);
    window.history.replaceState(null, '', url);
  }, [userType, customerTab, selectedBusinessId, selectedCardToken]);

  const business = store.getBusiness(selectedBusinessId) || store.businesses[0];
  const programmes = store.programmes.filter(p => p.businessId === business.id);
  const activeProgramme = programmes.find(p => p.status === 'active') || programmes[0];
  const customers = store.getCustomersForBusiness(business.id);
  const memberships = store.getMembershipsForBusiness(business.id);
  const transactions = store.getTransactionsForBusiness(business.id);
  const businessStaff = store.staff.filter(s => s.businessId === business.id);
  const currentStaff = businessStaff.find(s => s.id === selectedStaffId) || businessStaff[0];

  // The card on show: this customer's card at the selected business if they have
  // one, otherwise their most recent card anywhere.
  const cardCustomer = store.getCustomerByToken(selectedCardToken);
  const byLatest = (a: CustomerMembership, b: CustomerMembership) =>
    (b.lastStampAt || b.enrolledAt).localeCompare(a.lastStampAt || a.enrolledAt);
  const held = cardCustomer ? store.getMembershipsForCustomer(cardCustomer.id).sort(byLatest) : [];
  const cardMembership = held.find(m => m.businessId === business.id) || held[0];
  const cardProgramme = cardMembership && store.getProgramme(cardMembership.programmeId);
  const cardBusiness = cardMembership && store.getBusiness(cardMembership.businessId);

  const handleSelectCustomerFromAdmin = (token: string) => {
    setSelectedCardToken(token);
    setCustomerTab('customer_card');
    setUserType('customer');
  };

  const handleReset = () => {
    store.resetToSeed();
    setSelectedBusinessId(store.businesses[0].id);
    setSelectedCardToken(store.customers[0].cardToken);
    setCustomerTab('customer_card');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBFA] text-[#141518]">
      
      {/* Sandbox / Demo Status Banner */}
      <DemoBanner
        onOpenAbout={() => setShowAbout(true)}
        onReset={handleReset}
      />

      {/* Top Bar Navigation */}
      <Navbar
        activeView={userType === 'customer' ? customerTab : merchantTab}
        onNavigate={(tab) => {
          if (tab === 'customer_card' || tab === 'customer_enroll') {
            setCustomerTab(tab);
          } else {
            setUserType('merchant');
            setMerchantTab(tab);
          }
        }}
        userType={userType}
        onChangeUserType={(type) => setUserType(type)}
      />

      {/* Main Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* =====================================================================
            A. MERCHANT & STAFF DASHBOARD
            ===================================================================== */}
        {userType === 'merchant' && (
          <div className="space-y-6">
            
            {/* Merchant Sub-Header: Business Switcher & District Tag */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E8E4] print:hidden">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs text-[#6B7280] font-medium shrink-0">Outlet:</span>
                <div className="relative min-w-0">
                  <select
                    value={selectedBusinessId}
                    onChange={(e) => setSelectedBusinessId(e.target.value)}
                    className="appearance-none w-full truncate pl-3 pr-8 py-1.5 rounded-xl bg-white border border-[#E8E8E4] text-xs font-semibold text-[#141518] shadow-sm cursor-pointer outline-none focus:border-[#141518]"
                  >
                    {store.businesses.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}, {b.area}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Cashier Badge */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#6B7280]">Signed in as:</span>
                <span className="font-semibold text-[#141518] bg-white px-2.5 py-1 rounded-lg border border-[#E8E8E4]">
                  {currentStaff ? `${currentStaff.name} (${currentStaff.role})` : 'No staff yet'}
                </span>
              </div>
            </div>

            {/* Merchant Navigation Sub-Bar (Mobile & Touch Accessible) */}
            <div className="flex md:hidden print:hidden items-center gap-1.5 overflow-x-auto pb-2 text-xs font-semibold">
              {MERCHANT_TABS.map(([tab, label]) => (
                <button
                  key={tab}
                  onClick={() => setMerchantTab(tab)}
                  className={`px-3 py-2 rounded-xl whitespace-nowrap transition-colors ${
                    merchantTab === tab ? 'bg-[#141518] text-white' : 'bg-white text-[#6B7280] border border-[#E8E8E4]'
                  }`}
                >
                  {label}
                </button>
              ))}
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

            {merchantTab === 'terminal' && currentStaff && (
              <StampStaffTerminal
                key={business.id}
                business={business}
                programmes={programmes}
                customers={customers}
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

            {merchantTab === 'standee' && activeProgramme && (
              <CounterStandeeView
                business={business}
                programme={activeProgramme}
              />
            )}

            {merchantTab === 'staff' && currentStaff && (
              <StaffTeamView
                business={business}
                staff={businessStaff}
                currentStaff={currentStaff}
                onSwitchStaff={(m) => setSelectedStaffId(m.id)}
              />
            )}

            {merchantTab === 'settings' && (
              <SettingsView
                key={business.id}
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
            
            {/* Demo controls: pick a sample customer, or try joining */}
            <div className="max-w-md mx-auto flex items-center justify-between gap-2 p-3 rounded-2xl bg-white border border-[#E8E8E4] text-xs">
              {customerTab === 'customer_enroll' ? (
                <>
                  <span className="text-[#6B7280]">This is what the counter QR opens.</span>
                  <button onClick={() => setCustomerTab('customer_card')} className="shrink-0 font-semibold underline">
                    See a card
                  </button>
                </>
              ) : (
                <>
                  <label className="flex items-center gap-2 min-w-0">
                    <span className="text-[#6B7280] shrink-0">Viewing as</span>
                    <select
                      value={cardCustomer?.cardToken || ''}
                      onChange={(e) => setSelectedCardToken(e.target.value)}
                      className="min-w-0 px-2.5 py-1 rounded-xl bg-[#F6F6F4] border border-[#E8E8E4] text-xs font-semibold outline-none cursor-pointer"
                    >
                      {!cardCustomer && <option value="">Choose</option>}
                      {store.customers.map((c) => (
                        <option key={c.id} value={c.cardToken}>{c.displayName}</option>
                      ))}
                    </select>
                  </label>
                  <button onClick={() => setCustomerTab('customer_enroll')} className="shrink-0 font-semibold underline">
                    Join as new
                  </button>
                </>
              )}
            </div>

            {customerTab === 'customer_enroll' && activeProgramme ? (
              <CustomerEnrollView
                business={business}
                programme={activeProgramme}
                onEnrolled={(token) => {
                  setSelectedCardToken(token);
                  setCustomerTab('customer_card');
                }}
              />
            ) : cardCustomer && cardMembership && cardProgramme && cardBusiness ? (
              <CustomerLoyaltyCard
                business={cardBusiness}
                programme={cardProgramme}
                customer={cardCustomer}
                membership={cardMembership}
                transactions={store.getTransactionsForCustomer(cardCustomer.id).filter(t => t.programmeId === cardProgramme.id)}
              />
            ) : (
              <div className="max-w-md mx-auto p-8 rounded-2xl bg-white border border-[#E8E8E4] text-center space-y-3">
                <h1 className="text-base font-bold">This card is not on this device</h1>
                <p className="text-xs text-[#6B7280] leading-relaxed">
                  In this demo, a new card is saved only in the browser that made it. Pick a sample customer
                  above, or join to make a new card here.
                </p>
              </div>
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

      <AppleWalletDiagnosticsModal
        isOpen={showWalletModal}
        onClose={() => setShowWalletModal(false)}
        cardToken={customers[0]?.cardToken || selectedCardToken}
      />

      <AboutDemoModal isOpen={showAbout} onClose={() => setShowAbout(false)} />

      {/* Footer */}
      <footer className="mt-auto py-6 px-4 print:hidden border-t border-[#E8E8E4] text-center text-xs text-[#6B7280] space-y-1 bg-[#FFFFFF]">
        <div>
          Looply, a product prototype by{' '}
          <a href="https://github.com/heetsanghvvii" target="_blank" rel="noreferrer" className="underline text-[#141518]">Heet Sanghvi</a>
        </div>
        <div className="text-[11px]">
          Neem &amp; Nimbus Cafe, Comb &amp; Comet Salon, Moonpav Bakery and their customers are made up.
        </div>
      </footer>

    </div>
  );
}
