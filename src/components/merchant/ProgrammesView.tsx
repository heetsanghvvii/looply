import React, { useState } from 'react';
import { 
  Plus, 
  Coffee, 
  Scissors, 
  Cake, 
  Dumbbell, 
  Gift, 
  Star, 
  CheckCircle2, 
  Pause, 
  Play, 
  X,
  Edit2
} from 'lucide-react';
import { LoyaltyProgramme, Business, ProgrammeRewardType } from '../../types/index.ts';
import { store } from '../../lib/store.ts';

interface ProgrammesViewProps {
  business: Business;
  programmes: LoyaltyProgramme[];
}

export const ProgrammesView: React.FC<ProgrammesViewProps> = ({
  business,
  programmes,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [stampsRequired, setStampsRequired] = useState(6);
  const [rewardDescription, setRewardDescription] = useState('');
  const [rewardType, setRewardType] = useState<ProgrammeRewardType>('free_item');
  const [iconType, setIconType] = useState<LoyaltyProgramme['iconType']>('coffee');

  const handleCreateProgramme = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !rewardDescription.trim()) return;

    store.createProgramme({
      businessId: business.id,
      name: name.trim(),
      description: description.trim() || `Earn stamps with every visit. Complete ${stampsRequired} stamps for a free reward.`,
      rewardType,
      stampsRequired: Number(stampsRequired) || 6,
      rewardDescription: rewardDescription.trim(),
      status: 'active',
      iconType,
      startDate: new Date().toISOString().split('T')[0],
    });

    setName('');
    setDescription('');
    setRewardDescription('');
    setShowCreateModal(false);
  };

  const handleToggleStatus = (p: LoyaltyProgramme) => {
    const nextStatus = p.status === 'active' ? 'paused' : 'active';
    store.updateProgramme(p.id, { status: nextStatus });
  };

  const renderIcon = (type: string) => {
    switch (type) {
      case 'coffee': return <Coffee className="w-4 h-4 text-[#141518]" />;
      case 'scissors': return <Scissors className="w-4 h-4 text-[#141518]" />;
      case 'cake': return <Cake className="w-4 h-4 text-[#141518]" />;
      case 'dumbbell': return <Dumbbell className="w-4 h-4 text-[#141518]" />;
      default: return <Gift className="w-4 h-4 text-[#141518]" />;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#141518]">Loyalty Programmes</h1>
          <p className="text-xs text-[#6B7280]">
            Configure stamp cards, rules and reward milestones for {business.name}
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#141518] text-white hover:bg-black flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5 text-[#D4FF00]" />
          Create New Programme
        </button>
      </div>

      {/* Programme Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {programmes.map((p) => {
          const isActive = p.status === 'active';
          return (
            <div
              key={p.id}
              className="p-5 rounded-2xl bg-white border border-[#E8E8E4] space-y-4 hover:shadow-sm transition-shadow flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#F6F6F4] flex items-center justify-center">
                      {renderIcon(p.iconType)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#141518]">{p.name}</h3>
                      <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                      }`}>
                        {p.status}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleStatus(p)}
                    className="p-1.5 text-xs text-[#6B7280] hover:text-[#141518] border border-[#E8E8E4] rounded-lg hover:bg-[#F6F6F4] transition-colors"
                    title={isActive ? 'Pause Programme' : 'Activate Programme'}
                  >
                    {isActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <p className="text-xs text-[#4B5563] leading-relaxed">
                  {p.description}
                </p>

                {/* Milestones Card */}
                <div className="p-3.5 rounded-xl bg-[#FBFBFA] border border-[#E8E8E4] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6B7280]">Stamps Required:</span>
                    <span className="font-mono font-bold text-[#141518]">{p.stampsRequired} stamps</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6B7280]">Reward Unlock:</span>
                    <span className="font-semibold text-[#141518] truncate max-w-[200px]">
                      {p.rewardDescription}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E8E8E4] flex items-center justify-between text-[11px] text-[#6B7280]">
                <span>Type: {p.rewardType.replace('_', ' ')}</span>
                <span className="font-mono">Created {new Date(p.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-lg bg-white rounded-2xl border border-[#E8E8E4] shadow-2xl p-6 space-y-4">
            
            <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-3">
              <h2 className="text-base font-bold text-[#141518]">Create Loyalty Programme</h2>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-[#141518]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProgramme} className="space-y-4 text-xs">
              
              <div className="space-y-1">
                <label className="font-semibold text-[#141518]">Programme Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Specialty Coffee Stamp Card"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#141518]">Customer Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Buy 5 artisanal brews, get your 6th drink free."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-[#141518]">Stamps Required</label>
                  <input
                    type="number"
                    min="2"
                    max="20"
                    required
                    value={stampsRequired}
                    onChange={(e) => setStampsRequired(Number(e.target.value))}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-[#141518]">Card Icon</label>
                  <select
                    value={iconType}
                    onChange={(e) => setIconType(e.target.value as any)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none"
                  >
                    <option value="coffee">Coffee Cup</option>
                    <option value="scissors">Hair &amp; Barber</option>
                    <option value="cake">Pastry &amp; Bakery</option>
                    <option value="dumbbell">Fitness &amp; Gym</option>
                    <option value="gift">Gift / Retail</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-[#141518]">Reward Description</label>
                <input
                  type="text"
                  required
                  value={rewardDescription}
                  onChange={(e) => setRewardDescription(e.target.value)}
                  placeholder="e.g. Free Pour-Over Coffee or Croissant"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F6F6F4] border border-transparent focus:border-[#141518] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8E8E4]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#E8E8E4] font-medium text-[#4B5563] hover:bg-[#F6F6F4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#141518] text-white font-semibold hover:bg-black transition-colors"
                >
                  Create Programme
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
