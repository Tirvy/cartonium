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
