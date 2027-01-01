import { Router, Request, Response } from 'express';
import { getWalletConfigStatus } from './certificates.js';
import { 
  generateSignedPkpass, 
  buildPassJsonObject, 
  MissingAppleCredentialsError 
} from './passGenerator.js';
import { sendWalletPassUpdatePush, recentPushLogs } from './apns.js';

export const walletRouter = Router();

// In-memory registry for device registrations and active pass tokens (backed by Supabase when live)
export interface DeviceRegistration {
  deviceLibraryId: string;
  passTypeId: string;
  serialNumber: string;
  pushToken: string;
  authToken: string;
  updatedAt: string;
}

export const registeredDevices: DeviceRegistration[] = [];
export const passAuthTokens: Record<string, string> = {
  // Pre-seed known tokens
  'LPL-79FA-9B31': 'token_aarav_mehta_9876543210',
  'LPL-42C1-88E2': 'token_diya_sharma_1234567890',
  'LPL-93D4-51F0': 'token_rohit_patel_5544332211',
  'LPL-18B7-77A3': 'token_ananya_iyer_9988776655',
};

// Mock data provider for pass generation when live database is querying or fallback
function getPassDataForCard(cardToken: string) {
  // Subko Specialty Coffee & Bakehouse sample data
  const sampleCustomers: Record<string, any> = {
    'LPL-79FA-9B31': {
      customer: { id: 'c-1', cardToken: 'LPL-79FA-9B31', displayName: 'Aarav Mehta' },
      membership: { id: 'm-1', currentStamps: 4, totalLifetimeStamps: 14, rewardsEarned: 2, rewardsRedeemed: 2 },
    },
    'LPL-42C1-88E2': {
      customer: { id: 'c-2', cardToken: 'LPL-42C1-88E2', displayName: 'Diya Sharma' },
      membership: { id: 'm-2', currentStamps: 6, totalLifetimeStamps: 18, rewardsEarned: 3, rewardsRedeemed: 2 },
    },
    'LPL-93D4-51F0': {
      customer: { id: 'c-3', cardToken: 'LPL-93D4-51F0', displayName: 'Rohit Patel' },
      membership: { id: 'm-3', currentStamps: 2, totalLifetimeStamps: 2, rewardsEarned: 0, rewardsRedeemed: 0 },
    },
    'LPL-18B7-77A3': {
      customer: { id: 'c-4', cardToken: 'LPL-18B7-77A3', displayName: 'Ananya Iyer' },
      membership: { id: 'm-4', currentStamps: 5, totalLifetimeStamps: 11, rewardsEarned: 1, rewardsRedeemed: 1 },
    },
  };

  const selected = sampleCustomers[cardToken] || {
    customer: { id: `c-${cardToken}`, cardToken, displayName: 'Valued Guest' },
    membership: { id: `m-${cardToken}`, currentStamps: 3, totalLifetimeStamps: 3, rewardsEarned: 0, rewardsRedeemed: 0 },
  };

  return {
    business: {
      id: 'biz-1',
      name: 'Subko Specialty Coffee & Bakehouse',
      category: 'cafe',
      area: 'Bandra West',
      city: 'Mumbai',
      address: '2-5, Chapel Road, Ranwar, Bandra West',
      phone: '+91 91522 91522',
    },
    programme: {
      id: 'prog-1',
      name: 'Subko Roasters Stamp Card',
      description: 'Buy 5 artisanal coffees or brews and enjoy your 6th drink on the house.',
      stampsRequired: 6,
      rewardDescription: 'Free Specialty Pour-Over or Artisanal Latte',
    },
    customer: selected.customer,
    membership: selected.membership,
  };
}

// 1. Diagnostics & Configuration Status Endpoint
walletRouter.get('/config-status', (req: Request, res: Response) => {
  const status = getWalletConfigStatus();
  res.json({
    ...status,
    registeredDevicesCount: registeredDevices.length,
    recentPushLogs: recentPushLogs.slice(0, 10),
  });
});

