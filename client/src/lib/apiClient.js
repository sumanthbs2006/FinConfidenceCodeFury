import { auth } from './firebase';

const isProductionDomain =
  typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1';

const DEFAULT_PROD_URL = 'https://finconfidencecodefury-1.onrender.com/api';
const DEFAULT_LOCAL_URL = 'http://localhost:5000/api';

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (isProductionDomain ? DEFAULT_PROD_URL : DEFAULT_LOCAL_URL);

/**
 * Shared API Client that automatically attaches the user-specific ID Token
 * in the Authorization: Bearer <token> header.
 */
class ApiClient {
  constructor(baseUrl = BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async getAuthToken() {
    // 1. Check if real Firebase user is signed in
    if (auth && auth.currentUser) {
      try {
        return await auth.currentUser.getIdToken();
      } catch (error) {
        console.error('[ApiClient] Failed to get Firebase ID token:', error);
      }
    }

    // 2. Check stored session user in localStorage
    const storedSession = localStorage.getItem('finconfidence_demo_user');
    if (storedSession) {
      try {
        const parsed = JSON.parse(storedSession);
        if (parsed?.uid) {
          return `demo_token_${parsed.uid}`;
        }
      } catch (e) {
        console.warn('[ApiClient] Failed to parse stored session:', e);
      }
    }

    return null;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    const token = await this.getAuthToken();

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Support FormData for multipart uploads (e.g. CSV upload)
    if (options.body instanceof FormData) {
      delete headers['Content-Type'];
    }

    const controller = new AbortController();
    const timeoutMs = options.timeoutMs || 7000;
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const config = {
      ...options,
      headers,
      signal: controller.signal,
    };

    try {
      const response = await fetch(url, config);
      clearTimeout(timeoutId);
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errorMessage =
          data.error || data.message || `Request failed with status ${response.status}`;
        const error = new Error(errorMessage);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        console.warn(`[ApiClient] Request timed out for ${url}`);
        throw new Error('Backend server took too long to respond. Connecting in offline demo mode.');
      }
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        console.error(`[ApiClient] Network error connecting to ${url}:`, error);
        throw new Error(
          `Unable to connect to backend server (${this.baseUrl}).`
        );
      }
      throw error;
    }
  }

  get(endpoint, headers = {}) {
    return this.request(endpoint, { method: 'GET', headers });
  }

  post(endpoint, body, headers = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
      headers,
    });
  }

  put(endpoint, body, headers = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
      headers,
    });
  }

  delete(endpoint, headers = {}) {
    return this.request(endpoint, { method: 'DELETE', headers });
  }
}

export const apiClient = new ApiClient();
