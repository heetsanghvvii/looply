import forge from 'node-forge';
import { WalletCredentialStatus } from './types.js';

function cleanPem(raw: string | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  let str = raw.trim();
  // Check if it's base64 encoded without PEM headers
  if (!str.includes('-----BEGIN') && !str.includes('-----END')) {
    try {
      const decoded = Buffer.from(str, 'base64').toString('utf-8');
      if (decoded.includes('-----BEGIN')) {
        str = decoded;
      }
    } catch {
      // not base64
    }
  }
  return str;
}

export function getWalletConfigStatus(): WalletCredentialStatus {
  const missingItems: string[] = [];

  const passTypeId = process.env.APPLE_PASS_TYPE_IDENTIFIER;
  const teamId = process.env.APPLE_TEAM_IDENTIFIER;
  const certPem = cleanPem(process.env.APPLE_PASS_CERT_PEM);
  const keyPem = cleanPem(process.env.APPLE_PASS_KEY_PEM);
  const wwdrPem = cleanPem(process.env.APPLE_WWDR_CERT_PEM);
  const apnsPem = cleanPem(process.env.APPLE_APNS_AUTH_KEY_PEM);

  const passTypeIdConfigured = Boolean(passTypeId && passTypeId.trim());
  if (!passTypeIdConfigured) missingItems.push('APPLE_PASS_TYPE_IDENTIFIER (e.g. pass.com.example.looply)');

  const teamIdConfigured = Boolean(teamId && teamId.trim());
  if (!teamIdConfigured) missingItems.push('APPLE_TEAM_IDENTIFIER (10-character Apple Developer Team ID)');

  let passCertValid = false;
  let passCertExpiresAt: string | undefined;
  let passCertSubject: string | undefined;
  const passCertConfigured = Boolean(certPem);

  if (passCertConfigured && certPem) {
    try {
      const cert = forge.pki.certificateFromPem(certPem);
      passCertExpiresAt = cert.validity.notAfter.toISOString();
      const now = new Date();
      passCertValid = cert.validity.notAfter > now && cert.validity.notBefore < now;
      const cn = cert.subject.getField('CN');
      passCertSubject = cn ? String(cn.value) : 'Pass Type ID Certificate';
      if (!passCertValid) {
        missingItems.push('APPLE_PASS_CERT_PEM is expired or not yet valid');
      }
    } catch (e) {
      passCertValid = false;
      missingItems.push('APPLE_PASS_CERT_PEM is not a valid PEM certificate');
    }
  } else {
    missingItems.push('APPLE_PASS_CERT_PEM (Pass Type ID certificate)');
  }

  let passKeyValid = false;
  const passKeyConfigured = Boolean(keyPem);
  if (passKeyConfigured && keyPem) {
    try {
      const passphrase = process.env.APPLE_PASS_KEY_PASSPHRASE;
      if (passphrase) {
        forge.pki.decryptRsaPrivateKey(keyPem, passphrase);
      } else {
        forge.pki.privateKeyFromPem(keyPem);
      }
      passKeyValid = true;
    } catch (e) {
      passKeyValid = false;
      missingItems.push('APPLE_PASS_KEY_PEM is invalid or passphrase incorrect');
    }
  } else {
    missingItems.push('APPLE_PASS_KEY_PEM (Private key for Pass Type ID)');
  }

  let wwdrCertValid = false;
  const wwdrCertConfigured = Boolean(wwdrPem);
  if (wwdrCertConfigured && wwdrPem) {
    try {
      const cert = forge.pki.certificateFromPem(wwdrPem);
      wwdrCertValid = cert.validity.notAfter > new Date();
    } catch (e) {
      wwdrCertValid = false;
      missingItems.push('APPLE_WWDR_CERT_PEM is not a valid PEM certificate');
    }
  } else {
    missingItems.push('APPLE_WWDR_CERT_PEM (Apple Worldwide Developer Relations G4 Certificate)');
  }

  const apnsConfigured = Boolean(apnsPem);

  const isConfigured = 
    passTypeIdConfigured &&
    teamIdConfigured &&
    passCertValid &&
    passKeyValid &&
    wwdrCertValid;

  let statusMessage = '';
  if (isConfigured) {
    statusMessage = 'Apple Wallet certificates and identifiers are active and verified. Live .pkpass generation is ready.';
  } else {
    statusMessage = `Apple Wallet integration requires Apple Developer certificates (${missingItems.length} configuration items pending).`;
  }

  return {
    isConfigured,
    passTypeIdConfigured,
    passTypeIdValue: passTypeId,
    teamIdConfigured,
    teamIdValue: teamId,
    passCertConfigured,
    passCertValid,
    passCertExpiresAt,
    passCertSubject,
    passKeyConfigured,
    passKeyValid,
    wwdrCertConfigured,
    wwdrCertValid,
    apnsConfigured,
    missingItems,
    statusMessage,
  };
}

export function getDecryptedPrivateKey(): forge.pki.PrivateKey | null {
  const keyPem = cleanPem(process.env.APPLE_PASS_KEY_PEM);
  if (!keyPem) return null;
  try {
    const passphrase = process.env.APPLE_PASS_KEY_PASSPHRASE;
    if (passphrase) {
      return forge.pki.decryptRsaPrivateKey(keyPem, passphrase);
    }
    return forge.pki.privateKeyFromPem(keyPem);
  } catch {
    return null;
  }
}

export function getPassCertificate(): forge.pki.Certificate | null {
  const certPem = cleanPem(process.env.APPLE_PASS_CERT_PEM);
  if (!certPem) return null;
  try {
    return forge.pki.certificateFromPem(certPem);
  } catch {
    return null;
  }
}

export function getWwdrCertificate(): forge.pki.Certificate | null {
  const wwdrPem = cleanPem(process.env.APPLE_WWDR_CERT_PEM);
  if (!wwdrPem) return null;
  try {
    return forge.pki.certificateFromPem(wwdrPem);
  } catch {
    return null;
  }
}
