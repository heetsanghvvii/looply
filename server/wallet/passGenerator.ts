import crypto from 'crypto';
import forge from 'node-forge';
import JSZip from 'jszip';
import { PassJson } from './types.js';
import { 
  getPassCertificate, 
  getDecryptedPrivateKey, 
  getWwdrCertificate, 
  getWalletConfigStatus 
} from './certificates.js';
import { generateDefaultPassImages } from './imageAssets.js';

export interface PassGenerationInput {
  business: {
    id: string;
    name: string;
    category: string;
    area: string;
    city: string;
    address: string;
    phone: string;
  };
  programme: {
    id: string;
    name: string;
    description: string;
    stampsRequired: number;
    rewardDescription: string;
  };
  customer: {
    id: string;
    cardToken: string;
    displayName: string;
  };
  membership: {
    id: string;
    currentStamps: number;
    totalLifetimeStamps: number;
    rewardsEarned: number;
    rewardsRedeemed: number;
  };
  authToken: string;
  appUrl: string;
}

export class MissingAppleCredentialsError extends Error {
  missingItems: string[];
  constructor(message: string, missingItems: string[]) {
    super(message);
    this.name = 'MissingAppleCredentialsError';
    this.missingItems = missingItems;
  }
}

/**
 * Builds the PassKit pass.json object
 */
export function buildPassJsonObject(input: PassGenerationInput): PassJson {
  const { business, programme, customer, membership, authToken, appUrl } = input;
  const passTypeId = process.env.APPLE_PASS_TYPE_IDENTIFIER || 'pass.com.example.looply';
  const teamId = process.env.APPLE_TEAM_IDENTIFIER || 'XXXXXXXXXX';

  const cardWebUrl = `${appUrl}/?card=${encodeURIComponent(customer.cardToken)}`;
  const webServiceBaseUrl = `${appUrl}/api/wallet/v1`;

  const isRewardReady = membership.currentStamps >= programme.stampsRequired;

  const passJson: PassJson = {
    formatVersion: 1,
    passTypeIdentifier: passTypeId,
    teamIdentifier: teamId,
    serialNumber: customer.cardToken,
    organizationName: business.name,
    description: `${business.name} Loyalty Stamp Card`,
    logoText: business.name,
    foregroundColor: 'rgb(255, 255, 255)',
    backgroundColor: 'rgb(20, 21, 24)',
    labelColor: 'rgb(212, 255, 0)', // Electric lime
    webServiceURL: webServiceBaseUrl,
    authenticationToken: authToken,
    barcodes: [
      {
        format: 'PKBarcodeFormatQR',
        message: cardWebUrl,
        messageEncoding: 'iso-8859-1',
        altText: customer.cardToken,
      },
    ],
    barcode: {
      format: 'PKBarcodeFormatQR',
      message: cardWebUrl,
      messageEncoding: 'iso-8859-1',
      altText: customer.cardToken,
    },
    storeCard: {
      headerFields: [
        {
          key: 'stamps',
          label: 'STAMP BALANCE',
          value: `${membership.currentStamps} / ${programme.stampsRequired}`,
          textAlignment: 'PKTextAlignmentRight',
        },
      ],
      primaryFields: [
        {
          key: 'rewardTarget',
          label: isRewardReady ? 'REWARD UNLOCKED' : 'NEXT REWARD',
          value: isRewardReady ? 'CLAIM AT COUNTER 🎉' : programme.rewardDescription,
        },
      ],
      secondaryFields: [
        {
          key: 'customerName',
          label: 'MEMBER',
          value: customer.displayName || 'Looply Guest',
        },
        {
          key: 'rewardsEarned',
          label: 'TOTAL REWARDS',
          value: `${membership.rewardsEarned} Earned`,
          textAlignment: 'PKTextAlignmentRight',
        },
      ],
      auxiliaryFields: [
        {
          key: 'programmeName',
          label: 'PROGRAMME',
          value: programme.name,
        },
        {
          key: 'outlet',
          label: 'LOCATION',
          value: `${business.area}, ${business.city}`,
          textAlignment: 'PKTextAlignmentRight',
        },
      ],
      backFields: [
        {
          key: 'terms',
          label: 'PROGRAMME RULES',
          value: `Collect ${programme.stampsRequired} stamps to unlock: ${programme.rewardDescription}. One stamp awarded per qualifying visit. Rewards are verified and redeemed at the counter.`,
        },
        {
          key: 'businessLocation',
          label: 'OUTLET ADDRESS',
          value: `${business.name}, ${business.address}, ${business.area}, ${business.city}. Phone: ${business.phone || 'Available on counter'}`,
        },
        {
          key: 'memberIdentifier',
          label: 'SECURE CARD IDENTIFIER',
          value: customer.cardToken,
        },
        {
          key: 'platformCredit',
          label: 'POWERED BY LOOPLY',
          value: 'Looply is an app-free digital loyalty platform built for Mumbai. Visit your live card online at any time via Safari or present this pass at checkout.',
        },
      ],
    },
  };

  return passJson;
}

