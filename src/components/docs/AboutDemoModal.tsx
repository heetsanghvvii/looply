import React from 'react';
import { X } from 'lucide-react';
import { REPO_URL } from '../../lib/links.ts';

interface AboutDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SECTIONS: Array<{ title: string; items: string[] }> = [
  {
    title: 'Try this',
    items: [
      'Business: open the terminal, pick Diya Sharma and redeem their full card.',
      'Customer: see the web card update, then join as a new customer.',
      'Use "Reset demo" in the top bar to start again.',
    ],
  },
  {
    title: 'What works',
    items: [
      'Joining, awarding stamps, redeeming rewards and the activity log, all saved in this browser.',
      'Join and card links with real QR codes.',
    ],
  },
  {
    title: 'What is not live',
    items: [
      'Businesses, customers and numbers are made up.',
      'There is no shared database, so a card made on your phone will not appear on your laptop.',
      'Apple Wallet needs a server and paid Apple certificates. Google Wallet is on the roadmap.',
      'Staff type the card code or name. Camera scanning is on the roadmap.',
    ],
  },
];

export const AboutDemoModal: React.FC<AboutDemoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="About this demo">
      <div className="relative w-full max-w-xl max-h-[90vh] bg-white rounded-2xl border border-[#E8E8E4] shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E8E4] bg-[#FBFBFA]">
          <div>
            <h2 className="text-base font-bold text-[#141518]">About this demo</h2>
            <p className="text-xs text-[#6B7280]">A product prototype by Heet Sanghvi, Product Manager</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-[#141518]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm text-[#374151]">
          <p>
            Looply replaces the paper stamp card at a cafe, salon or bakery. The customer scans a QR at the
            counter and gets a card on their phone, with no app to install.
          </p>
          {SECTIONS.map((section) => (
            <div key={section.title} className="space-y-1.5">
              <h3 className="font-semibold text-[#141518]">{section.title}</h3>
              <ul className="list-disc pl-5 space-y-1 text-xs leading-relaxed text-[#4B5563]">
                {section.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          ))}
        </div>

        <div className="px-6 py-3.5 border-t border-[#E8E8E4] bg-[#FBFBFA] flex items-center justify-between gap-3 text-xs font-semibold">
          <a href={`${REPO_URL}/blob/main/docs/PRD.md`} target="_blank" rel="noreferrer" className="underline text-[#141518]">
            Read the PRD
          </a>
          <button onClick={onClose} className="px-4 py-2 bg-[#141518] text-white rounded-xl hover:bg-black transition-colors">
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
