import { 
  Business, 
  LoyaltyProgramme, 
  Customer, 
  CustomerMembership, 
  LoyaltyTransaction, 
  RewardRedemption, 
  StaffMember, 
  AuditLog 
} from '../types/index.ts';

// Initial Mumbai Seed Data
export const INITIAL_BUSINESSES: Business[] = [
  {
    id: 'biz-1',
    name: 'Subko Specialty Coffee & Bakehouse',
    slug: 'subko-coffee-bandra',
    category: 'cafe',
    tagline: 'From the Subcontinent, for the World',
    currency: 'INR',
    city: 'Mumbai',
    area: 'Bandra West',
    address: '2-5, Chapel Road, Ranwar Village, Bandra West',
    phone: '+91 91522 91522',
    email: 'contact@subko.cr',
    logoInitial: 'S',
    primaryColor: '#141518',
    accentColor: '#D4FF00',
    isActive: true,
    createdAt: '2026-01-10T08:00:00Z',
    updatedAt: '2026-10-20T10:30:00Z',
  },
  {
    id: 'biz-2',
    name: 'Truefitt & Hill Heritage Barbers',
    slug: 'truefitt-hill-colaba',
    category: 'salon_barber',
    tagline: 'Curators of Classic Grooming Since 1805',
    currency: 'INR',
    city: 'Mumbai',
    area: 'Colaba',
    address: 'Forbes Building, 10 Charanjit Rai Marg, Colaba',
    phone: '+91 98200 44211',
    email: 'colaba@truefitthill.in',
    logoInitial: 'T',
    primaryColor: '#10172A',
    accentColor: '#D4FF00',
    isActive: true,
    createdAt: '2026-02-14T11:00:00Z',
    updatedAt: '2026-10-18T14:20:00Z',
  },
  {
    id: 'biz-3',
    name: 'Bombay Sweet Shop',
    slug: 'bombay-sweet-shop-byculla',
    category: 'dessert_bakery',
    tagline: 'Mithai Reimagined with Contemporary Playfulness',
    currency: 'INR',
    city: 'Mumbai',
    area: 'Byculla',
    address: 'Unit 1, JAK Compound, Dadoji Konddeo Cross Lane, Byculla',
    phone: '+91 91361 92686',
    email: 'orders@bombaysweetshop.com',
    logoInitial: 'B',
    primaryColor: '#1F1E1C',
    accentColor: '#D4FF00',
    isActive: true,
    createdAt: '2026-03-01T09:30:00Z',
    updatedAt: '2026-10-22T16:45:00Z',
  },
  {
    id: 'biz-4',
    name: 'Reset Fitness Club',
    slug: 'reset-fitness-bandra',
    category: 'gym_fitness',
    tagline: 'High-Performance Functional Strength & Recovery',
    currency: 'INR',
    city: 'Mumbai',
    area: 'Bandra West',
    address: 'Bombay Art Society, KC Marg, Bandra Reclamation',
    phone: '+91 98330 01122',
    email: 'hello@resetlife.in',
    logoInitial: 'R',
    primaryColor: '#18181B',
    accentColor: '#D4FF00',
    isActive: true,
    createdAt: '2026-04-12T07:00:00Z',
    updatedAt: '2026-10-15T12:00:00Z',
  },
];

