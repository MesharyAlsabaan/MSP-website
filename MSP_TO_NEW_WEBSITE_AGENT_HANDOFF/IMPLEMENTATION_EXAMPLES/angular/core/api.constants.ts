import { environment } from '../../../environments/environment';

/** Base URL for all backend API calls. */
export const API_URL = environment.apiUrl;

/** Base URL of the office vendor service (vendor portal + vendor review). */
export const VENDOR_API_URL = environment.vendorApiUrl;

/** localStorage keys used across the app. */
export const STORAGE_KEYS = {
  theme: 'brand-theme',
  lang: 'brand-lang',
  token: 'brand-token',
  refresh: 'brand-refresh',
  role: 'brand-role',
  user: 'brand-user',
  /** Vendor portal session — separate from the staff token above. */
  vendorToken: 'brand-vendor-token',
  vendorAccount: 'brand-vendor-account',
} as const;
