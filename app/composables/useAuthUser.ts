import type { AuthUser } from '#shared/types/auth'

/**
 * `nuxt-auth-utils` derives its `User` type from a re-exported interface that
 * module augmentation cannot merge into. This composable gives the app the
 * concrete session shape in one place.
 */
export const useAuthUser = () => {
  const { user } = useUserSession()
  return computed(() => user.value as unknown as AuthUser | null)
}
