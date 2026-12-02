import type { AuthUser } from '#shared/types/auth'
import type { Club } from '#shared/types/frontend'

interface ClubPermission {
  relation_type: string,
  club_id: string,
}

export const useClubPermissions = () => {
  const permissions = useState<ClubPermission[]>('clubPermissions', () => [])
  const loadedKey = useState<string>('clubPermissionsKey', () => '')
  const currentClub = useState<Club | null>('club')
  const { user } = useUserSession()
  const currentUser = computed(() => user.value as unknown as AuthUser | null)

  function authKey(): string | null {
    const userId = currentUser.value?.id
    const clubId = currentClub.value?.id
    return userId && clubId ? `${userId}:${clubId}` : null
  }

  async function update() {
    const key = authKey()
    const clubId = currentClub.value?.id

    if (!key || !clubId) {
      permissions.value = []
      loadedKey.value = ''
      return
    }

    permissions.value = await $fetch<ClubPermission[]>('/api/db/my-clubs-permissions', {
      query: { clubid: clubId },
    })
    loadedKey.value = key
  }

  /** Loads rights once per user+club pair; safe to call from middleware. */
  async function ensure(force = false) {
    const key = authKey()
    if (!key) {
      return
    }
    if (!force && loadedKey.value === key) {
      return
    }
    await update()
  }

  const clubPermissions = computed(() => {
    const club = currentClub.value
    if (!club) {
      return undefined
    }
    return permissions.value.find(item => item.club_id === club.id)
  })

  return {
    clubPermissions,
    permissions,
    update,
    ensure,
  }
}