export const INITIAL_PROGRAMMES: LoyaltyProgramme[] = [
  {
    id: 'prog-1',
    businessId: 'biz-1',
    name: 'Subko Roasters Stamp Card',
    description: 'Buy 5 artisanal coffees or brews and enjoy your 6th drink on the house.',
    rewardType: 'free_item',
    stampsRequired: 6,
    rewardDescription: 'Free Specialty Pour-Over or Artisanal Latte',
    status: 'active',
    iconType: 'coffee',
    startDate: '2026-01-01',
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-10-20T10:30:00Z',
  },
  {
    id: 'prog-2',
    businessId: 'biz-1',
    name: 'Craft Bakehouse Circle',
    description: 'Collect 8 stamps with any sourdough loaf or viennoiserie item.',
    rewardType: 'free_item',
    stampsRequired: 8,
    rewardDescription: 'Complimentary Twice-Baked Almond Croissant or Babka',
    status: 'active',
    iconType: 'cake',
    startDate: '2026-02-01',
    createdAt: '2026-02-01T12:00:00Z',
    updatedAt: '2026-10-20T10:30:00Z',
  },
  {
    id: 'prog-3',
    businessId: 'biz-2',
    name: 'Royal Heritage Grooming',
    description: 'Receive a stamp with every Royal Shave or Haircut service in Colaba.',
    rewardType: 'service_upgrade',
    stampsRequired: 5,
    rewardDescription: 'Complimentary Scalp Therapy or Luxury Beard Trim',
    status: 'active',
    iconType: 'scissors',
    startDate: '2026-02-15',
    createdAt: '2026-02-15T10:00:00Z',
    updatedAt: '2026-10-18T14:20:00Z',
  },
  {
    id: 'prog-4',
    businessId: 'biz-3',
    name: 'Mithai Aficionado Club',
    description: 'Earn 1 stamp for every box of artisanal confections purchased.',
    rewardType: 'free_item',
    stampsRequired: 5,
    rewardDescription: 'Assorted 9-Piece Heritage Mithai Gift Box',
    status: 'active',
    iconType: 'gift',
    startDate: '2026-03-01',
    createdAt: '2026-03-01T10:00:00Z',
    updatedAt: '2026-10-22T16:45:00Z',
  },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    cardToken: 'LPL-79FA-9B31',
    displayName: 'Aarav Mehta',
    phone: '+91 98201 •••••',
    email: 'aarav.m@example.com',
    createdAt: '2026-03-12T14:20:00Z',
    lastVisitAt: '2026-10-27T16:45:00Z',
  },
  {
    id: 'cust-2',
    cardToken: 'LPL-42C1-88E2',
    displayName: 'Diya Sharma',
    phone: '+91 99302 •••••',
    email: 'diya.s@example.com',
    createdAt: '2026-04-05T09:15:00Z',
    lastVisitAt: '2026-10-28T11:30:00Z',
  },
  {
    id: 'cust-3',
    cardToken: 'LPL-93D4-51F0',
    displayName: 'Rohit Patel',
    phone: '+91 98190 •••••',
    email: 'rohit.p@example.com',
    createdAt: '2026-05-18T17:10:00Z',
    lastVisitAt: '2026-10-26T18:00:00Z',
  },
  {
    id: 'cust-4',
    cardToken: 'LPL-18B7-77A3',
    displayName: 'Ananya Iyer',
    phone: '+91 98205 •••••',
    email: 'ananya.i@example.com',
    createdAt: '2026-06-20T13:40:00Z',
    lastVisitAt: '2026-10-28T09:20:00Z',
  },
];

export const INITIAL_MEMBERSHIPS: CustomerMembership[] = [
  {
    id: 'mem-1',
    businessId: 'biz-1',
    programmeId: 'prog-1',
    customerId: 'cust-1',
    currentStamps: 4,
    totalLifetimeStamps: 14,
    rewardsEarned: 2,
    rewardsRedeemed: 2,
    activeRewardAvailable: false,
    enrolledAt: '2026-03-12T14:20:00Z',
    lastStampAt: '2026-10-27T16:45:00Z',
  },
  {
    id: 'mem-2',
    businessId: 'biz-1',
    programmeId: 'prog-1',
    customerId: 'cust-2',
    currentStamps: 6, // 6/6 -> Reward ready to redeem!
    totalLifetimeStamps: 18,
    rewardsEarned: 3,
    rewardsRedeemed: 2,
    activeRewardAvailable: true,
    enrolledAt: '2026-04-05T09:15:00Z',
    lastStampAt: '2026-10-28T11:30:00Z',
  },
  {
    id: 'mem-3',
    businessId: 'biz-1',
    programmeId: 'prog-1',
    customerId: 'cust-3',
    currentStamps: 2,
    totalLifetimeStamps: 2,
    rewardsEarned: 0,
    rewardsRedeemed: 0,
    activeRewardAvailable: false,
    enrolledAt: '2026-05-18T17:10:00Z',
    lastStampAt: '2026-10-26T18:00:00Z',
  },
  {
    id: 'mem-4',
    businessId: 'biz-1',
    programmeId: 'prog-2',
    customerId: 'cust-4',
    currentStamps: 5,
    totalLifetimeStamps: 11,
    rewardsEarned: 1,
    rewardsRedeemed: 1,
    activeRewardAvailable: false,
    enrolledAt: '2026-06-20T13:40:00Z',
    lastStampAt: '2026-10-28T09:20:00Z',
  },
];

export const INITIAL_STAFF: StaffMember[] = [
  {
    id: 'staff-1',
    businessId: 'biz-1',
    name: 'Vikram Merchant',
    email: 'vikram@subko.cr',
    role: 'owner',
    pinCode: '1234',
    isActive: true,
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'staff-2',
    businessId: 'biz-1',
    name: 'Pooja Kulkarni',
    email: 'pooja.barista@subko.cr',
    role: 'staff',
    pinCode: '5678',
    isActive: true,
    createdAt: '2026-02-01T09:00:00Z',
  },
  {
    id: 'staff-3',
    businessId: 'biz-1',
    name: 'Kabir Fernandes',
    email: 'kabir.shift@subko.cr',
    role: 'manager',
    pinCode: '9012',
    isActive: true,
    createdAt: '2026-03-15T10:00:00Z',
  },
];

