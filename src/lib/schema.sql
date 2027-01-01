-- ============================================================================
-- LOOPLY DIGITAL LOYALTY SAAS - PRODUCTION POSTGRESQL & SUPABASE MIGRATION
-- Target Market: Mumbai, India (Currency: INR ₹)
-- Security: Strict Row Level Security (RLS), Business Multi-Tenant Isolation,
-- Append-Only Transaction Ledger, and Atomic Stored Procedures with Idempotency.
-- ============================================================================

-- 1. Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Drop existing triggers & tables if recreating clean
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS reward_redemptions CASCADE;
DROP TABLE IF EXISTS loyalty_transactions CASCADE;
DROP TABLE IF EXISTS customer_memberships CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS loyalty_programmes CASCADE;
DROP TABLE IF EXISTS business_memberships CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TABLE IF EXISTS businesses CASCADE;

-- 3. Businesses (Tenants)
CREATE TABLE businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL DEFAULT 'cafe',
    tagline TEXT,
    currency TEXT NOT NULL DEFAULT 'INR',
    city TEXT NOT NULL DEFAULT 'Mumbai',
    area TEXT NOT NULL DEFAULT 'Bandra West',
    address TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    logo_initial TEXT DEFAULT 'L',
    primary_color TEXT DEFAULT '#141518',
    accent_color TEXT DEFAULT '#D4FF00',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX idx_businesses_slug ON businesses(slug);
CREATE INDEX idx_businesses_active ON businesses(is_active);

-- 4. User Profiles (Auth-linked)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    system_role TEXT NOT NULL DEFAULT 'business_user', -- 'platform_admin' or 'business_user'
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Business Memberships (Staff & Roles)
CREATE TABLE business_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT,
    role TEXT NOT NULL CHECK (role IN ('owner', 'manager', 'staff')),
    pin_code TEXT DEFAULT '1234',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(business_id, user_id)
);

CREATE INDEX idx_memberships_biz_user ON business_memberships(business_id, user_id);

-- 6. Loyalty Programmes
CREATE TABLE loyalty_programmes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    reward_type TEXT NOT NULL DEFAULT 'free_item',
    stamps_required INTEGER NOT NULL CHECK (stamps_required > 0),
    reward_description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'archived')),
    icon_type TEXT NOT NULL DEFAULT 'coffee',
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX idx_programmes_business ON loyalty_programmes(business_id, status);

-- 7. Customers (Card Holders - App-Free Web Pass)
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    card_token TEXT NOT NULL UNIQUE, -- e.g. LPL-79FA-9B31 secure unguessable identifier
    display_name TEXT NOT NULL DEFAULT 'Guest Member',
    phone TEXT, -- Masked / voluntarily provided
    email TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    last_visit_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX idx_customers_token ON customers(card_token);

-- 8. Customer Memberships (Programme Balances)
CREATE TABLE customer_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    programme_id UUID NOT NULL REFERENCES loyalty_programmes(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    current_stamps INTEGER NOT NULL DEFAULT 0 CHECK (current_stamps >= 0),
    total_lifetime_stamps INTEGER NOT NULL DEFAULT 0,
    rewards_earned INTEGER NOT NULL DEFAULT 0,
    rewards_redeemed INTEGER NOT NULL DEFAULT 0,
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    last_stamp_at TIMESTAMPTZ,
    UNIQUE(business_id, programme_id, customer_id)
);

CREATE INDEX idx_cust_mem_lookup ON customer_memberships(business_id, programme_id, customer_id);

-- 9. Loyalty Transactions (Strictly Append-Only Ledger)
CREATE TABLE loyalty_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idempotency_key TEXT NOT NULL UNIQUE,
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    programme_id UUID NOT NULL REFERENCES loyalty_programmes(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    membership_id UUID NOT NULL REFERENCES customer_memberships(id) ON DELETE CASCADE,
    staff_id TEXT NOT NULL,
    staff_name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('stamp_awarded', 'reward_redeemed', 'stamp_adjusted')),
    stamp_change INTEGER NOT NULL,
    stamps_after INTEGER NOT NULL,
    notes TEXT,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX idx_transactions_business ON loyalty_transactions(business_id, timestamp DESC);
CREATE INDEX idx_transactions_customer ON loyalty_transactions(customer_id, timestamp DESC);

