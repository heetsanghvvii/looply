# LOOPLY — Digital Loyalty SaaS for India (Mumbai)

Looply is an app-free digital loyalty card and stamp reward platform designed for local businesses in Mumbai, India (cafés, salons, barbershops, dessert parlours, and boutique fitness studios) with native Apple Wallet PassKit integration.

Currency: **INR (₹)**  
Target Market: **Mumbai, India** (Bandra West, Colaba, Byculla, Juhu)

---

## 1. Key Architectural Features

- **App-Free Web Passes & Apple Wallet**: Customers receive a mobile-friendly pass via unique, unguessable links (`/card/:token`) and QR codes. Includes an official **"Add to Apple Wallet"** button generating genuine `.pkpass` bundles with PKCS#7 signatures.
- **Apple Wallet Web Service & APNs Push**: Implements all 5 Apple Wallet specification endpoints (v1) for registration, pass updates, and over-the-air silent pushes when stamps are awarded.
- **Append-Only Audit Ledger**: Concurrency-safe transactions with idempotency keys and staff attribution.
- **Multi-Tenant Row Level Security (RLS)**: PostgreSQL schema with tenant isolation, customer privacy rules, and atomic stored procedures.
- **Zero-Cost & Demo Architecture**: Clean separation between live Supabase / Apple Developer mode and interactive Mumbai demo seed mode.

---

## 2. Tech Stack & Dependencies

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend**: Full-stack Express server (`server.ts`) with Vite dev middleware
- **Cryptography & PassKit**: `node-forge` (PKCS#7 / CMS signing), `jszip` (ZIP archiving), pure Node.js PNG encoder for PassKit asset specs
- **Database**: Supabase PostgreSQL, Row Level Security, Atomic Functions
- **QR Engine**: `qrcode`

---

## 3. Environment Variables (`.env`)

```env
# Application public URL
APP_URL="https://ais-dev-pqwwupmit46lnyzwrrgxiq-131426785848.asia-southeast1.run.app"

# Supabase Database (Optional - falls back to local demo if not supplied)
VITE_SUPABASE_URL="https://your-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-key"

# Apple Wallet (PassKit) Configuration
APPLE_PASS_TYPE_IDENTIFIER="pass.com.looply.loyalty"
APPLE_TEAM_IDENTIFIER="XXXXXXXXXX"
APPLE_PASS_CERT_PEM="-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"
APPLE_PASS_KEY_PEM="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----"
APPLE_PASS_KEY_PASSPHRASE=""
APPLE_WWDR_CERT_PEM="-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"

# APNs Push Notifications (for live pass updates)
APPLE_APNS_AUTH_KEY_PEM=""
APPLE_APNS_KEY_ID=""
APPLE_APNS_PRODUCTION="false"
```

---

## 4. Apple Developer Certificates Setup Guide

When you are ready to produce signed passes for production:

1. **Apple Developer Account**: Log in at `developer.apple.com` ($99/year Apple Developer membership).
2. **Register Pass Type ID**:
   - Go to **Certificates, Identifiers & Profiles** -> **Pass Type IDs** -> Click **+**.
   - Set Identifier: `pass.com.looply.loyalty` (matching `APPLE_PASS_TYPE_IDENTIFIER`).
3. **Generate Certificate**:
   - Request a Certificate in Mac Keychain Access (**Certificate Assistant** -> **Request a Certificate from a Certificate Authority**).
   - In Apple Developer portal, upload your CSR and download `pass.cer`.
4. **Convert to PEM Format**:
   ```bash
   # Convert Certificate to PEM
   openssl x509 -inform der -in pass.cer -out pass_cert.pem

   # Export Private Key from Keychain as .p12 and convert to PEM
   openssl pkcs12 -in pass_key.p12 -out pass_key.pem -nodes

   # Download Apple WWDR Intermediate Certificate (G4)
   curl -o wwdr.cer https://www.apple.com/certificateauthority/AppleWWDRCAG4.cer
   openssl x509 -inform der -in wwdr.cer -out wwdr_cert.pem
   ```
5. **Paste PEMs**:
   Paste the contents of `pass_cert.pem`, `pass_key.pem`, and `wwdr_cert.pem` into your environment variables.

---

## 5. Supabase Database Migration

1. Create a free project at `https://supabase.com`.
2. Open the **SQL Editor**.
3. Copy and run the entire SQL migration from `/src/lib/schema.sql` (or click **"Copy SQL Migration"** inside Looply Settings).
4. Paste your project URL and Anon Public Key into Looply Settings or `.env`.

---

## 6. Local Development & Deployment

```bash
# Install dependencies
npm install

# Start full-stack development server on port 3000
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```