/**
 * Generates and cryptographically signs a genuine .pkpass bundle
 */
export async function generateSignedPkpass(input: PassGenerationInput): Promise<Buffer> {
  const status = getWalletConfigStatus();
  if (!status.isConfigured) {
    throw new MissingAppleCredentialsError(
      'Cannot sign genuine .pkpass: Apple Developer certificates or identifiers are missing from server configuration.',
      status.missingItems
    );
  }

  const passCert = getPassCertificate();
  const privateKey = getDecryptedPrivateKey();
  const wwdrCert = getWwdrCertificate();

  if (!passCert || !privateKey || !wwdrCert) {
    throw new MissingAppleCredentialsError(
      'Failed to load valid certificates or private key for PKCS#7 signing.',
      status.missingItems
    );
  }

  // 1. Build pass.json
  const passJsonObject = buildPassJsonObject(input);
  const passJsonBuffer = Buffer.from(JSON.stringify(passJsonObject, null, 2), 'utf-8');

  // 2. Generate required images
  const images = generateDefaultPassImages();

  // 3. Prepare bundle files
  const files: Record<string, Buffer> = {
    'pass.json': passJsonBuffer,
    ...images,
  };

  // 4. Compute SHA-1 hashes for manifest.json
  const manifest: Record<string, string> = {};
  for (const [filename, content] of Object.entries(files)) {
    const sha1 = crypto.createHash('sha1').update(content).digest('hex');
    manifest[filename] = sha1;
  }
  const manifestBuffer = Buffer.from(JSON.stringify(manifest, null, 2), 'utf-8');

  // 5. Create PKCS#7 detached signature of manifest.json
  const p7 = forge.pkcs7.createSignedData();
  p7.content = forge.util.createBuffer(manifestBuffer.toString('binary'));
  p7.addCertificate(passCert);
  p7.addCertificate(wwdrCert);
  p7.addSigner({
    key: privateKey as any,
    certificate: passCert,
    digestAlgorithm: forge.pki.oids.sha256,
    authenticatedAttributes: [
      {
        type: forge.pki.oids.contentType,
        value: forge.pki.oids.data,
      },
      {
        type: forge.pki.oids.messageDigest,
      },
      {
        type: forge.pki.oids.signingTime,
        value: forge.asn1.dateToUtcTime(new Date()) as any,
      },
    ],
  });

  p7.sign({ detached: true });
  const derSignature = forge.asn1.toDer(p7.toAsn1()).getBytes();
  const signatureBuffer = Buffer.from(derSignature, 'binary');

  // 6. Assemble into .pkpass ZIP file
  const zip = new JSZip();
  for (const [filename, content] of Object.entries(files)) {
    zip.file(filename, content);
  }
  zip.file('manifest.json', manifestBuffer);
  zip.file('signature', signatureBuffer);

  const pkpassBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  return pkpassBuffer;
}