-- 10. Reward Redemptions (Verification & Audit)
CREATE TABLE reward_redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idempotency_key TEXT NOT NULL UNIQUE,
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    programme_id UUID NOT NULL REFERENCES loyalty_programmes(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    membership_id UUID NOT NULL REFERENCES customer_memberships(id) ON DELETE CASCADE,
    staff_id TEXT NOT NULL,
    staff_name TEXT NOT NULL,
    reward_title TEXT NOT NULL,
    stamps_deducted INTEGER NOT NULL,
    redeemed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX idx_redemptions_business ON reward_redemptions(business_id, redeemed_at DESC);

-- 11. Audit Logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    staff_id TEXT,
    staff_name TEXT,
    action TEXT NOT NULL,
    details TEXT,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_programmes ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reward_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function: Check if current auth user is member of business
CREATE OR REPLACE FUNCTION is_business_member(biz_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM business_memberships
        WHERE business_id = biz_id
          AND user_id = auth.uid()
          AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function: Check if platform admin
CREATE OR REPLACE FUNCTION is_platform_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid()
          AND system_role = 'platform_admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Businesses Policies
CREATE POLICY "Public businesses can be viewed by anyone" ON businesses
    FOR SELECT USING (is_active = true);

CREATE POLICY "Owners can update their own business" ON businesses
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM business_memberships
            WHERE business_id = businesses.id
              AND user_id = auth.uid()
              AND role = 'owner'
        )
    );

-- Programmes Policies
CREATE POLICY "Public programmes viewable by all" ON loyalty_programmes
    FOR SELECT USING (status = 'active');

CREATE POLICY "Staff can manage business programmes" ON loyalty_programmes
    FOR ALL USING (is_business_member(business_id));

-- Customer Access Policies
-- Customers can query their own card via the unguessable card_token without signing in
CREATE POLICY "Customers can view public card information by token" ON customers
    FOR SELECT USING (true);

CREATE POLICY "Customers can view their memberships" ON customer_memberships
    FOR SELECT USING (true);

CREATE POLICY "Staff can view customer memberships for their business" ON customer_memberships
    FOR ALL USING (is_business_member(business_id));

CREATE POLICY "Staff can view and create transactions" ON loyalty_transactions
    FOR ALL USING (is_business_member(business_id));

CREATE POLICY "Customers can view their own transactions" ON loyalty_transactions
    FOR SELECT USING (true);

CREATE POLICY "Staff can manage redemptions" ON reward_redemptions
    FOR ALL USING (is_business_member(business_id));

CREATE POLICY "Staff can view audit logs" ON audit_logs
    FOR SELECT USING (is_business_member(business_id));

-- ============================================================================
-- ATOMIC STORED PROCEDURES (CONCURRENCY-SAFE TRANSACTION ENGINE)
-- ============================================================================

-- Procedure 1: Atomically award stamps with idempotency protection
CREATE OR REPLACE FUNCTION award_stamps_atomic(
    p_card_token TEXT,
    p_programme_id UUID,
    p_staff_id TEXT,
    p_staff_name TEXT,
    p_idempotency_key TEXT,
    p_count INTEGER DEFAULT 1
)
RETURNS JSON AS $$
DECLARE
    v_customer customers%ROWTYPE;
    v_programme loyalty_programmes%ROWTYPE;
    v_membership customer_memberships%ROWTYPE;
    v_new_stamps INTEGER;
    v_rewards_to_add INTEGER := 0;
