import { beforeEach, describe, expect, it, vi } from 'vitest';

const toBase64Url = (value: string) =>
  btoa(value).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const makeJwt = (expOffsetSeconds: number) => {
  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = toBase64Url(
    JSON.stringify({
      sub: 'user-1',
      role: 'STUDENT',
      sid: 'sid-1',
      state: 'ONBOARDING_COMPLETED',
      techRole: null,
      exp: Math.floor(Date.now() / 1000) + expOffsetSeconds,
    }),
  );
  return `${header}.${payload}.sig`;
};

const createMemoryStorage = () => {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
};

class MockBroadcastChannel {
  static instances: MockBroadcastChannel[] = [];
  name: string;
  onmessage: ((event: MessageEvent) => void) | null = null;
  postMessage = vi.fn((data: unknown) => {
    for (const instance of MockBroadcastChannel.instances) {
      if (instance !== this) {
        instance.onmessage?.({ data } as MessageEvent);
      }
    }
  });
  constructor(name: string) {
    this.name = name;
    MockBroadcastChannel.instances.push(this);
  }
}

describe('in-memory access token storage', () => {
  let storage: ReturnType<typeof createMemoryStorage>;
  let dispatchedEvents: string[];

  beforeEach(async () => {
    vi.resetModules();
    storage = createMemoryStorage();
    dispatchedEvents = [];
    MockBroadcastChannel.instances = [];

    vi.stubGlobal('localStorage', storage);
    vi.stubGlobal('BroadcastChannel', MockBroadcastChannel);
    vi.stubGlobal('Event', class MockEvent {
      type: string;
      constructor(type: string) {
        this.type = type;
      }
    });
    vi.stubGlobal('window', {
      dispatchEvent: (event: { type: string }) => {
        dispatchedEvents.push(event.type);
        return true;
      },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
  });

  it('keeps access tokens in memory only and removes legacy localStorage tokens', async () => {
    storage.setItem('devgrid_access_token', 'old-persisted-token');
    storage.setItem('devgrid_refresh_token', 'old-refresh-token');
    const auth = await import('./auth');
    const validToken = makeJwt(300);

    auth.setAccessToken(validToken);

    expect(auth.getAccessToken()).toBe(validToken);
    expect(storage.getItem('devgrid_access_token')).toBeNull();
    expect(storage.getItem('devgrid_refresh_token')).toBeNull();
    expect(storage.getItem('devgrid_session_active')).toBe('1');
    expect(storage.getItem('devgrid_has_logged_in')).toBe('1');
    expect(auth.hasStoredSessionToken()).toBe(true);
    expect(dispatchedEvents).toContain('devgrid:access-token-changed');
  });

  it('returns null from getAccessToken when expired while preserving session hint for refresh', async () => {
    const auth = await import('./auth');
    const expiredToken = makeJwt(-60);

    auth.setAccessToken(expiredToken);

    expect(auth.getAccessToken()).toBeNull();
    expect(auth.hasStoredSessionToken()).toBe(true);
  });

  it('clears in-memory token, session hint, and Authorization default header on clearAuthSession', async () => {
    const auth = await import('./auth');
    const validToken = makeJwt(300);

    auth.setAccessToken(validToken);
    auth.default.defaults.headers.common['Authorization'] = `Bearer ${validToken}`;

    auth.clearAuthSession();

    expect(auth.getAccessToken()).toBeNull();
    expect(auth.hasStoredSessionToken()).toBe(false);
    expect(storage.getItem('devgrid_session_active')).toBeNull();
    expect(storage.getItem('devgrid_refresh_token')).toBeNull();
    expect(storage.getItem('devgrid_has_logged_in')).toBe('1');
    expect(auth.default.defaults.headers.common['Authorization']).toBeUndefined();
  });

  it('syncs token updates and session clears across tabs via BroadcastChannel', async () => {
    const auth = await import('./auth');
    const validToken = makeJwt(300);

    // Initialize the auth channel in this module instance
    auth.setAccessToken(null);
    const receiver = MockBroadcastChannel.instances[0];
    const sibling = new MockBroadcastChannel('devgrid_auth');

    sibling.postMessage({ type: 'TOKEN_UPDATED', accessToken: validToken });
    expect(auth.getAccessToken()).toBe(validToken);
    expect(receiver.onmessage).not.toBeNull();

    sibling.postMessage({ type: 'SESSION_CLEARED' });
    expect(auth.getAccessToken()).toBeNull();
  });
});
