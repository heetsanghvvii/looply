export type UserRole = 'owner' | 'manager' | 'staff' | 'platform_admin';

export type BusinessCategory = 
  | 'cafe' 
  | 'salon_barber' 
  | 'dessert_bakery' 
  | 'gym_fitness' 
  | 'restaurant' 
  | 'retail' 
  | 'wellness_spa';

export interface Business {
  id: string;
  name: string;
  slug: string;
  category: BusinessCategory;
  tagline: string;
  currency: string; // 'INR'
  city: string; // 'Mumbai'
  area: string; // e.g. 'Bandra West', 'Colaba', 'Khar'
  address: string;
  phone: string;
  email: string;
  logoInitial: string;
  primaryColor?: string;
  accentColor?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProgrammeRewardType = 'free_item' | 'discount_percentage' | 'discount_fixed' | 'service_upgrade';

export interface LoyaltyProgramme {
  id: string;
  businessId: string;
  name: string;
  description: string;
  rewardType: ProgrammeRewardType;
  stampsRequired: number;
  rewardDescription: string;
  status: 'active' | 'paused' | 'archived';
  iconType: 'coffee' | 'scissors' | 'cake' | 'dumbbell' | 'star' | 'gift';
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  cardToken: string; // Unguessable secure token e.g. 'LPL-8F2A-94B1'
  displayName: string;
  phone?: string; // Optional & masked for privacy e.g. '+91 98*** **421'
  email?: string;
  createdAt: string;
  lastVisitAt: string;
}

export interface CustomerMembership {
  id: string;
  businessId: string;
  programmeId: string;
  customerId: string;
  currentStamps: number;
  totalLifetimeStamps: number;
  rewardsEarned: number;
  rewardsRedeemed: number;
  activeRewardAvailable: boolean;
  enrolledAt: string;
  lastStampAt?: string;
}

export type TransactionType = 'stamp_awarded' | 'reward_redeemed' | 'stamp_adjusted';

export interface LoyaltyTransaction {
  id: string;
  idempotencyKey: string;
  businessId: string;
  programmeId: string;
  customerId: string;
  membershipId: string;
  staffId: string;
  staffName: string;
  type: TransactionType;
  stampChange: number; // e.g. +1 or -5 (when redeemed)
  stampsAfter: number;
  notes?: string;
  timestamp: string;
}

export interface RewardRedemption {
  id: string;
  idempotencyKey: string;
  businessId: string;
  programmeId: string;
  customerId: string;
  membershipId: string;
  staffId: string;
  staffName: string;
  rewardTitle: string;
  stampsDeducted: number;
  redeemedAt: string;
  verifiedAt: string;
}

export interface StaffMember {
  id: string;
  businessId: string;
  name: string;
  email: string;
  role: UserRole;
  pinCode: string; // 4-digit cashier pin for fast checkout terminal
  isActive: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  businessId: string;
  staffId?: string;
  staffName?: string;
  action: string;
  details: string;
  ipAddress?: string;
  timestamp: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
  lastTestedAt?: string;
}