export const INITIAL_TRANSACTIONS: LoyaltyTransaction[] = [
  {
    id: 'tx-1',
    idempotencyKey: 'idemp_subko_init_01',
    businessId: 'biz-1',
    programmeId: 'prog-1',
    customerId: 'cust-2',
    membershipId: 'mem-2',
    staffId: 'staff-2',
    staffName: 'Pooja Kulkarni',
    type: 'stamp_awarded',
    stampChange: 1,
    stampsAfter: 6,
    notes: 'Flat White order at Ranwar counter',
    timestamp: '2026-10-28T11:30:00Z',
  },
  {
    id: 'tx-2',
    idempotencyKey: 'idemp_subko_init_02',
    businessId: 'biz-1',
    programmeId: 'prog-1',
    customerId: 'cust-1',
    membershipId: 'mem-1',
    staffId: 'staff-2',
    staffName: 'Pooja Kulkarni',
    type: 'stamp_awarded',
    stampChange: 1,
    stampsAfter: 4,
    notes: 'Iced Americano + Almond Croissant',
    timestamp: '2026-10-27T16:45:00Z',
  },
  {
    id: 'tx-3',
    idempotencyKey: 'idemp_subko_init_03',
    businessId: 'biz-1',
    programmeId: 'prog-1',
    customerId: 'cust-1',
    membershipId: 'mem-1',
    staffId: 'staff-1',
    staffName: 'Vikram Merchant',
    type: 'reward_redeemed',
    stampChange: -6,
    stampsAfter: 0,
    notes: 'Redeemed: Free Specialty Pour-Over or Artisanal Latte',
    timestamp: '2026-10-15T14:10:00Z',
  },
];

const STORAGE_KEYS = {
  BUSINESSES: 'looply_db_businesses_v2',
  PROGRAMMES: 'looply_db_programmes_v2',
  CUSTOMERS: 'looply_db_customers_v2',
  MEMBERSHIPS: 'looply_db_memberships_v2',
  TRANSACTIONS: 'looply_db_transactions_v2',
  STAFF: 'looply_db_staff_v2',
  AUDIT: 'looply_db_audit_v2',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, val: T) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.warn('Storage quota error:', e);
  }
}

// In-memory + LocalStorage unified store
class LoyaltyStore {
  businesses: Business[] = loadFromStorage(STORAGE_KEYS.BUSINESSES, INITIAL_BUSINESSES);
  programmes: LoyaltyProgramme[] = loadFromStorage(STORAGE_KEYS.PROGRAMMES, INITIAL_PROGRAMMES);
  customers: Customer[] = loadFromStorage(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS);
  memberships: CustomerMembership[] = loadFromStorage(STORAGE_KEYS.MEMBERSHIPS, INITIAL_MEMBERSHIPS);
  transactions: LoyaltyTransaction[] = loadFromStorage(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS);
  staff: StaffMember[] = loadFromStorage(STORAGE_KEYS.STAFF, INITIAL_STAFF);
  auditLogs: AuditLog[] = loadFromStorage(STORAGE_KEYS.AUDIT, []);

