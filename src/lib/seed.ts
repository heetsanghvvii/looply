import {
  Business,
  Customer,
  CustomerMembership,
  LoyaltyProgramme,
  LoyaltyTransaction,
  StaffMember,
} from '../types/index.ts';

// Every business, person, address, phone and email in this file is made up.
// Dates are set relative to today so the demo never looks stale.

const DAY = 24 * 60 * 60 * 1000;

// `days` ago at roughly mid-afternoon, nudged by `minutes` so entries differ.
function daysAgo(days: number, minutes = 0): string {
  const d = new Date(Date.now() - days * DAY);
  if (days > 0) d.setHours(15, 0, 0, 0);
  return new Date(d.getTime() - minutes * 60 * 1000).toISOString();
}

interface SeedData {
  businesses: Business[];
  programmes: LoyaltyProgramme[];
  customers: Customer[];
  memberships: CustomerMembership[];
  transactions: LoyaltyTransaction[];
  staff: StaffMember[];
}

export function buildSeed(): SeedData {
  const business = (
    b: Pick<Business, 'id' | 'name' | 'slug' | 'category' | 'tagline' | 'area' | 'address' | 'phone' | 'email' | 'logoInitial'>,
    created: number
  ): Business => ({
    ...b,
    currency: 'INR',
    city: 'Mumbai',
    primaryColor: '#141518',
    accentColor: '#D4FF00',
    isActive: true,
    createdAt: daysAgo(created),
    updatedAt: daysAgo(5),
  });

  const businesses: Business[] = [
    business({
      id: 'biz-1',
      name: 'Neem & Nimbus Cafe',
      slug: 'neem-nimbus-cafe',
      category: 'cafe',
      tagline: 'Filter coffee and slow mornings',
      area: 'Bandra West',
      address: 'Shop 1, Example Lane',
      phone: '+91 00000 00001',
      email: 'hello@neem-nimbus.example.com',
      logoInitial: 'N',
    }, 150),
    business({
      id: 'biz-2',
      name: 'Comb & Comet Salon',
      slug: 'comb-comet-salon',
      category: 'salon_barber',
      tagline: 'Haircuts without the wait',
      area: 'Colaba',
      address: 'Shop 2, Sample Street',
      phone: '+91 00000 00002',
      email: 'hello@comb-comet.example.com',
      logoInitial: 'C',
    }, 130),
    business({
      id: 'biz-3',
      name: 'Moonpav Bakery',
      slug: 'moonpav-bakery',
      category: 'dessert_bakery',
      tagline: 'Warm pav, twice a day',
      area: 'Byculla',
      address: 'Shop 3, Placeholder Road',
      phone: '+91 00000 00003',
      email: 'hello@moonpav.example.com',
      logoInitial: 'M',
    }, 120),
  ];

  const programme = (
    p: Pick<LoyaltyProgramme, 'id' | 'businessId' | 'name' | 'description' | 'rewardType' | 'stampsRequired' | 'rewardDescription' | 'iconType'>,
    created: number
  ): LoyaltyProgramme => ({
    ...p,
    status: 'active',
    startDate: daysAgo(created).split('T')[0],
    createdAt: daysAgo(created),
    updatedAt: daysAgo(5),
  });

  const programmes: LoyaltyProgramme[] = [
    programme({
      id: 'prog-1',
      businessId: 'biz-1',
      name: 'Coffee Stamp Card',
      description: 'One stamp for every drink. Collect 6 stamps and the next drink is free.',
      rewardType: 'free_item',
      stampsRequired: 6,
      rewardDescription: 'Free coffee of your choice',
      iconType: 'coffee',
    }, 148),
    programme({
      id: 'prog-2',
      businessId: 'biz-1',
      name: 'Breakfast Card',
      description: 'One stamp for every breakfast plate. Collect 8 for a free one.',
      rewardType: 'free_item',
      stampsRequired: 8,
      rewardDescription: 'Free breakfast plate',
      iconType: 'cake',
    }, 140),
    programme({
      id: 'prog-3',
      businessId: 'biz-2',
      name: 'Regulars Haircut Card',
      description: 'One stamp for every haircut or beard trim. Collect 5 for a free head massage.',
      rewardType: 'service_upgrade',
      stampsRequired: 5,
      rewardDescription: 'Free head massage',
      iconType: 'scissors',
    }, 128),
    programme({
      id: 'prog-4',
      businessId: 'biz-3',
      name: 'Bakery Box Card',
      description: 'One stamp for every bakery box. Collect 5 for a free box of nankhatai.',
      rewardType: 'free_item',
      stampsRequired: 5,
      rewardDescription: 'Free box of nankhatai',
      iconType: 'gift',
    }, 118),
  ];

  const staffMember = (
    id: string, businessId: string, name: string, role: StaffMember['role'], domain: string, pinCode: string
  ): StaffMember => ({
    id,
    businessId,
    name,
    role,
    pinCode,
    email: `${name.split(' ')[0].toLowerCase()}@${domain}.example.com`,
    isActive: true,
    createdAt: daysAgo(118),
  });

  const staff: StaffMember[] = [
    staffMember('staff-1', 'biz-1', 'Vikram Rao', 'owner', 'neem-nimbus', '0001'),
    staffMember('staff-2', 'biz-1', 'Pooja Kulkarni', 'staff', 'neem-nimbus', '0002'),
    staffMember('staff-3', 'biz-1', 'Kabir Fernandes', 'manager', 'neem-nimbus', '0003'),
    staffMember('staff-4', 'biz-2', 'Farah Shaikh', 'owner', 'comb-comet', '0004'),
    staffMember('staff-5', 'biz-2', 'Nikhil Jadhav', 'staff', 'comb-comet', '0005'),
    staffMember('staff-6', 'biz-3', 'Meera Pinto', 'owner', 'moonpav', '0006'),
  ];

  // Each row is one customer on one card, with the days ago they visited.
  // Balances, rewards and the activity log are all worked out from these visits,
  // so every number in the demo adds up.
  const cards: Array<{
    id: string;
    customerId: string;
    token: string;
    name: string;
    programmeId: string;
    staffId: string;
    note: string;
    visits: number[];
  }> = [
    { id: 'mem-1', customerId: 'cust-1', token: 'LPL-79FA-9B31', name: 'Aarav Mehta', programmeId: 'prog-1', staffId: 'staff-2', note: 'Iced americano', visits: [72, 65, 58, 49, 41, 33, 24, 15, 8, 1] },
    { id: 'mem-2', customerId: 'cust-2', token: 'LPL-42C1-88E2', name: 'Diya Sharma', programmeId: 'prog-1', staffId: 'staff-2', note: 'Flat white', visits: [80, 74, 69, 61, 55, 48, 40, 31, 22, 13, 6, 0] },
    { id: 'mem-3', customerId: 'cust-3', token: 'LPL-93D4-51F0', name: 'Rohit Patel', programmeId: 'prog-1', staffId: 'staff-3', note: 'Filter coffee', visits: [54, 38] },
    { id: 'mem-4', customerId: 'cust-4', token: 'LPL-18B7-77A3', name: 'Ananya Iyer', programmeId: 'prog-2', staffId: 'staff-2', note: 'Breakfast plate', visits: [45, 34, 20, 11, 2] },
    { id: 'mem-5', customerId: 'cust-5', token: 'LPL-60E5-2C4D', name: 'Imran Qureshi', programmeId: 'prog-1', staffId: 'staff-3', note: 'Cortado', visits: [47] },
    { id: 'mem-6', customerId: 'cust-6', token: 'LPL-3AD8-F617', name: 'Sneha Nair', programmeId: 'prog-1', staffId: 'staff-2', note: 'Cappuccino', visits: [9, 3] },
    { id: 'mem-7', customerId: 'cust-7', token: 'LPL-B25C-04E9', name: 'Karan Gupta', programmeId: 'prog-3', staffId: 'staff-5', note: 'Haircut', visits: [110, 84, 57, 29, 4] },
    { id: 'mem-8', customerId: 'cust-8', token: 'LPL-D713-6A8F', name: 'Tanvi Desai', programmeId: 'prog-3', staffId: 'staff-5', note: 'Haircut and blow-dry', visits: [88, 52, 18] },
    { id: 'mem-9', customerId: 'cust-9', token: 'LPL-5F90-C3B6', name: 'Joel Dsouza', programmeId: 'prog-4', staffId: 'staff-6', note: 'Pav and khari box', visits: [63, 50, 36, 21, 12, 5] },
    { id: 'mem-10', customerId: 'cust-10', token: 'LPL-E84A-17D2', name: 'Ritu Verma', programmeId: 'prog-4', staffId: 'staff-6', note: 'Birthday cake', visits: [43] },
  ];

  const customers: Customer[] = [];
  const memberships: CustomerMembership[] = [];
  const transactions: LoyaltyTransaction[] = [];

  cards.forEach((card, cardIndex) => {
    const prog = programmes.find(p => p.id === card.programmeId)!;
    const member = staff.find(s => s.id === card.staffId)!;
    const minutes = cardIndex * 11 + 4;

    let balance = 0;
    let redeemed = 0;

    const record = (type: LoyaltyTransaction['type'], change: number, notes: string, timestamp: string) => {
      const id = `tx-seed-${card.id}-${transactions.length}`;
      transactions.push({
        id,
        idempotencyKey: id,
        businessId: prog.businessId,
        programmeId: prog.id,
        customerId: card.customerId,
        membershipId: card.id,
        staffId: member.id,
        staffName: member.name,
        type,
        stampChange: change,
        stampsAfter: balance,
        notes,
        timestamp,
      });
    };

    for (const day of card.visits) {
      // A full card is redeemed on the next visit, before the new stamp.
      if (balance >= prog.stampsRequired) {
        balance -= prog.stampsRequired;
        redeemed += 1;
        record('reward_redeemed', -prog.stampsRequired, `Redeemed: ${prog.rewardDescription}`, daysAgo(day, minutes + 2));
      }
      balance += 1;
      record('stamp_awarded', 1, card.note, daysAgo(day, minutes));
    }

    const first = daysAgo(card.visits[0], minutes + 5);
    const last = daysAgo(card.visits[card.visits.length - 1], minutes);

    customers.push({
      id: card.customerId,
      cardToken: card.token,
      displayName: card.name,
      phone: `+91 ••••• •••${String(cardIndex + 1).padStart(2, '0')}`,
      email: `${card.name.split(' ')[0].toLowerCase()}@example.com`,
      createdAt: first,
      lastVisitAt: last,
    });

    memberships.push({
      id: card.id,
      businessId: prog.businessId,
      programmeId: prog.id,
      customerId: card.customerId,
      currentStamps: balance,
      totalLifetimeStamps: card.visits.length,
      rewardsEarned: Math.floor(card.visits.length / prog.stampsRequired),
      rewardsRedeemed: redeemed,
      activeRewardAvailable: balance >= prog.stampsRequired,
      enrolledAt: first,
      lastStampAt: last,
    });
  });

  transactions.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  return { businesses, programmes, customers, memberships, transactions, staff };
}
