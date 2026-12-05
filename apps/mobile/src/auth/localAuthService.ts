import { authenticateLocalProfile, createLocalProfile, readLocalProfile } from '@dupla4/core';
import type { ProfileCredentials } from '@dupla4/core';
import { pbkdf2Async } from '@noble/hashes/pbkdf2';
import { sha256 } from '@noble/hashes/sha256';
import { bytesToHex } from '@noble/hashes/utils';
import { requireOptionalNativeModule } from 'expo';
import { CryptoDigestAlgorithm, digestStringAsync, getRandomBytesAsync } from 'expo-crypto';
import { Platform } from 'react-native';
import { openLocalDatabase } from '../database';
import type { AuthService } from './service';

export const DEMO_SESSION: Awaited<ReturnType<AuthService['signIn']>> = {
  token: 'mock-session-token',
  user: { id: 'user-001', name: 'Bruno' },
};

const iterations = 600_000;
const nativeKdf = Platform.OS === 'android' && Platform.Version >= 26
  ? requireOptionalNativeModule<{ derive: (password: string, salt: string, cost: number) => Promise<string> }>('LocalPassword')
  : null;
const passwords = {
  derive: async (password: string, salt: string) => nativeKdf
    ? nativeKdf.derive(password, salt, iterations)
    : bytesToHex(await pbkdf2Async(sha256, password, salt, { c: iterations, dkLen: 32 })),
  legacyDigest: (value: string) => digestStringAsync(CryptoDigestAlgorithm.SHA256, value),
};

export async function signInLocal(cpf: string, password: string) {
  return authenticateLocalProfile(await openLocalDatabase(), cpf, password, passwords);
}

export async function registerLocal(input: ProfileCredentials) {
  const salt = Array.from(await getRandomBytesAsync(16), (byte) => byte.toString(16).padStart(2, '0')).join('');
  return createLocalProfile(await openLocalDatabase(), input, salt, passwords);
}

export async function restoreLocal(id: string) {
  return readLocalProfile(await openLocalDatabase(), id);
}