  listeners: Array<() => void> = [];

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(l => l());
  }

  // Helper: Persist all collections
  persist() {
    saveToStorage(STORAGE_KEYS.BUSINESSES, this.businesses);
    saveToStorage(STORAGE_KEYS.PROGRAMMES, this.programmes);
    saveToStorage(STORAGE_KEYS.CUSTOMERS, this.customers);
    saveToStorage(STORAGE_KEYS.MEMBERSHIPS, this.memberships);
    saveToStorage(STORAGE_KEYS.TRANSACTIONS, this.transactions);
    saveToStorage(STORAGE_KEYS.STAFF, this.staff);
    saveToStorage(STORAGE_KEYS.AUDIT, this.auditLogs);
    this.notify();
  }

  // Reset to initial demo state
  resetToSeed() {
    this.businesses = [...INITIAL_BUSINESSES];
    this.programmes = [...INITIAL_PROGRAMMES];
    this.customers = [...INITIAL_CUSTOMERS];
    this.memberships = [...INITIAL_MEMBERSHIPS];
    this.transactions = [...INITIAL_TRANSACTIONS];
    this.staff = [...INITIAL_STAFF];
    this.auditLogs = [];
    this.persist();
  }

  // Lookups
  getBusiness(id: string) {
    return this.businesses.find(b => b.id === id);
  }

  getProgramme(id: string) {
    return this.programmes.find(p => p.id === id);
  }

  getCustomerByToken(token: string) {
    const cleanToken = token.trim().toUpperCase();
    return this.customers.find(c => c.cardToken.toUpperCase() === cleanToken);
  }

  getCustomerMembership(customerId: string, programmeId: string) {
    return this.memberships.find(m => m.customerId === customerId && m.programmeId === programmeId);
  }

  getMembershipsForCustomer(customerId: string) {
    return this.memberships.filter(m => m.customerId === customerId);
  }

  getMembershipsForBusiness(businessId: string) {
    return this.memberships.filter(m => m.businessId === businessId);
  }

  getTransactionsForBusiness(businessId: string) {
    return this.transactions.filter(t => t.businessId === businessId);
  }

  getTransactionsForCustomer(customerId: string) {
    return this.transactions.filter(t => t.customerId === customerId);
  }

  // ATOMIC OPERATION 1: Award Stamps
  async awardStamps(
    cardToken: string,
    programmeId: string,
    staffId: string,
    staffName: string,
    count: number = 1,
    notes: string = ''
  ): Promise<{ success: boolean; error?: string; newStamps?: number; rewardUnlocked?: boolean }> {
    const customer = this.getCustomerByToken(cardToken);
    if (!customer) {
      return { success: false, error: `Customer card "${cardToken}" not found` };
    }

    const programme = this.getProgramme(programmeId);
    if (!programme || programme.status !== 'active') {
      return { success: false, error: 'Loyalty programme is inactive or not found' };
    }

    let membership = this.getCustomerMembership(customer.id, programme.id);
    const now = new Date().toISOString();

    if (!membership) {
      // Auto-enroll customer in this programme if not yet enrolled
      membership = {
        id: `mem-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        businessId: programme.businessId,
        programmeId: programme.id,
        customerId: customer.id,
        currentStamps: 0,
        totalLifetimeStamps: 0,
        rewardsEarned: 0,
        rewardsRedeemed: 0,
        activeRewardAvailable: false,
        enrolledAt: now,
      };
      this.memberships.push(membership);
    }

    const oldStamps = membership.currentStamps;
    const newStamps = oldStamps + count;
    const required = programme.stampsRequired;
    const rewardsToAdd = Math.floor(newStamps / required);
    const rewardUnlocked = newStamps >= required && !membership.activeRewardAvailable;

    // Mutate membership atomically
    membership.currentStamps = newStamps;
    membership.totalLifetimeStamps += count;
    if (newStamps >= required) {
      membership.activeRewardAvailable = true;
    }
    if (rewardsToAdd > 0) {
      membership.rewardsEarned += rewardsToAdd;
    }
    membership.lastStampAt = now;

    // Update customer last visit
    customer.lastVisitAt = now;

    // Append-only Transaction Record
    const txId = `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const idempotencyKey = `idemp_${cardToken}_${Date.now()}`;

    const tx: LoyaltyTransaction = {
      id: txId,
      idempotencyKey,
      businessId: programme.businessId,
      programmeId: programme.id,
      customerId: customer.id,
      membershipId: membership.id,
      staffId,
      staffName,
      type: 'stamp_awarded',
      stampChange: count,
      stampsAfter: newStamps,
      notes: notes || `+${count} stamp(s) awarded at counter`,
      timestamp: now,
    };

    this.transactions.unshift(tx);

    // Audit log
    this.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      businessId: programme.businessId,
      staffId,
      staffName,
      action: 'AWARD_STAMPS',
      details: `Awarded ${count} stamp(s) to ${customer.displayName} (${customer.cardToken}). New balance: ${newStamps}/${required}`,
      timestamp: now,
    });

    this.persist();

    // Trigger Apple Wallet push notification in the background
    this.triggerWalletPushUpdate(customer.cardToken);

    return {
      success: true,
      newStamps,
      rewardUnlocked,
    };
  }

  // ATOMIC OPERATION 2: Redeem Reward
  async redeemReward(
    membershipId: string,
    staffId: string,
    staffName: string
  ): Promise<{ success: boolean; error?: string; rewardTitle?: string; remainingStamps?: number }> {
    const membership = this.memberships.find(m => m.id === membershipId);
    if (!membership) {
      return { success: false, error: 'Customer membership not found' };
    }

    const programme = this.getProgramme(membership.programmeId);
    if (!programme) {
      return { success: false, error: 'Programme not found' };
    }

    if (membership.currentStamps < programme.stampsRequired) {
      return { 
        success: false, 
        error: `Insufficient stamps: Customer has ${membership.currentStamps} of ${programme.stampsRequired} required.` 
      };
    }

    const now = new Date().toISOString();
    const customer = this.customers.find(c => c.id === membership.customerId);
    const cardToken = customer?.cardToken || '';

    // Deduct stamps atomically
    const stampsDeducted = programme.stampsRequired;
    const remainingStamps = membership.currentStamps - stampsDeducted;

    membership.currentStamps = remainingStamps;
    membership.rewardsRedeemed += 1;
    membership.activeRewardAvailable = remainingStamps >= programme.stampsRequired;

    // Append to Transactions ledger
    const txId = `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const idempotencyKey = `idemp_redeem_${membership.id}_${Date.now()}`;

    const tx: LoyaltyTransaction = {
      id: txId,
      idempotencyKey,
      businessId: programme.businessId,
      programmeId: programme.id,
      customerId: membership.customerId,
      membershipId: membership.id,
      staffId,
      staffName,
      type: 'reward_redeemed',
      stampChange: -stampsDeducted,
      stampsAfter: remainingStamps,
      notes: `Reward Redeemed: ${programme.rewardDescription}`,
      timestamp: now,
    };

    this.transactions.unshift(tx);

    // Audit log
    this.auditLogs.unshift({
      id: `aud-${Date.now()}`,
      businessId: programme.businessId,
      staffId,
      staffName,
      action: 'REDEEM_REWARD',
      details: `Redeemed "${programme.rewardDescription}" for ${customer?.displayName || 'Customer'}. Deducted ${stampsDeducted} stamps. Remaining: ${remainingStamps}`,
      timestamp: now,
    });

    this.persist();

    // Trigger Apple Wallet push notification
    if (cardToken) {
      this.triggerWalletPushUpdate(cardToken);
    }

    return {
      success: true,
      rewardTitle: programme.rewardDescription,
      remainingStamps,
    };
  }

  // Trigger Apple Wallet push notification via server endpoint
  async triggerWalletPushUpdate(cardToken: string) {
    try {
      await fetch(`/api/wallet/notify-update/${encodeURIComponent(cardToken)}`, {
        method: 'POST',
      });
    } catch (e) {
      // Non-blocking in frontend
    }
  }

  // Customer Enrollment
  enrollNewCustomer(
    businessId: string,
    programmeId: string,
    displayName: string,
    phone?: string,
    email?: string
  ): Customer {
    const randomHex = () => Math.random().toString(36).substring(2, 6).toUpperCase();
    const cardToken = `LPL-${randomHex()}-${randomHex()}`;
    const now = new Date().toISOString();

    const customer: Customer = {
      id: `cust-${Date.now()}`,
      cardToken,
      displayName: displayName.trim() || 'Valued Guest',
      phone: phone ? phone.trim() : undefined,
      email: email ? email.trim() : undefined,
      createdAt: now,
      lastVisitAt: now,
    };

    this.customers.push(customer);

    const membership: CustomerMembership = {
      id: `mem-${Date.now()}`,
      businessId,
      programmeId,
      customerId: customer.id,
      currentStamps: 0,
      totalLifetimeStamps: 0,
      rewardsEarned: 0,
      rewardsRedeemed: 0,
      activeRewardAvailable: false,
      enrolledAt: now,
    };

    this.memberships.push(membership);
    this.persist();
    return customer;
  }

  // Programme Management
  createProgramme(data: Omit<LoyaltyProgramme, 'id' | 'createdAt' | 'updatedAt'>): LoyaltyProgramme {
    const now = new Date().toISOString();
    const newProg: LoyaltyProgramme = {
      ...data,
      id: `prog-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    this.programmes.push(newProg);
    this.persist();
    return newProg;
  }

  updateProgramme(id: string, data: Partial<LoyaltyProgramme>) {
    const prog = this.programmes.find(p => p.id === id);
    if (prog) {
      Object.assign(prog, data, { updatedAt: new Date().toISOString() });
      this.persist();
    }
  }

  // Business Management
  updateBusiness(id: string, data: Partial<Business>) {
    const biz = this.businesses.find(b => b.id === id);
    if (biz) {
      Object.assign(biz, data, { updatedAt: new Date().toISOString() });
      this.persist();
    }
  }

  toggleBusinessActive(id: string) {
    const biz = this.businesses.find(b => b.id === id);
    if (biz) {
      biz.isActive = !biz.isActive;
      biz.updatedAt = new Date().toISOString();
      this.persist();
    }
  }
}

export const store = new LoyaltyStore();