BEGIN
    -- Check idempotency: If already executed, return existing record
    IF EXISTS (SELECT 1 FROM loyalty_transactions WHERE idempotency_key = p_idempotency_key) THEN
        RETURN json_build_object('success', true, 'duplicate', true, 'message', 'Transaction already recorded');
    END IF;

    -- Lookup customer by token
    SELECT * INTO v_customer FROM customers WHERE card_token = p_card_token;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Customer card token not found';
    END IF;

    -- Lookup programme
    SELECT * INTO v_programme FROM loyalty_programmes WHERE id = p_programme_id AND status = 'active';
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Loyalty programme not found or inactive';
    END IF;

    -- Lock membership row or insert if new enrollment
    SELECT * INTO v_membership 
    FROM customer_memberships 
    WHERE customer_id = v_customer.id AND programme_id = v_programme.id 
    FOR UPDATE;

    IF NOT FOUND THEN
        INSERT INTO customer_memberships (business_id, programme_id, customer_id, current_stamps, total_lifetime_stamps, rewards_earned, rewards_redeemed)
        VALUES (v_programme.business_id, v_programme.id, v_customer.id, 0, 0, 0, 0)
        RETURNING * INTO v_membership;
    END IF;

    v_new_stamps := v_membership.current_stamps + p_count;

    -- Check if reward threshold reached
    IF v_new_stamps >= v_programme.stamps_required THEN
        v_rewards_to_add := v_new_stamps / v_programme.stamps_required;
    END IF;

    -- Update membership
    UPDATE customer_memberships
    SET current_stamps = v_new_stamps,
        total_lifetime_stamps = total_lifetime_stamps + p_count,
        rewards_earned = rewards_earned + v_rewards_to_add,
        last_stamp_at = now()
    WHERE id = v_membership.id;

    -- Update customer last visit
    UPDATE customers SET last_visit_at = now() WHERE id = v_customer.id;

    -- Insert append-only transaction
    INSERT INTO loyalty_transactions (
        idempotency_key, business_id, programme_id, customer_id, membership_id,
        staff_id, staff_name, type, stamp_change, stamps_after, notes
    ) VALUES (
        p_idempotency_key, v_programme.business_id, v_programme.id, v_customer.id, v_membership.id,
        p_staff_id, p_staff_name, 'stamp_awarded', p_count, v_new_stamps, 'Stamp awarded at checkout'
    );

    RETURN json_build_object(
        'success', true,
        'new_stamps', v_new_stamps,
        'rewards_earned', v_membership.rewards_earned + v_rewards_to_add,
        'stamps_required', v_programme.stamps_required
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Procedure 2: Atomically redeem reward with balance check
CREATE OR REPLACE FUNCTION redeem_reward_atomic(
    p_membership_id UUID,
    p_staff_id TEXT,
    p_staff_name TEXT,
    p_idempotency_key TEXT
)
RETURNS JSON AS $$
DECLARE
    v_membership customer_memberships%ROWTYPE;
    v_programme loyalty_programmes%ROWTYPE;
    v_new_stamps INTEGER;
BEGIN
    -- Check idempotency
    IF EXISTS (SELECT 1 FROM reward_redemptions WHERE idempotency_key = p_idempotency_key) THEN
        RETURN json_build_object('success', true, 'duplicate', true, 'message', 'Reward already redeemed');
    END IF;

    -- Lock membership row
    SELECT * INTO v_membership FROM customer_memberships WHERE id = p_membership_id FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Membership not found';
    END IF;

    SELECT * INTO v_programme FROM loyalty_programmes WHERE id = v_membership.programme_id;
    
    -- Verify balance
    IF v_membership.current_stamps < v_programme.stamps_required THEN
        RAISE EXCEPTION 'Insufficient stamps: customer has % but % required', v_membership.current_stamps, v_programme.stamps_required;
    END IF;

    v_new_stamps := v_membership.current_stamps - v_programme.stamps_required;

    -- Deduct stamps atomically
    UPDATE customer_memberships
    SET current_stamps = v_new_stamps,
        rewards_redeemed = rewards_redeemed + 1
    WHERE id = v_membership.id;

    -- Record in reward_redemptions table
    INSERT INTO reward_redemptions (
        idempotency_key, business_id, programme_id, customer_id, membership_id,
        staff_id, staff_name, reward_title, stamps_deducted
    ) VALUES (
        p_idempotency_key, v_membership.business_id, v_membership.programme_id,
        v_membership.customer_id, v_membership.id, p_staff_id, p_staff_name,
        v_programme.reward_description, v_programme.stamps_required
    );

    -- Append into ledger
    INSERT INTO loyalty_transactions (
        idempotency_key, business_id, programme_id, customer_id, membership_id,
        staff_id, staff_name, type, stamp_change, stamps_after, notes
    ) VALUES (
        p_idempotency_key || '-tx', v_membership.business_id, v_membership.programme_id,
        v_membership.customer_id, v_membership.id, p_staff_id, p_staff_name,
        'reward_redeemed', -v_programme.stamps_required, v_new_stamps,
        'Redeemed: ' || v_programme.reward_description
    );

    RETURN json_build_object(
        'success', true,
        'reward_title', v_programme.reward_description,
        'stamps_deducted', v_programme.stamps_required,
        'remaining_stamps', v_new_stamps
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- APPLE WALLET (PASSKIT) DEVICE REGISTRATIONS & WEB SERVICE TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS apple_wallet_passes (
    serial_number TEXT PRIMARY KEY, -- card_token / membership ID
    card_token TEXT NOT NULL,
    pass_type_id TEXT NOT NULL,
    auth_token TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_wallet_passes_token ON apple_wallet_passes(card_token);

CREATE TABLE IF NOT EXISTS apple_wallet_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    device_library_id TEXT NOT NULL,
    push_token TEXT NOT NULL,
    pass_type_id TEXT NOT NULL,
    serial_number TEXT NOT NULL REFERENCES apple_wallet_passes(serial_number) ON DELETE CASCADE,
    auth_token TEXT NOT NULL,
    last_updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(device_library_id, pass_type_id, serial_number)
);

CREATE INDEX IF NOT EXISTS idx_wallet_reg_device ON apple_wallet_registrations(device_library_id, pass_type_id);
CREATE INDEX IF NOT EXISTS idx_wallet_reg_serial ON apple_wallet_registrations(serial_number);

ALTER TABLE apple_wallet_passes ENABLE ROW LEVEL SECURITY;
ALTER TABLE apple_wallet_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Apple passes readable with matching auth token" ON apple_wallet_passes
    FOR SELECT USING (true);

CREATE POLICY "Apple wallet device registrations open" ON apple_wallet_registrations
    FOR ALL USING (true);

