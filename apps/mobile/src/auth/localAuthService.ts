import { authenticateLocalProfile, createLocalProfile, readLocalProfile } from '@dupla4/core';
import type { ProfileCredentials } from '@dupla4/core';
import { CryptoDigestAlgorithm, digestStringAsync, getRandomBytesAsync } from 'expo-crypto';
import { openLocalDatabase } from '../database';
import type { AuthService } from './service';

export const DEMO_SESSION: Awaited<ReturnType<AuthService['signIn']>> = {
  token: 'mock-session-token',
  user: { id: 'user-001', name: 'Bruno' },
};

const digest = (value: string) => digestStringAsync(CryptoDigestAlgorithm.SHA256, value);

export async function signInLocal(cpf: string, password: string) {
  return authenticateLocalProfile(await openLocalDatabase(), cpf, password, digest);
}

export async function registerLocal(input: ProfileCredentials) {
  const salt = Array.from(await getRandomBytesAsync(16), (byte) => byte.toString(16).padStart(2, '0')).join('');
  return createLocalProfile(await openLocalDatabase(), input, salt, digest);
}

export async function restoreLocal(id: string) {
  return readLocalProfile(await openLocalDatabase(), id);
}
