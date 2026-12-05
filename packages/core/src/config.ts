declare const process: {
  env: {
    EXPO_PUBLIC_API_BASE_URL?: string;
    EXPO_PUBLIC_USE_MOCKS?: string;
    EXPO_PUBLIC_ENABLED_MODULES?: string;
    EXPO_PUBLIC_API_CLIENT_ID?: string;
    EXPO_PUBLIC_API_CLIENT_SECRET?: string;
  };
};

export const DEFAULT_API_BASE_URL =
  'https://hacktowncredback2026-sandbox.mxapps.io/rest/digitalbanking/v1';

const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim() || DEFAULT_API_BASE_URL;

export const appConfig = {
  baseUrl,
  useMocks: process.env.EXPO_PUBLIC_USE_MOCKS === 'true',
  enabledModules: (process.env.EXPO_PUBLIC_ENABLED_MODULES ?? 'account,cards')
    .split(',')
    .map((moduleId) => moduleId.trim())
    .filter(Boolean),
  clientId: process.env.EXPO_PUBLIC_API_CLIENT_ID?.trim() || 'cliente-id',
  clientSecret: process.env.EXPO_PUBLIC_API_CLIENT_SECRET?.trim() || 'cliente-secret',
};
