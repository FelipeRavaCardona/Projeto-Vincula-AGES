import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('UserService', () => {
  let getCurrentUser: () => Promise<{ name: string; role: string } | null>;
  let logout: () => Promise<void>;

  beforeEach(async () => {
    vi.resetModules();
    const module = await import('@/services/userService');
    getCurrentUser = module.getCurrentUser;
    logout = module.logout;
  });

  describe('getCurrentUser', () => {
    it('should return the current logged user by default', async () => {
      const user = await getCurrentUser();

      expect(user).toEqual({
        name: 'Cicrano',
        role: 'Promotor',
      });
    });

    it('should return user with correct properties', async () => {
      const user = await getCurrentUser();

      expect(user).toHaveProperty('name');
      expect(user).toHaveProperty('role');
      expect(typeof user?.name).toBe('string');
      expect(typeof user?.role).toBe('string');
    });

    it('should return null after logout', async () => {
      let user = await getCurrentUser();
      expect(user).not.toBeNull();

      await logout();

      user = await getCurrentUser();
      expect(user).toBeNull();
    });
  });

  describe('logout', () => {
    it('should clear the current user', async () => {
      let user = await getCurrentUser();
      expect(user).not.toBeNull();

      await logout();

      user = await getCurrentUser();
      expect(user).toBeNull();
    });

    it('should return void', async () => {
      const result = await logout();
      expect(result).toBeUndefined();
    });

    it('should work multiple times', async () => {
      await logout();
      await logout();
      await logout();

      const user = await getCurrentUser();
      expect(user).toBeNull();
    });
  });

  describe('integration', () => {
    it('should maintain state between calls', async () => {
      let user = await getCurrentUser();
      expect(user?.name).toBe('Cicrano');

      await logout();
      user = await getCurrentUser();
      expect(user).toBeNull();
    });
  });
});
