import { GLOBAL_ADMIN_ROLES } from '#shared/types/auth'

interface PermissionRow {
  relation_type: string
}

export const useGetGlobalPermissions = async () => {
  const allPermissions = await $fetch<PermissionRow[]>('/api/db/my-global-permissions');

  if (!Array.isArray(allPermissions)) {
    return false;
  }

  return allPermissions.some(item =>
    (GLOBAL_ADMIN_ROLES as readonly string[]).includes(item.relation_type),
  );
};
