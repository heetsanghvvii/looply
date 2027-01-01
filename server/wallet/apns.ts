export interface PushNotificationResult {
  deviceLibraryId: string;
  serialNumber: string;
  pushToken: string;
  success: boolean;
  message: string;
  timestamp: string;
}

// In-memory record of recent pass update events and push dispatches for debugging and audit
export const recentPushLogs: PushNotificationResult[] = [];

/**
 * Placeholder for the empty push that tells a device to fetch its updated pass.
 * It records the request but does not contact Apple.
 */
export async function sendWalletPassUpdatePush(
  deviceLibraryId: string,
  serialNumber: string,
  pushToken: string
): Promise<PushNotificationResult> {
  const apnsKeyPem = process.env.APPLE_APNS_AUTH_KEY_PEM;
  const apnsKeyId = process.env.APPLE_APNS_KEY_ID;
  const teamId = process.env.APPLE_TEAM_IDENTIFIER;

  const timestamp = new Date().toISOString();

  if (!apnsKeyPem || !apnsKeyId || !teamId) {
    const result: PushNotificationResult = {
      deviceLibraryId,
      serialNumber,
      pushToken: pushToken ? `${pushToken.substring(0, 8)}...` : 'unknown',
      success: false,
      message: 'APNs credentials not configured on server (requires APPLE_APNS_AUTH_KEY_PEM and APPLE_APNS_KEY_ID). Device registered; pass will refresh when user opens Wallet.',
      timestamp,
    };
    recentPushLogs.unshift(result);
    if (recentPushLogs.length > 50) recentPushLogs.pop();
    return result;
  }

  // Sending to Apple's push service is not built yet, so never report success.
  const result: PushNotificationResult = {
    deviceLibraryId,
    serialNumber,
    pushToken: `${pushToken.substring(0, 8)}...`,
    success: false,
    message: 'Push sending is not built yet. The pass refreshes when the customer opens it in Wallet.',
    timestamp,
  };
  recentPushLogs.unshift(result);
  if (recentPushLogs.length > 50) recentPushLogs.pop();
  return result;
}
