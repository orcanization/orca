import { PERMISSION_READ_DATA, type KnownPermission } from '@orca/plugin-sdk';

/**
 * Permissions the host understands. Anything else in a manifest is rejected at load time.
 * Extend: add strings here and enforce them in host-api.ts.
 */
export const HOST_SUPPORTED_PERMISSIONS: readonly KnownPermission[] = [PERMISSION_READ_DATA];

export function validateManifestPermissions(declared: string[]): { ok: true } | { ok: false; reason: string } {
  const unsupported = declared.filter((p) => !HOST_SUPPORTED_PERMISSIONS.includes(p as KnownPermission));
  if (unsupported.length > 0) {
    return {
      ok: false,
      reason: `Unknown permission(s): ${unsupported.join(', ')}. Supported: ${HOST_SUPPORTED_PERMISSIONS.join(', ')}`,
    };
  }
  return { ok: true };
}
