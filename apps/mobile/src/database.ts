import { migrateLedger } from '@dupla4/core';
import { openDatabaseAsync } from 'expo-sqlite';

let connection: ReturnType<typeof openDatabaseAsync> | undefined;

export function openLocalDatabase() {
  connection ??= openDatabaseAsync('senior-bank-local.db').then(async (db) => {
    try {
      await migrateLedger(db);
      return db;
    } catch (cause) {
      await db.closeAsync();
      throw cause;
    }
  }).catch((cause) => {
    connection = undefined;
    throw cause;
  });
  return connection;
}
