import { loadStripe } from '@stripe/stripe-js';
import API_BASE_URL from '../apiConfig';

let configPromise = null;
let stripePromiseCache = null;

export function getPublicConfig() {
  if (!configPromise) {
    configPromise = fetch(`${API_BASE_URL}/api/config/public`, {
      credentials: 'include',
    }).then((res) => {
      if (!res.ok) throw new Error('Failed to load public configuration');
      return res.json();
    });
  }
  return configPromise;
}

export function getStripePromise() {
  if (!stripePromiseCache) {
    stripePromiseCache = getPublicConfig().then((cfg) => {
      if (!cfg?.stripePublishableKey) return null;
      return loadStripe(cfg.stripePublishableKey);
    });
  }
  return stripePromiseCache;
}
