import type { MockDataRow, PluginAPI } from '@orca/plugin-sdk';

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

export function createHostApi(): PluginAPI {
  return {
    getData: () => mockQueryUsers(),
  };
}
