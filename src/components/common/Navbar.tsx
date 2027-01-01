import React from 'react';

interface NavbarProps {
  activeView: string;
  onNavigate: (view: string) => void;
  userType: 'merchant' | 'customer' | 'admin';
  onChangeUserType: (type: 'merchant' | 'customer' | 'admin') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  userType,
  onChangeUserType,
}) => {
  return (
    <header className="print:hidden sticky top-0 z-40 bg-[#FFFFFF]/90 backdrop-blur-md border-b border-[#E8E8E4]">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 md:gap-8 px-4 sm:px-6 h-16">
        
        {/* Zone 1: Single element brand wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={() => onNavigate('overview')}
            className="flex items-center gap-1.5 text-lg font-extrabold tracking-tight text-[#141518] whitespace-nowrap cursor-pointer select-none"
          >
            <span>LOOPLY</span>
            <span className="w-2 h-2 rounded-full bg-[#D4FF00] inline-block" />
          </button>
        </div>

        {/* Zone 2: Concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#6B7280]">
          {userType === 'merchant' && (
            <>
              <button
                onClick={() => onNavigate('overview')}
                className={`whitespace-nowrap transition-colors hover:text-[#141518] py-1 ${
                  activeView === 'overview' ? 'text-[#141518] border-b-2 border-[#141518]' : ''
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => onNavigate('terminal')}
                className={`whitespace-nowrap transition-colors hover:text-[#141518] py-1 ${
                  activeView === 'terminal' ? 'text-[#141518] border-b-2 border-[#141518]' : ''
                }`}
              >
                Terminal
              </button>
              <button
                onClick={() => onNavigate('programmes')}
                className={`whitespace-nowrap transition-colors hover:text-[#141518] py-1 ${
                  activeView === 'programmes' ? 'text-[#141518] border-b-2 border-[#141518]' : ''
                }`}
              >
                Programmes
              </button>
              <button
                onClick={() => onNavigate('customers')}
                className={`whitespace-nowrap transition-colors hover:text-[#141518] py-1 ${
                  activeView === 'customers' ? 'text-[#141518] border-b-2 border-[#141518]' : ''
                }`}
              >
                Customers
              </button>
              <button
                onClick={() => onNavigate('standee')}
                className={`whitespace-nowrap transition-colors hover:text-[#141518] py-1 ${
                  activeView === 'standee' ? 'text-[#141518] border-b-2 border-[#141518]' : ''
                }`}
              >
                Counter QR
              </button>
              <button
                onClick={() => onNavigate('staff')}
                className={`whitespace-nowrap transition-colors hover:text-[#141518] py-1 ${
                  activeView === 'staff' ? 'text-[#141518] border-b-2 border-[#141518]' : ''
                }`}
              >
                Team
              </button>
              <button
                onClick={() => onNavigate('settings')}
                className={`whitespace-nowrap transition-colors hover:text-[#141518] py-1 ${
                  activeView === 'settings' ? 'text-[#141518] border-b-2 border-[#141518]' : ''
                }`}
              >
                Settings
              </button>
            </>
          )}

          {userType === 'customer' && (
            <>
              <button
                onClick={() => onNavigate('customer_card')}
                className={`whitespace-nowrap transition-colors hover:text-[#141518] py-1 ${
                  activeView === 'customer_card' ? 'text-[#141518] border-b-2 border-[#141518]' : ''
                }`}
              >
                My Card
              </button>
              <button
                onClick={() => onNavigate('customer_enroll')}
                className={`whitespace-nowrap transition-colors hover:text-[#141518] py-1 ${
                  activeView === 'customer_enroll' ? 'text-[#141518] border-b-2 border-[#141518]' : ''
                }`}
              >
                Join a Card
              </button>
            </>
          )}

          {userType === 'admin' && (
            <button
              onClick={() => onNavigate('admin')}
              className="text-[#141518] border-b-2 border-[#141518] py-1 whitespace-nowrap"
            >
              All businesses
            </button>
          )}
        </nav>

        {/* Zone 3: 1 Primary Action / Experience Switcher */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center bg-[#F6F6F4] p-1 rounded-xl border border-[#E8E8E4] text-[11px] font-semibold">
            <button
              onClick={() => onChangeUserType('merchant')}
              className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap ${
                userType === 'merchant'
                  ? 'bg-white text-[#141518] shadow-sm'
                  : 'text-[#6B7280] hover:text-[#141518]'
              }`}
            >
              Business
            </button>
            <button
              onClick={() => onChangeUserType('customer')}
              className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap ${
                userType === 'customer'
                  ? 'bg-white text-[#141518] shadow-sm'
                  : 'text-[#6B7280] hover:text-[#141518]'
              }`}
            >
              Customer
            </button>
            <button
              onClick={() => onChangeUserType('admin')}
              className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap ${
                userType === 'admin'
                  ? 'bg-white text-[#141518] shadow-sm'
                  : 'text-[#6B7280] hover:text-[#141518]'
              }`}
            >
              Admin
            </button>
          </div>
        </div>

      </div>
    </header>
  );
};