// 2. Direct Pass Download Endpoint
walletRouter.get('/passes/:cardToken/download', async (req: Request, res: Response) => {
  const { cardToken } = req.params;
  const status = getWalletConfigStatus();

  // Enforce Requirement 12: Never simulate successful Wallet integration when credentials are missing.
  if (!status.isConfigured) {
    res.status(503).json({
      success: false,
      error: 'Apple Wallet certificates missing on server',
      message: 'Genuine Apple Wallet .pkpass files require cryptographic signing with an Apple Pass Type ID certificate. Configure the server environment variables to enable direct .pkpass generation.',
      missingItems: status.missingItems,
      configStatus: status,
    });
    return;
  }

  try {
    const passData = getPassDataForCard(cardToken);
    let authToken = passAuthTokens[cardToken];
    if (!authToken) {
      authToken = `token_${cardToken}_${Date.now()}`;
      passAuthTokens[cardToken] = authToken;
    }

    const appUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');

    const pkpassBuffer = await generateSignedPkpass({
      ...passData,
      authToken,
      appUrl,
    });

    res.setHeader('Content-Type', 'application/vnd.apple.pkpass');
    res.setHeader('Content-Disposition', `attachment; filename="looply-${cardToken}.pkpass"`);
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.send(pkpassBuffer);
  } catch (err: any) {
    if (err instanceof MissingAppleCredentialsError) {
      res.status(503).json({
        success: false,
        error: err.message,
        missingItems: err.missingItems,
      });
      return;
    }
    res.status(500).json({
      success: false,
      error: 'Failed to generate signed pass bundle',
      details: err.message || String(err),
    });
  }
});

// 3. Raw pass.json Preview (for diagnostics & developer inspection)
walletRouter.get('/passes/:cardToken/preview-json', (req: Request, res: Response) => {
  const { cardToken } = req.params;
  const passData = getPassDataForCard(cardToken);
  const appUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const authToken = passAuthTokens[cardToken] || 'sample_auth_token_secret_123';

  const passJson = buildPassJsonObject({
    ...passData,
    authToken,
    appUrl,
  });

  res.json(passJson);
});

// 4. Trigger Pass Update Push (Called after stamp award / reward redemption)
walletRouter.post('/notify-update/:cardToken', async (req: Request, res: Response) => {
  const { cardToken } = req.params;
  const registrations = registeredDevices.filter(d => d.serialNumber === cardToken);

  const results = [];
  for (const reg of registrations) {
    const result = await sendWalletPassUpdatePush(reg.deviceLibraryId, reg.serialNumber, reg.pushToken);
    results.push(result);
  }

  res.json({
    success: true,
    cardToken,
    devicesNotified: registrations.length,
    results,
  });
});

// ==============================================================================
// OFFICIAL APPLE WALLET PASSKIT WEB SERVICE SPECIFICATION (v1)
// Specification: https://developer.apple.com/documentation/walletpasses
// ==============================================================================

// Helper: Verify ApplePass Authorization Header
function verifyApplePassAuth(req: Request, serialNumber: string): boolean {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return false;

  const match = authHeader.match(/^ApplePass\s+(.+)$/i);
  if (!match) return false;

  const tokenProvided = match[1];
  const expectedToken = passAuthTokens[serialNumber];

  // In production verify exact match
  if (expectedToken && expectedToken !== tokenProvided) {
    return false;
  }
  return true;
}

