/** Google Maps lazy script loader with VITE_GOOGLE_MAPS_API_KEY support and gm_authFailure handling. */

let isLoading = false;
let isLoaded = false;
const loadCallbacks: (() => void)[] = [];

interface GoogleMapsWindow {
  google?: { maps?: unknown };
  gm_authFailure?: () => void;
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?: string;
}

/** Load Google Maps JavaScript API script once lazily. */
export function loadGoogleMapsScript(onAuthFailure?: () => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const win = window as unknown as GoogleMapsWindow;
    if (isLoaded && win.google && win.google.maps) {
      resolve();
      return;
    }

    loadCallbacks.push(() => resolve());

    if (isLoading) {
      return;
    }

    isLoading = true;

    win.gm_authFailure = () => {
      console.warn(
        'Google Maps authentication failure (gm_authFailure triggered). Switching to simulation provider.'
      );
      if (onAuthFailure) {
        onAuthFailure();
      }
      window.dispatchEvent(new CustomEvent('gmp-auth-failure'));
    };

    const apiKey =
      (typeof window !== 'undefined' && win.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) ||
      import.meta.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
      import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
      '';

    if (!apiKey) {
      isLoading = false;
      if (onAuthFailure) onAuthFailure();
      window.dispatchEvent(new CustomEvent('gmp-auth-failure'));
      reject(new Error('Missing Google Maps API Key'));
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=routes,places`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      isLoaded = true;
      isLoading = false;
      loadCallbacks.forEach((cb) => cb());
      loadCallbacks.length = 0;
    };

    script.onerror = (err) => {
      isLoading = false;
      console.error('Failed to load Google Maps script:', err);
      if (onAuthFailure) onAuthFailure();
      window.dispatchEvent(new CustomEvent('gmp-auth-failure'));
      reject(err);
    };

    document.head.appendChild(script);
  });
}
