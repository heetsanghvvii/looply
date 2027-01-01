// BASE_URL is '/' locally and '/looply/' on GitHub Pages.
const appRoot = () => `${window.location.origin}${import.meta.env.BASE_URL}`;

export const cardLink = (cardToken: string) => `${appRoot()}?card=${encodeURIComponent(cardToken)}`;
export const joinLink = (businessId: string) => `${appRoot()}?join=${encodeURIComponent(businessId)}`;
export const homeLink = () => appRoot();

export const REPO_URL = 'https://github.com/heetsanghvvii/looply';

/** Returns false when the browser blocks clipboard access. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
