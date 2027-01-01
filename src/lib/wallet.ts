// The Apple Wallet server (server/wallet) is optional. The static demo has no
// server at all, so every caller must cope with `null`.

const isStaticDemo = import.meta.env.VITE_STATIC_DEMO === 'true';

export async function fetchWalletJson(path: string): Promise<any | null> {
  if (isStaticDemo) return null;
  try {
    const res = await fetch(`/api/wallet${path}`);
    // A static host can answer with an HTML page, so check the type as well.
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/** Server configuration, or null when there is no wallet server. */
export const fetchWalletStatus = () => fetchWalletJson('/config-status');

/** Asks the server to refresh saved passes. Does nothing without a server. */
export async function requestWalletPassUpdate(cardToken: string) {
  if (isStaticDemo) return;
  try {
    await fetch(`/api/wallet/notify-update/${encodeURIComponent(cardToken)}`, { method: 'POST' });
  } catch {
    // The stamp is already saved; a missed pass refresh must not block the counter.
  }
}
