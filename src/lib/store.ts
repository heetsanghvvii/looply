import { 
  Business, 
  LoyaltyProgramme, 
  Customer, 
  CustomerMembership, 
  LoyaltyTransaction, 
  StaffMember, 
  AuditLog 
} from '../types/index.ts';
import { buildSeed } from './seed.ts';
import { requestWalletPassUpdate } from './wallet.ts';

const STORAGE_KEYS = {
  BUSINESSES: 'looply_db_businesses_v3',
  PROGRAMMES: 'looply_db_programmes_v3',
  CUSTOMERS: 'looply_db_customers_v3',
  MEMBERSHIPS: 'looply_db_memberships_v3',
  TRANSACTIONS: 'looply_db_transactions_v3',
  STAFF: 'looply_db_staff_v3',
  AUDIT: 'looply_db_audit_v3',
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

const seed = buildSeed();

// In-memory store, saved to this browser's localStorage
class LoyaltyStore {
  businesses: Business[] = loadFromStorage(STORAGE_KEYS.BUSINESSES, seed.businesses);
  programmes: LoyaltyProgramme[] = loadFromStorage(STORAGE_KEYS.PROGRAMMES, seed.programmes);
  customers: Customer[] = loadFromStorage(STORAGE_KEYS.CUSTOMERS, seed.customers);
  memberships: CustomerMembership[] = loadFromStorage(STORAGE_KEYS.MEMBERSHIPS, seed.memberships);
  transactions: LoyaltyTransaction[] = loadFromStorage(STORAGE_KEYS.TRANSACTIONS, seed.transactions);
  staff: StaffMember[] = loadFromStorage(STORAGE_KEYS.STAFF, seed.staff);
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
    Object.assign(this, buildSeed());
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

  // A business sees only people who hold one of its cards
  getCustomersForBusiness(businessId: string) {
    const ids = new Set(this.getMembershipsForBusiness(businessId).map(m => m.customerId));
    return this.customers.filter(c => ids.has(c.id));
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
    // Count only cards completed by this award, not ones already full.
    const rewardsToAdd = Math.floor(newStamps / required) - Math.floor(oldStamps / required);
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

    // Refresh any saved Apple Wallet pass in the background
    requestWalletPassUpdate(customer.cardToken);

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

    // Refresh any saved Apple Wallet pass
    if (cardToken) {
      requestWalletPassUpdate(cardToken);
    }

    return {
      success: true,
      rewardTitle: programme.rewardDescription,
      remainingStamps,
    };
  }

  // Customer Enrollment
  enrollNewCustomer(
    businessId: string,
    programmeId: string,
    displayName: string,
    phone?: string,
    email?: string
  ): Customer {
    const bytes = crypto.getRandomValues(new Uint8Array(8));
    // 32 characters, with 0/O and 1/I left out so staff can read a code aloud.
    const code = Array.from(bytes, b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
    const cardToken = `LPL-${code.slice(0, 4)}-${code.slice(4)}`;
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
