import React, { useState } from 'react';
import { UserCheck, Shield, Key, Plus, Lock, CheckCircle2 } from 'lucide-react';
import { StaffMember, Business, UserRole } from '../../types/index.ts';

interface StaffTeamViewProps {
  business: Business;
  staff: StaffMember[];
  currentStaff: StaffMember;
  onSwitchStaff: (member: StaffMember) => void;
}

export const StaffTeamView: React.FC<StaffTeamViewProps> = ({
  business,
  staff,
  currentStaff,
  onSwitchStaff,
}) => {
  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#141518]">Team</h1>
        <p className="text-xs text-[#6B7280]">
          Who can use the terminal at {business.name}. Every stamp records who gave it.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {staff.map((member) => {
          const isCurrent = currentStaff.id === member.id;
          return (
            <div
              key={member.id}
              className={`p-5 rounded-2xl bg-white border transition-all space-y-4 ${
                isCurrent 
                  ? 'border-[#141518] shadow-md ring-1 ring-[#141518]' 
                  : 'border-[#E8E8E4] hover:shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#141518] text-[#D4FF00] flex items-center justify-center font-bold text-xs">
                    {member.name[0]}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#141518]">{member.name}</h3>
                    <p className="text-[11px] text-[#6B7280]">{member.email}</p>
                  </div>
                </div>

                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#F6F6F4] text-[#4B5563] border border-[#E8E8E4]">
                  {member.role}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#FBFBFA] border border-[#E8E8E4] flex items-center justify-between text-xs font-mono">
                <span className="text-[#6B7280]">Terminal PIN</span>
                <span className="font-bold text-[#141518]">••••</span>
              </div>

              <div className="pt-2 flex items-center justify-between">
                {isCurrent ? (
                  <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    On the terminal now
                  </span>
                ) : (
                  <button
                    onClick={() => onSwitchStaff(member)}
                    className="text-xs font-semibold text-[#141518] hover:underline"
                  >
                    Switch to {member.name.split(' ')[0]}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Roles & Permissions Explanation Card */}
      <div className="p-5 rounded-2xl bg-white border border-[#E8E8E4] space-y-3 text-xs">
        <h3 className="font-semibold text-[#141518] flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-[#141518]" />
          Planned roles
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[#4B5563]">
          <div className="p-3 rounded-xl bg-[#F6F6F4] space-y-1">
            <strong className="text-[#141518] block">Owner:</strong>
            Edit the business, set up programmes, see reports and manage staff.
          </div>
          <div className="p-3 rounded-xl bg-[#F6F6F4] space-y-1">
            <strong className="text-[#141518] block">Manager:</strong>
            Give stamps, redeem rewards, see customers and fix mistakes.
          </div>
          <div className="p-3 rounded-xl bg-[#F6F6F4] space-y-1">
            <strong className="text-[#141518] block">Staff / Cashier:</strong>
            Give stamps and redeem rewards at the counter.
          </div>
        </div>
        <p className="text-[#6B7280]">This demo does not check PINs or limit what each role can do.</p>
      </div>

    </div>
  );
};
