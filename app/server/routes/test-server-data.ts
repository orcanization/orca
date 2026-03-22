import type { MockDataRow } from '@orca/plugin-sdk';
import { getDb } from '../db/client';
import { testServerDataTable } from '../db/schema';

export async function getTestServerData(): Promise<MockDataRow[]> {
  const rows = getDb().select().from(testServerDataTable).all();
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: row.createdAt,
  }));
}

