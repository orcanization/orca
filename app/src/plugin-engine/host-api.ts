import { PERMISSION_READ_DATA, type MockDataRow, type PluginAPI } from '@orca/plugin-sdk';

/** Simulated DB read — replace with a real client later. */
async function mockQueryUsers(): Promise<MockDataRow[]> {
  return [
    {
      id: 'u-1',
      name: 'Ada Lovelace',
      email: 'ada@example.local',
      createdAt: '1843-10-01T12:00:00.000Z',
    },
    {
      id: 'u-2',
      name: 'Grace Hopper',
      email: 'grace@example.local',
      createdAt: '1952-05-01T09:30:00.000Z',
    },
  ];
}

/**
 * API scoped to one plugin instance. Permission checks happen here (SDK contract).
 * Extend: wrap new methods with the same pattern (check `permissions` then delegate).
 */
export function createHostApi(permissions: readonly string[]): PluginAPI {
  return {
    getData: async () => {
      if (!permissions.includes(PERMISSION_READ_DATA)) {
        throw new Error(`Permission denied: "${PERMISSION_READ_DATA}" required for api.getData()`);
      }
      return mockQueryUsers();
    },
  };
}