// A. Register a Device for Pass Updates
// POST /v1/devices/{deviceLibraryIdentifier}/registrations/{passTypeIdentifier}/{serialNumber}
walletRouter.post('/v1/devices/:deviceLibraryId/registrations/:passTypeId/:serialNumber', (req: Request, res: Response) => {
  const { deviceLibraryId, passTypeId, serialNumber } = req.params;
  const { pushToken } = req.body || {};

  if (!verifyApplePassAuth(req, serialNumber)) {
    res.status(401).send();
    return;
  }

  if (!pushToken) {
    res.status(400).json({ error: 'Missing pushToken in request body' });
    return;
  }

  const authHeader = (req.headers['authorization'] || '').replace(/^ApplePass\s+/i, '');

  const existingIndex = registeredDevices.findIndex(
    d => d.deviceLibraryId === deviceLibraryId && d.serialNumber === serialNumber
  );

  const now = new Date().toISOString();

  if (existingIndex >= 0) {
    registeredDevices[existingIndex].pushToken = pushToken;
    registeredDevices[existingIndex].updatedAt = now;
    res.status(200).send(); // Already registered
    return;
  }

  registeredDevices.push({
    deviceLibraryId,
    passTypeId,
    serialNumber,
    pushToken,
    authToken: authHeader,
    updatedAt: now,
  });

  res.status(201).send(); // Successfully registered
});

// B. Get Serial Numbers Associated with a Device
// GET /v1/devices/{deviceLibraryIdentifier}/registrations/{passTypeIdentifier}
walletRouter.get('/v1/devices/:deviceLibraryId/registrations/:passTypeId', (req: Request, res: Response) => {
  const { deviceLibraryId, passTypeId } = req.params;
  const passesUpdatedSince = req.query.passesUpdatedSince as string;

  const matching = registeredDevices.filter(
    d => d.deviceLibraryId === deviceLibraryId && d.passTypeId === passTypeId
  );

  if (matching.length === 0) {
    res.status(204).send();
    return;
  }

  let serialNumbers = matching.map(m => m.serialNumber);
  if (passesUpdatedSince) {
    const filterTime = new Date(passesUpdatedSince).getTime();
    serialNumbers = matching
      .filter(m => new Date(m.updatedAt).getTime() > filterTime)
      .map(m => m.serialNumber);
  }

  if (serialNumbers.length === 0) {
    res.status(204).send();
    return;
  }

  res.json({
    lastUpdated: new Date().toISOString(),
    serialNumbers,
  });
});

// C. Get Latest Version of a Pass
// GET /v1/passes/{passTypeIdentifier}/{serialNumber}
walletRouter.get('/v1/passes/:passTypeId/:serialNumber', async (req: Request, res: Response) => {
  const { passTypeId, serialNumber } = req.params;

  if (!verifyApplePassAuth(req, serialNumber)) {
    res.status(401).send();
    return;
  }

  const status = getWalletConfigStatus();
  if (!status.isConfigured) {
    res.status(503).json({ error: 'Server certificates missing' });
    return;
  }

  try {
    const passData = getPassDataForCard(serialNumber);
    const authToken = passAuthTokens[serialNumber] || 'token_passkit_auth';
    const appUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');

    const pkpassBuffer = await generateSignedPkpass({
      ...passData,
      authToken,
      appUrl,
    });

    res.setHeader('Content-Type', 'application/vnd.apple.pkpass');
    res.setHeader('Last-Modified', new Date().toUTCString());
    res.send(pkpassBuffer);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// D. Unregister a Device
// DELETE /v1/devices/{deviceLibraryIdentifier}/registrations/{passTypeIdentifier}/{serialNumber}
walletRouter.delete('/v1/devices/:deviceLibraryId/registrations/:passTypeId/:serialNumber', (req: Request, res: Response) => {
  const { deviceLibraryId, serialNumber } = req.params;

  if (!verifyApplePassAuth(req, serialNumber)) {
    res.status(401).send();
    return;
  }

  const idx = registeredDevices.findIndex(
    d => d.deviceLibraryId === deviceLibraryId && d.serialNumber === serialNumber
  );

  if (idx >= 0) {
    registeredDevices.splice(idx, 1);
  }

  res.status(200).send();
});

// E. Device Error and Status Log
// POST /v1/log
walletRouter.post('/v1/log', (req: Request, res: Response) => {
  const { logs } = req.body || {};
  if (Array.isArray(logs)) {
    for (const logItem of logs) {
      console.log('[Apple Wallet Device Log]:', logItem);
    }
  }
  res.status(200).send();
});
