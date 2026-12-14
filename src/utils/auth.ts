import { useSyncExternalStore } from 'react';
import { jwtDecode } from 'jwt-decode';
import axios, { isAxiosError } from 'axios';
import type { DecodedTokenPayload, RefreshQueueItem } from '../types/authTypes';

// --- Token Management and Refresh Logic ---
const TOKEN_KEY = 'devgrid_access_token';
const TOKEN_CHANGED_EVENT = 'devgrid:access-token-changed';

/**
 * Stores the access token in localStorage.
 * If the token is null, it removes it from storage.
 */
export const setAccessToken = (token: string | null) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
  window.dispatchEvent(new Event(TOKEN_CHANGED_EVENT));
};

/**
 * Indicates whether a token string exists in localStorage (even if expired).
 * Cleared only on explicit logout or confirmed 401/403 refresh rejection.
 */
export const hasStoredSessionToken = (): boolean => Boolean(localStorage.getItem(TOKEN_KEY));

/**
 * Retrieves the access token from localStorage if present and not expired.
 * Does not mutate localStorage so expired-session detection can trigger a refresh.
 */
export const getAccessToken = (): string | null => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token || isTokenExpired(token)) {
    return null;
  }
  return token;
};

const subscribeToAccessToken = (callback: () => void) => {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === TOKEN_KEY) {
      callback();
    }
  };
  window.addEventListener(TOKEN_CHANGED_EVENT, callback);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(TOKEN_CHANGED_EVENT, callback);
    window.removeEventListener('storage', onStorage);
  };
};

export const useAccessToken = (): string | null =>
  useSyncExternalStore(subscribeToAccessToken, getAccessToken, () => null);

export const apiBaseUrl = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/+$/, '');

let refreshPromise: Promise<string> | null = null;

const hasFreshToken = (minRemainingMs = 30_000): string | null => {
  const existing = getAccessToken();
  if (!existing) return null;
  const decoded = decodeToken(existing);
  if (!decoded?.exp) return null;
  return decoded.exp * 1000 - Date.now() > minRemainingMs ? existing : null;
};

const runWithCrossTabLock = async <T>(fn: () => Promise<T>): Promise<T> => {
  if (typeof navigator !== 'undefined' && navigator.locks?.request) {
    return navigator.locks.request('devgrid_refresh_lock', fn);
  }
  return fn();
};

const postRefreshRequest = async (): Promise<string> => {
  const { data } = await axios.post(`${apiBaseUrl}/auth/refresh`, {}, { withCredentials: true, timeout: 12_000 });
  if (typeof data.accessToken !== 'string' || !data.accessToken) {
    throw new Error('Refresh response did not include an access token.');
  }
  setAccessToken(data.accessToken);
  return data.accessToken as string;
};

const executeRefreshRequest = async (): Promise<string> => {
  const cached = hasFreshToken();
  if (cached) return cached;

  try {
    return await postRefreshRequest();
  } catch (error) {
    // If a sibling tab rotated the token just before our request reached the server,
    // wait briefly for localStorage to sync and reuse the fresh token, or retry once.
    if (isAxiosError(error) && error.response?.status === 409) {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 150));
        const siblingToken = getAccessToken();
        if (siblingToken) return siblingToken;
      }
      return await postRefreshRequest();
    }
    throw error;
  }
};

export const refreshAccessToken = (): Promise<string> => {
  if (!refreshPromise) {
    refreshPromise = runWithCrossTabLock(executeRefreshRequest)
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
};

export const isAuthRejectionError = (error: unknown): boolean => {
  if (!isAxiosError(error)) return false;
  const status = error.response?.status;
  return status === 401 || status === 403;
};


const apiClient = axios.create({
  baseURL: apiBaseUrl, // Use the Vite proxy in dev or VITE_API_URL in prod
  withCredentials: true, // Important for sending httpOnly cookies (refresh token)
});

apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- JWT Decoding and Expiration Utilities ---

/**
 * Decodes a JWT token to extract its payload.
 * This function does NOT verify the token's signature. It's suitable for
 * frontend use to read token data (like expiration).
 *
 * @param token The JWT token string.
 * @returns The decoded payload, or null if the token is invalid or malformed.
 */
export const decodeToken = (token: string | null): DecodedTokenPayload | null => {
  if (!token) {
    return null;
  }

  try {
    // The jwtDecode library will throw an error if the token is malformed.
    const decoded = jwtDecode<DecodedTokenPayload>(token);
    return decoded;
  } catch (error) {
    console.error('Failed to decode token:', error);
    return null;
  }
};

/**
 * Checks if a JWT token is expired without verifying its signature.
 *
 * @param token The JWT token string.
 * @returns `true` if the token is expired or invalid, `false` otherwise.
 */
export const isTokenExpired = (token: string | null): boolean => {
  if (!token) {
    return true;
  }

  const decoded = decodeToken(token);

  if (!decoded || typeof decoded.exp !== 'number') {
    return true;
  }

  const currentTime = Date.now() / 1000; // Convert to seconds
  return decoded.exp < currentTime;
};



// --- Advanced Token Refresh Logic ---

let isRefreshing = false;
let failedQueue: RefreshQueueItem[] = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Response interceptor to handle token refreshing
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Conditions to reject immediately:
    // 1. The error is not a 401 Unauthorized error.
    // 2. The request was already retried (to prevent infinite loops).
    // 3. The failed request was to the refresh token endpoint itself.
    if (error.response?.status !== 401 || originalRequest._retry || originalRequest.url === '/auth/refresh') {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then(token => {
          originalRequest.headers['Authorization'] = 'Bearer ' + token;
          return apiClient(originalRequest);
        })
        .catch(err => {
          return Promise.reject(err);
        });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const newAccessToken = await refreshAccessToken();
      apiClient.defaults.headers.common['Authorization'] = 'Bearer ' + newAccessToken;
      originalRequest.headers['Authorization'] = 'Bearer ' + newAccessToken;
      processQueue(null, newAccessToken);
      return apiClient(originalRequest);
    } catch (e: unknown) {
      const refreshError = e instanceof Error ? e : new Error('Unknown error during token refresh');

      processQueue(refreshError, null);
      if (isAuthRejectionError(e)) {
        setAccessToken(null);
        window.location.href = '/';
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default apiClient;
