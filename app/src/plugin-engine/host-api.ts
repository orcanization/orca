import { PERMISSION_READ_DATA, type MockDataRow, type PluginAPI } from '@orca/plugin-sdk';

export type HostDataContext = {
  serverData: MockDataRow[];
};

/**
 * API scoped to one plugin instance. Permission checks happen here (SDK contract).
 * Extend: wrap new methods with the same pattern (check `permissions` then delegate).
 */
export function createHostApi(permissions: readonly string[], dataContext: HostDataContext): PluginAPI {
  return {
    getData: async () => {
      if (!permissions.includes(PERMISSION_READ_DATA)) {
        throw new Error(`Permission denied: "${PERMISSION_READ_DATA}" required for api.getData()`);
      }
      return dataContext.serverData;
    },
  };
}
