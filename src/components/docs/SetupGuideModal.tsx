import React from 'react';
import { X, Shield, Key, Database, CheckCircle2, Copy, ExternalLink, Terminal } from 'lucide-react';

interface SetupGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SetupGuideModal: React.FC<SetupGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl border border-[#E8E8E4] shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E8E4] bg-[#FBFBFA]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#141518] text-[#D4FF00] flex items-center justify-center font-bold text-xs">
              L
            </div>
            <div>
              <h2 className="text-base font-bold text-[#141518]">Manual Setup &amp; Deployment Guide</h2>
              <p className="text-xs text-[#6B7280]">
                Everything the founder needs to configure Apple Developer &amp; Supabase
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-[#141518]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-[#374151]">
          
          {/* Summary Box */}
          <div className="p-4 rounded-xl bg-[#F6F6F4] border border-[#E8E8E4] space-y-2">
            <h3 className="font-semibold text-xs text-[#141518]">What Has Been Implemented:</h3>
            <ul className="list-disc list-inside space-y-1 text-[#4B5563] text-[11px]">
              <li>Complete Apple PassKit <code className="font-mono">pass.json</code> specification with storeCard layout, electric-lime styling, QR codes, and multi-tier rewards.</li>
              <li>Server-side PKCS#7 / CMS cryptographic signature engine with SHA1 manifest generation.</li>
              <li>Full 5-endpoint Apple Wallet Web Service (registration, pass retrieval, device list, deletion, device log).</li>
              <li>Silent APNs pass update notification dispatcher connected to stamp awards and reward redemptions.</li>
              <li>Complete PostgreSQL schema with Row Level Security (RLS) policies and atomic transaction stored procedures.</li>
              <li>Mobile-first customer pass with dynamic QR codes and cashier fast-terminal.</li>
            </ul>
          </div>

          {/* Manual Steps Checklist */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#141518] border-b border-[#E8E8E4] pb-2">
              Remaining Manual Steps for Live Production
            </h3>

            {/* Step 1 */}
            <div className="p-4 rounded-xl border border-[#E8E8E4] space-y-2 bg-white">
              <div className="flex items-center gap-2 font-semibold text-xs text-[#141518]">
                <span className="w-5 h-5 rounded-full bg-[#141518] text-[#D4FF00] flex items-center justify-center text-[10px] font-mono">1</span>
                <span>Obtain Apple Developer Account ($99/year - only when ready to launch)</span>
              </div>
              <p className="text-[11px] text-[#6B7280] pl-7">
                Under our Zero-Cost policy, do not purchase this until ready. In the meantime, the app runs with full QR pass capability on web.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-4 rounded-xl border border-[#E8E8E4] space-y-2 bg-white">
              <div className="flex items-center gap-2 font-semibold text-xs text-[#141518]">
                <span className="w-5 h-5 rounded-full bg-[#141518] text-[#D4FF00] flex items-center justify-center text-[10px] font-mono">2</span>
                <span>Register Pass Type ID &amp; Generate Certificate</span>
              </div>
              <div className="text-[11px] text-[#4B5563] pl-7 space-y-1.5">
                <p>1. Go to <a href="https://developer.apple.com/account/resources/identifiers/list/passTypeId" target="_blank" rel="noreferrer" className="text-blue-600 underline">developer.apple.com/account</a> &gt; Identifiers &gt; Pass Type IDs.</p>
                <p>2. Create identifier (e.g. <code className="font-mono bg-[#F6F6F4] px-1 rounded">pass.com.looply.loyalty</code>).</p>
                <p>3. Generate CSR from Mac Keychain Access and submit to Apple to obtain <code className="font-mono">pass.cer</code>.</p>
                <p>4. Export private key as <code className="font-mono">pass_key.p12</code>.</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-4 rounded-xl border border-[#E8E8E4] space-y-2 bg-white">
              <div className="flex items-center gap-2 font-semibold text-xs text-[#141518]">
                <span className="w-5 h-5 rounded-full bg-[#141518] text-[#D4FF00] flex items-center justify-center text-[10px] font-mono">3</span>
                <span>Convert to PEM Strings and Add to Environment</span>
              </div>
              <div className="pl-7 space-y-2">
                <div className="bg-[#141518] text-[#D4FF00] p-3 rounded-lg font-mono text-[11px] space-y-1">
                  <div># Convert certificate to PEM</div>
                  <div className="text-white">openssl x509 -inform der -in pass.cer -out pass_cert.pem</div>
                  <div className="mt-1"># Convert key to PEM</div>
                  <div className="text-white">openssl pkcs12 -in pass_key.p12 -out pass_key.pem -nodes</div>
                  <div className="mt-1"># Download WWDR G4 intermediate</div>
                  <div className="text-white">curl -o wwdr.cer https://www.apple.com/certificateauthority/AppleWWDRCAG4.cer</div>
                  <div className="text-white">openssl x509 -inform der -in wwdr.cer -out wwdr_cert.pem</div>
                </div>
                <p className="text-[11px] text-[#6B7280]">
                  Set the environment variables: <code className="font-mono">APPLE_PASS_CERT_PEM</code>, <code className="font-mono">APPLE_PASS_KEY_PEM</code>, <code className="font-mono">APPLE_WWDR_CERT_PEM</code>, <code className="font-mono">APPLE_PASS_TYPE_IDENTIFIER</code>, and <code className="font-mono">APPLE_TEAM_IDENTIFIER</code>.
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="p-4 rounded-xl border border-[#E8E8E4] space-y-2 bg-white">
              <div className="flex items-center gap-2 font-semibold text-xs text-[#141518]">
                <span className="w-5 h-5 rounded-full bg-[#141518] text-[#D4FF00] flex items-center justify-center text-[10px] font-mono">4</span>
                <span>Deploy Supabase PostgreSQL Database (Free Tier)</span>
              </div>
              <div className="text-[11px] text-[#4B5563] pl-7 space-y-1">
                <p>1. Create a free project at <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-blue-600 underline">supabase.com</a>.</p>
                <p>2. Open SQL Editor and paste the contents of <code className="font-mono bg-[#F6F6F4] px-1 rounded">/src/lib/schema.sql</code>.</p>
                <p>3. Enter your Supabase URL and anon public key in the Looply Settings tab or in <code className="font-mono bg-[#F6F6F4] px-1 rounded">.env</code>.</p>
              </div>
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#E8E8E4] bg-[#FBFBFA] flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold bg-[#141518] text-white rounded-xl hover:bg-black transition-colors"
          >
            Got It
          </button>
        </div>

      </div>
    </div>
  );
};
