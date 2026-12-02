export interface AuthUserMetadata {
  telegram_id?: number;
  telegram_username?: string;
  full_name?: string;
  first_name?: string;
  name?: string;
  avatar_url?: string;
  picture?: string;
  is_imaginery?: boolean;
  [key: string]: unknown;
}

export interface AuthUser {
  id: string;
  email: string;
  user_metadata: AuthUserMetadata;
}

/** Roles that grant admin access to a single club. */
export const CLUB_ADMIN_ROLES = ['gamemaster'] as const;

/**
 * Roles that grant access to globally shared data (the gamebox catalog).
 * Keep this explicit: adding a new club role must not silently grant global
 * admin rights.
 */
export const GLOBAL_ADMIN_ROLES = ['gamemaster'] as const;
