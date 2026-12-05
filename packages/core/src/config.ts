declare const process: {
  env: {
    EXPO_PUBLIC_API_BASE_URL?: string;
    EXPO_PUBLIC_USE_MOCKS?: string;
    EXPO_PUBLIC_ENABLED_MODULES?: string;
  };
};

const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim() ?? '';

export const appConfig = {
  baseUrl,
  useMocks: !baseUrl || process.env.EXPO_PUBLIC_USE_MOCKS === 'true',
  enabledModules: (process.env.EXPO_PUBLIC_ENABLED_MODULES ?? 'account,cards')
    .split(',')
    .map((moduleId) => moduleId.trim())
    .filter(Boolean),
};
