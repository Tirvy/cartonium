import type { AuthUser } from '#shared/types/auth'
import type { GatheringGuest } from '#shared/types/frontend'

export const useCurrentUserAsGuest = (): GatheringGuest => {
  const { user } = useUserSession()
  if (!user.value) {
    throw new Error('useCurrentUserAsGuest requires an authenticated user')
  }

  const currentUser = user.value as unknown as AuthUser
  const metadata = currentUser.user_metadata || {}
  const telegramUsername = metadata.telegram_username

  return {
    title: metadata.first_name || metadata.full_name || metadata.name || 'Guest',
    imageUrl: metadata.picture || metadata.avatar_url || '',
    messageUrl: '',
    totalGuests: 0,
    id: currentUser.id,
    telegramLink: telegramUsername ? `tg://resolve?domain=${telegramUsername}` : '',
    telegramUsername,
  }
}
