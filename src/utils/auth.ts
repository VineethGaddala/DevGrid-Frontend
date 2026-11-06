import { jwtDecode } from 'jwt-decode';
import axios from 'axios'; 
import type { DecodedTokenPayload, RefreshQueueItem } from '../types/authTypes';

// --- Token Management and Refresh Logic ---
const TOKEN_KEY = 'devgrid_access_token';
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
  window.dispatchEvent(new Event('devgrid:access-token-changed'));
};

/**
 * Retrieves the access token from localStorage.
 */
export const getAccessToken = (): string | null => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && isTokenExpired(token)) {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return token;
};

const apiBaseUrl = import.meta.env.VITE_API_URL ?? '/api';

let refreshPromise: Promise<string> | null = null;

export const refreshAccessToken = (): Promise<string> => {
  if (!refreshPromise) {
    refreshPromise = axios.post(`${apiBaseUrl}/auth/refresh`, {}, { withCredentials: true })
      .then(({ data }) => {
        if (typeof data.accessToken !== 'string' || !data.accessToken) {
          throw new Error('Refresh response did not include an access token.');
        }
        setAccessToken(data.accessToken);
        return data.accessToken as string;
      })
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
};


const apiClient = axios.create({
  baseURL: apiBaseUrl, // Use the Vite proxy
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
      setAccessToken(null); 
      window.location.href = '/';
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default apiClient;
