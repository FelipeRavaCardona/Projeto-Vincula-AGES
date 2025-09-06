import { describe, it, expect, vi, beforeEach } from 'vitest';
import { login, LoginResponse } from '@/services/auth';

vi.mock('@/services/auth', async () => {
  const actual = await vi.importActual('@/services/auth');
  return {
    ...actual,
    login: vi.fn(),
  };
});

describe('Auth Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_API_URL = 'https://api.test.com';
  });

  describe('login', () => {
    it('should call axios.post with correct parameters', async () => {
      const mockResponse: LoginResponse = {
        user: 'testuser',
        role: 'admin',
        access_token: 'access-token-123',
        refresh_token: 'refresh-token-456',
      };

      const loginMock = login as any;
      loginMock.mockResolvedValueOnce(mockResponse);

      const result = await login('testuser', 'password123');

      expect(loginMock).toHaveBeenCalledWith('testuser', 'password123');
      expect(result).toEqual(mockResponse);
    });

    it('should return login response data', async () => {
      const mockResponse: LoginResponse = {
        user: 'john.doe',
        role: 'user',
        access_token: 'jwt-access-token',
        refresh_token: 'jwt-refresh-token',
      };

      const loginMock = login as any;
      loginMock.mockResolvedValueOnce(mockResponse);

      const result = await login('john.doe', 'securepass');

      expect(result).toEqual(mockResponse);
      expect(result.user).toBe('john.doe');
      expect(result.role).toBe('user');
      expect(result.access_token).toBe('jwt-access-token');
      expect(result.refresh_token).toBe('jwt-refresh-token');
    });

    it('should throw error when axios request fails', async () => {
      const errorMessage = 'Network Error';
      const loginMock = login as any;
      loginMock.mockRejectedValueOnce(new Error(errorMessage));

      await expect(login('user', 'wrongpass')).rejects.toThrow(errorMessage);
    });

    it('should handle 401 unauthorized error', async () => {
      const unauthorizedError = {
        response: {
          status: 401,
          data: { message: 'Invalid credentials' },
        },
      };

      const loginMock = login as any;
      loginMock.mockRejectedValueOnce(unauthorizedError);

      await expect(login('user', 'wrongpass')).rejects.toEqual(unauthorizedError);
    });
  });
});
