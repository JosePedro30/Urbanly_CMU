import { describe, expect, it, beforeEach } from 'vitest';

function makeStorage() {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
}

const USERS_KEY = 'urbanly-users';

describe('authStore local users', () => {
  beforeEach(() => {
    const storage = makeStorage();
    globalThis.localStorage = storage;
  });

  it('não permite login sem registo', async () => {
    const { useAuthStore } = await import('./authStore');
    const ok = await useAuthStore.getState().login('a@a.com', '123456');
    expect(ok).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('regista e permite login com as credenciais certas', async () => {
    const { useAuthStore } = await import('./authStore');

    const registered = await useAuthStore.getState().register('Ana', 'ANA@Email.com', '123456');
    expect(registered).toBe(true);
    useAuthStore.getState().logout();

    const ok = await useAuthStore.getState().login('ana@email.com', '123456');
    expect(ok).toBe(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().user?.email).toBe('ana@email.com');
    const raw = globalThis.localStorage.getItem(USERS_KEY);
    expect(raw).not.toBeNull();
  });

  it('bloqueia registo com email duplicado', async () => {
    const { useAuthStore } = await import('./authStore');

    const first = await useAuthStore.getState().register('Ana', 'ana@email.com', '123456');
    expect(first).toBe(true);

    useAuthStore.getState().logout();

    const second = await useAuthStore.getState().register('Outra', 'ANA@email.com', '123456');
    expect(second).toBe(false);
  });

  it('bloqueia login com password errada', async () => {
    const { useAuthStore } = await import('./authStore');

    const registered = await useAuthStore.getState().register('Ana', 'ana@email.com', '123456');
    expect(registered).toBe(true);

    useAuthStore.getState().logout();

    const ok = await useAuthStore.getState().login('ana@email.com', 'xxxxxx');
    expect(ok).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});
