import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

describe('API Library', () => {
  let originalEnv: string | undefined;

  beforeEach(() => {
    originalEnv = process.env.NEXT_PUBLIC_API_URL;
    vi.resetModules();
  });

  afterEach(() => {
    if (originalEnv !== undefined) {
      process.env.NEXT_PUBLIC_API_URL = originalEnv;
    } else {
      delete process.env.NEXT_PUBLIC_API_URL;
    }
    vi.resetModules();
  });

  describe('getApiUrl', () => {
    it('should return API URL when environment variable is set', async () => {
      const testUrl = 'https://api.test.com';
      process.env.NEXT_PUBLIC_API_URL = testUrl;

      const { getApiUrl } = await import('@/lib/api');
      const result = getApiUrl();

      expect(result).toBe(testUrl);
    });

    it('should throw error when API URL is not defined', async () => {
      delete process.env.NEXT_PUBLIC_API_URL;

      const { getApiUrl } = await import('@/lib/api');
      
      expect(() => getApiUrl()).toThrow('API URL is not defined');
    });

    it('should throw error when API URL is empty string', async () => {
      process.env.NEXT_PUBLIC_API_URL = '';

      const { getApiUrl } = await import('@/lib/api');
      
      expect(() => getApiUrl()).toThrow('API URL is not defined');
    });

    it('should return correct URL for different environments', async () => {
      const testCases = [
        'https://api.production.com',
        'https://api.staging.com',
        'http://localhost:3000',
        'https://api.dev.com/v1',
      ];

      for (const url of testCases) {
        process.env.NEXT_PUBLIC_API_URL = url;
        vi.resetModules();
        
        const { getApiUrl } = await import('@/lib/api');
        const result = getApiUrl();
        expect(result).toBe(url);
      }
    });

    it('should handle URLs with trailing slashes', async () => {
      const urlWithSlash = 'https://api.test.com/';
      process.env.NEXT_PUBLIC_API_URL = urlWithSlash;

      const { getApiUrl } = await import('@/lib/api');
      const result = getApiUrl();

      expect(result).toBe(urlWithSlash);
    });

    it('should handle URLs with paths', async () => {
      const urlWithPath = 'https://api.test.com/v1/api';
      process.env.NEXT_PUBLIC_API_URL = urlWithPath;

      const { getApiUrl } = await import('@/lib/api');
      const result = getApiUrl();

      expect(result).toBe(urlWithPath);
    });
  });
});
