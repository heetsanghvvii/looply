import React, { useState, useEffect } from 'react';
import { 
  X, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Download, 
  Key, 
  FileCode, 
  BellRing, 
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';

interface AppleWalletDiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  cardToken: string;
}

export const AppleWalletDiagnosticsModal: React.FC<AppleWalletDiagnosticsModalProps> = ({
  isOpen,
  onClose,
  cardToken,
}) => {
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'status' | 'guide' | 'json' | 'webservice'>('status');
  const [passJson, setPassJson] = useState<any>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const fetchStatus = async () => {
    setLoading(true);
    setDownloadError(null);
    try {
      const res = await fetch('/api/wallet/config-status');
      const data = await res.json();
      setStatus(data);

      const jsonRes = await fetch(`/api/wallet/passes/${cardToken}/preview-json`);
      const jsonData = await jsonRes.json();
      setPassJson(jsonData);
    } catch (e: any) {
      console.error('Failed to load wallet status:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
    }
  }, [isOpen, cardToken]);

  if (!isOpen) return null;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleTestDownload = async () => {
    setDownloadError(null);
    try {
      const res = await fetch(`/api/wallet/passes/${cardToken}/download`);
      if (!res.ok) {
        const errorData = await res.json();
        setDownloadError(errorData.message || errorData.error || 'Server rejected pass generation');
      } else {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `looply-${cardToken}.pkpass`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } catch (err: any) {
      setDownloadError(err.message || 'Network error downloading pass');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-[#FFFFFF] rounded-2xl border border-[#E8E8E4] shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E8E4] bg-[#FBFBFA]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#141518] flex items-center justify-center text-[#D4FF00]">
              <svg className="w-5 h-5 fill-current" viewBox="0 0 170 170">
                <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.08-7.77-7.93-12.23-14.54-6.3-9.27-11.3-20.08-14.99-32.42-3.7-12.35-5.54-23.77-5.54-34.28 0-14.77 3.73-26.78 11.19-36.03 7.46-9.25 16.76-13.97 27.91-14.15 4.35 0 9.28 1.15 14.79 3.44 5.51 2.3 9.4 3.51 11.66 3.65 1.77-.24 5.76-1.5 11.96-3.78 6.2-2.28 11.25-3.32 15.15-3.12 11.45.58 20.67 4.7 27.67 12.35-9.87 5.96-14.7 14.17-14.49 24.64.21 8.27 3.36 15.34 9.46 21.2 6.1 5.86 13.41 9.24 21.94 10.15-2.29 7.02-5.1 14.37-8.43 22.04zM119.22 33.55c0-6.84 2.5-13.3 7.51-19.38 5.01-6.08 11.28-10.22 18.82-12.42.54 3.01.81 5.9.81 8.68 0 6.64-2.58 13.16-7.75 19.57-5.17 6.4-11.41 10.36-18.72 11.87-.27-2.6-.67-5.38-.67-8.32z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#141518]">Apple Wallet Integration & Status</h2>
              <p className="text-xs text-[#6B7280]">
                PassKit storeCard generator, cryptographic CMS signatures & Apple Web Service
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-[#141518] hover:bg-[#F3F4F6] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-6 pt-3 border-b border-[#E8E8E4] bg-[#FFFFFF]">
          <button
            onClick={() => setActiveTab('status')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'status'
                ? 'border-[#141518] text-[#141518] bg-[#FBFBFA]'
                : 'border-transparent text-[#6B7280] hover:text-[#141518]'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            Live Credentials Check
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'guide'
                ? 'border-[#141518] text-[#141518] bg-[#FBFBFA]'
                : 'border-transparent text-[#6B7280] hover:text-[#141518]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Apple Developer Setup Guide
          </button>
          <button
            onClick={() => setActiveTab('json')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'json'
                ? 'border-[#141518] text-[#141518] bg-[#FBFBFA]'
                : 'border-transparent text-[#6B7280] hover:text-[#141518]'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            Inspect pass.json
          </button>
          <button
            onClick={() => setActiveTab('webservice')}
            className={`px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'webservice'
                ? 'border-[#141518] text-[#141518] bg-[#FBFBFA]'
                : 'border-transparent text-[#6B7280] hover:text-[#141518]'
            }`}
          >
            <BellRing className="w-3.5 h-3.5" />
            Apple Web Service & APNs
          </button>
        </div>

        {/* Body content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-[#6B7280]">
              <RefreshCw className="w-6 h-6 animate-spin text-[#141518]" />
              <p className="text-xs">Inspecting server Apple Wallet certificates & configuration...</p>
            </div>
          ) : activeTab === 'status' ? (
            <div className="space-y-5">
              {/* Overall Banner */}
              <div className={`p-4 rounded-xl border flex items-start gap-3 ${
                status?.isConfigured
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50/70 border-amber-200 text-amber-900'
              }`}>
                {status?.isConfigured ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div className="text-sm font-semibold">
                    {status?.isConfigured 
                      ? 'Apple Wallet Server Ready (Live .pkpass signing active)' 
                      : 'Apple Developer Certificates Needed on Server'}
                  </div>
                  <p className="text-xs leading-relaxed opacity-90">
                    {status?.statusMessage}
                  </p>
                </div>
              </div>

              {/* Requirement Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                
                {/* 1. Pass Type ID */}
                <div className="p-3.5 rounded-xl border border-[#E8E8E4] bg-[#FFFFFF] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#141518]">Pass Type Identifier</span>
                    {status?.passTypeIdConfigured ? (
                      <span className="text-[11px] font-mono text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Configured
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-amber-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Missing
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono bg-[#F6F6F4] px-2 py-1 rounded text-[#4B5563] truncate">
                    {status?.passTypeIdValue || 'APPLE_PASS_TYPE_IDENTIFIER not set'}
                  </div>
                  <p className="text-[11px] text-[#6B7280]">
                    Registered on developer.apple.com (e.g. <code className="font-mono">pass.com.looply.loyalty</code>)
                  </p>
                </div>

                {/* 2. Team ID */}
                <div className="p-3.5 rounded-xl border border-[#E8E8E4] bg-[#FFFFFF] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#141518]">Apple Team ID (10 chars)</span>
                    {status?.teamIdConfigured ? (
                      <span className="text-[11px] font-mono text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Configured
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-amber-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Missing
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono bg-[#F6F6F4] px-2 py-1 rounded text-[#4B5563] truncate">
                    {status?.teamIdValue || 'APPLE_TEAM_IDENTIFIER not set'}
                  </div>
                  <p className="text-[11px] text-[#6B7280]">
                    Your 10-character Apple Developer Account Team Identifier
                  </p>
                </div>

                {/* 3. Pass Certificate */}
                <div className="p-3.5 rounded-xl border border-[#E8E8E4] bg-[#FFFFFF] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#141518]">Pass Type Certificate</span>
                    {status?.passCertValid ? (
                      <span className="text-[11px] font-mono text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Valid
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-amber-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Pending
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#4B5563]">
                    {status?.passCertValid ? (
                      <span className="font-mono text-emerald-700">Expires: {new Date(status.passCertExpiresAt).toLocaleDateString()}</span>
                    ) : (
                      <span className="text-amber-700">Requires APPLE_PASS_CERT_PEM</span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#6B7280]">
                    Issued by Apple for your Pass Type ID to sign the manifest
                  </p>
                </div>

                {/* 4. Private Key */}
                <div className="p-3.5 rounded-xl border border-[#E8E8E4] bg-[#FFFFFF] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#141518]">Pass Signing Private Key</span>
                    {status?.passKeyValid ? (
                      <span className="text-[11px] font-mono text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Ready
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-amber-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Pending
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#4B5563]">
                    {status?.passKeyValid ? (
                      <span className="font-mono text-emerald-700">RSA Key Loaded securely</span>
                    ) : (
                      <span className="text-amber-700">Requires APPLE_PASS_KEY_PEM</span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#6B7280]">
                    Private key corresponding to the CSR used to generate cert
                  </p>
                </div>

                {/* 5. Apple WWDR G4 Certificate */}
                <div className="p-3.5 rounded-xl border border-[#E8E8E4] bg-[#FFFFFF] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#141518]">Apple WWDR G4 Intermediate</span>
                    {status?.wwdrCertValid ? (
                      <span className="text-[11px] font-mono text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Valid
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-amber-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Pending
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#4B5563]">
                    {status?.wwdrCertValid ? (
                      <span className="font-mono text-emerald-700">Apple PKI Trust Established</span>
                    ) : (
                      <span className="text-amber-700">Requires APPLE_WWDR_CERT_PEM</span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#6B7280]">
                    Apple Worldwide Developer Relations Certification Authority
                  </p>
                </div>

                {/* 6. Push Notifications (APNs) */}
                <div className="p-3.5 rounded-xl border border-[#E8E8E4] bg-[#FFFFFF] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#141518]">APNs Push Updates</span>
                    {status?.apnsConfigured ? (
                      <span className="text-[11px] font-mono text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Enabled
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono text-neutral-500 flex items-center gap-1">
                        Manual Refresh
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#4B5563]">
                    {status?.registeredDevicesCount || 0} device(s) registered
                  </div>
                  <p className="text-[11px] text-[#6B7280]">
                    Triggers silent pushes when customer earns stamps or redeems
                  </p>
                </div>

              </div>

              {/* Action test area */}
              <div className="p-4 rounded-xl bg-[#F6F6F4] border border-[#E8E8E4] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-semibold text-[#141518]">Test .pkpass Generation for Card: {cardToken}</h3>
                    <p className="text-[11px] text-[#6B7280]">
                      Calls <code className="font-mono text-[10px] bg-white px-1.5 py-0.5 rounded border border-[#E8E8E4]">GET /api/wallet/passes/{cardToken}/download</code>
                    </p>
                  </div>
                  <button
                    onClick={handleTestDownload}
                    className="px-3.5 py-2 text-xs font-semibold bg-[#141518] text-white rounded-lg hover:bg-black transition-colors flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-[#D4FF00]" />
                    Test Pass Download
                  </button>
                </div>

                {downloadError && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">PassKit Server Response: </span>
                      {downloadError}
                    </div>
                  </div>
                )}
              </div>

            </div>
          ) : activeTab === 'guide' ? (
            <div className="space-y-4 text-xs text-[#374151]">
              <div className="p-3.5 bg-blue-50/60 border border-blue-200 rounded-xl text-blue-900 text-xs">
                <span className="font-semibold">Zero-Cost Policy Notice: </span>
                Apple charges $99/year for an Apple Developer Account. Do NOT purchase this account until you are ready to launch in production. The app runs in fully functional Demo Mode with QR codes and web passes in the meantime.
              </div>

              <div className="space-y-3">
                <div className="border border-[#E8E8E4] rounded-xl p-4 bg-[#FFFFFF]">
                  <h3 className="text-xs font-semibold text-[#141518] mb-1">Step 1: Register Pass Type ID in Apple Developer Portal</h3>
                  <p className="text-[11px] text-[#6B7280] mb-2">
                    Visit <a href="https://developer.apple.com/account/resources/identifiers/list/passTypeId" target="_blank" rel="noreferrer" className="text-blue-600 underline">Apple Developer Certificates & Identifiers</a>.
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-[11px] text-[#4B5563]">
                    <li>Click <strong>+</strong> to add an Identifier, choose <strong>Pass Type IDs</strong>.</li>
                    <li>Description: <code className="font-mono bg-[#F6F6F4] px-1 rounded">Looply Mumbai Loyalty Pass</code></li>
                    <li>Identifier: <code className="font-mono bg-[#F6F6F4] px-1 rounded">pass.com.looply.loyalty</code> (or your custom domain).</li>
                  </ol>
                </div>

                <div className="border border-[#E8E8E4] rounded-xl p-4 bg-[#FFFFFF]">
                  <h3 className="text-xs font-semibold text-[#141518] mb-1">Step 2: Create Pass Type ID Certificate</h3>
                  <ol className="list-decimal list-inside space-y-1 text-[11px] text-[#4B5563]">
                    <li>On Mac, open <strong>Keychain Access &gt; Certificate Assistant &gt; Request a Certificate from a Certificate Authority</strong>.</li>
                    <li>Save the CSR file to your computer.</li>
                    <li>In Apple Developer portal under your Pass Type ID, click <strong>Create Certificate</strong> and upload the CSR.</li>
                    <li>Download the resulting <code className="font-mono">pass.cer</code> file.</li>
                  </ol>
                </div>

                <div className="border border-[#E8E8E4] rounded-xl p-4 bg-[#FFFFFF]">
                  <h3 className="text-xs font-semibold text-[#141518] mb-1">Step 3: Convert to PEM format for the Server</h3>
                  <p className="text-[11px] text-[#6B7280] mb-2">Run these standard OpenSSL commands in your terminal:</p>
                  <div className="bg-[#141518] text-[#D4FF00] p-3 rounded-lg font-mono text-[11px] space-y-1">
                    <div># 1. Convert downloaded certificate to PEM</div>
                    <div className="text-white">openssl x509 -inform der -in pass.cer -out pass_cert.pem</div>
                    <div className="mt-2"># 2. Export private key from Keychain as .p12 and convert to PEM</div>
                    <div className="text-white">openssl pkcs12 -in pass_key.p12 -out pass_key.pem -nodes</div>
                    <div className="mt-2"># 3. Download Apple WWDR G4 intermediate certificate</div>
                    <div className="text-white">curl -o wwdr_g4.cer https://www.apple.com/certificateauthority/AppleWWDRCAG4.cer</div>
                    <div className="text-white">openssl x509 -inform der -in wwdr_g4.cer -out wwdr_cert.pem</div>
                  </div>
                </div>

                <div className="border border-[#E8E8E4] rounded-xl p-4 bg-[#FFFFFF]">
                  <h3 className="text-xs font-semibold text-[#141518] mb-1">Step 4: Add to Environment Variables</h3>
                  <p className="text-[11px] text-[#6B7280] mb-2">Paste the contents of <code className="font-mono">pass_cert.pem</code>, <code className="font-mono">pass_key.pem</code>, and <code className="font-mono">wwdr_cert.pem</code> into your server environment variables or Cloud Run secrets.</p>
                </div>
              </div>
            </div>
          ) : activeTab === 'json' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#6B7280]">
                  Official PassKit specification schema for card token: <strong className="text-[#141518]">{cardToken}</strong>
                </span>
                <button
                  onClick={() => handleCopy(JSON.stringify(passJson, null, 2), 'json')}
                  className="px-2.5 py-1 text-xs border border-[#E8E8E4] rounded-md hover:bg-[#F6F6F4] flex items-center gap-1"
                >
                  {copiedKey === 'json' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  Copy JSON
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-[#141518] text-[#F3F4F6] font-mono text-[11px] overflow-x-auto max-h-[350px]">
                {JSON.stringify(passJson, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="space-y-4 text-xs text-[#374151]">
              <div className="p-3.5 bg-[#F6F6F4] border border-[#E8E8E4] rounded-xl space-y-2">
                <h3 className="font-semibold text-xs text-[#141518]">Implemented Apple Wallet Web Service REST Endpoints:</h3>
                <div className="space-y-1.5 font-mono text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded font-semibold text-[10px]">POST</span>
                    <span className="text-[#141518]">/api/wallet/v1/devices/:deviceId/registrations/:passTypeId/:serial</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-semibold text-[10px]">GET</span>
                    <span className="text-[#141518]">/api/wallet/v1/devices/:deviceId/registrations/:passTypeId</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-semibold text-[10px]">GET</span>
                    <span className="text-[#141518]">/api/wallet/v1/passes/:passTypeId/:serialNumber</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 bg-rose-100 text-rose-800 rounded font-semibold text-[10px]">DEL</span>
                    <span className="text-[#141518]">/api/wallet/v1/devices/:deviceId/registrations/:passTypeId/:serial</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded font-semibold text-[10px]">POST</span>
                    <span className="text-[#141518]">/api/wallet/v1/log</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[#E8E8E4] bg-white space-y-2">
                <h4 className="font-semibold text-xs text-[#141518]">Over-The-Air Pass Updates (APNs Push Lifecycle):</h4>
                <p className="text-[11px] leading-relaxed text-[#4B5563]">
                  When staff in Mumbai award a stamp (e.g. at Subko or Truefitt &amp; Hill), Looply's server sends a silent APNs push notification (empty payload <code className="font-mono">{}</code>) to all registered Apple devices. The Apple device immediately wakes up, queries the server for changes, downloads the updated pass, and updates the stamp count on the user's Apple Watch and iPhone lock screen.
                </p>
              </div>

              {status?.recentPushLogs && status.recentPushLogs.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-semibold text-xs text-[#141518]">Recent Push Dispatch Log:</h4>
                  <div className="border border-[#E8E8E4] rounded-lg overflow-hidden divide-y divide-[#E8E8E4] text-[11px]">
                    {status.recentPushLogs.map((log: any, idx: number) => (
                      <div key={idx} className="p-2.5 flex items-center justify-between bg-white">
                        <div className="space-y-0.5">
                          <div className="font-mono text-[#141518]">{log.serialNumber} (token: {log.pushToken})</div>
                          <div className="text-[#6B7280]">{log.message}</div>
                        </div>
                        <span className="text-[10px] text-[#9CA3AF] font-mono">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-[#E8E8E4] bg-[#FBFBFA]">
          <span className="text-[11px] text-[#6B7280]">
            Looply v1.0 · Apple PassKit &amp; Web Service Engine
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-[#141518] bg-white border border-[#E8E8E4] rounded-lg hover:bg-[#F3F4F6] transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
