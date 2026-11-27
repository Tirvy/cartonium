// Local PostgreSQL types (Kysely table definitions).
// Replaces the old generated Supabase types and MergeDeep overrides.

import type { Generated, Insertable, Selectable, Updateable } from 'kysely';

export type Json = unknown;

export interface UsersTable {
  id: Generated<string>;
  email: string | null;
  password_hash: string | null;
  raw_user_meta_data: Generated<Record<string, any>>;
  created_at: Generated<Date>;
  updated_at: Generated<Date>;
}

export interface GameboxesTable {
  id: Generated<number>;
  title: string;
  photo_url: string | null;
  id_tesera: number | null;
  id_bgg: number | null;
  rating_tesera: number | null;
  rating_bgg: number | null;
  link_tesera: string | null;
  link_bgg: string | null;
  year: number | null;
  players_min: number | null;
  players_max: number | null;
  players_good: number[] | null;
  playtime_min: number | null;
  playtime_max: number | null;
  playtime_avg: number | null;
  alias_tesera: string | null;
  titles: string[];
}

export interface ClubsTable {
  id: Generated<string>;
  created_at: Generated<Date>;
  title: string;
  url_name: string;
}

export interface ClubsCollectionsTable {
  created_at: Generated<Date>;
  game_box_id: number;
  club_id: string;
}

export interface ClubsInfoTable {
  club_id: Generated<string>;
  created_at: Generated<Date>;
  text_html: string;
  text_delta: Generated<Json>;
}

export interface ClubsSettingsTable {
  created_at: Generated<Date>;
  club_id: string;
  themes: Json | null;
  avatar_url: string | null;
  guest_can_reserve: Generated<boolean>;
  guest_can_gather_own: Generated<boolean>;
  collection_search_rating: boolean | null;
  collection_search_players: boolean | null;
  collection_search_duration: boolean | null;
  reservation_links: Generated<string[]>;
  reservation_phones: Generated<string[]>;
  gathering_warning: Generated<string>;
}

export interface GatheringsTable {
  id: Generated<number>;
  created_at: Generated<Date>;
  owner_id: string;
  start_date: Date | null;
  comment_owner: Generated<string>;
  guests_max: number;
  comment_club: Generated<string>;
  club_id: string;
  table_id: number | null;
  own_name: string | null;
  gamebox_id: number | null;
}

export interface GatheringsGuestsTable {
  gathering_id: number;
  user_id: string;
  guests_number: number;
}

export interface ProfilesTable {
  id: string;
  updated_at: Generated<Date | null>;
  full_name: string | null;
  avatar_url: string | null;
  telegram_username: string | null;
  bot_name: Generated<string>;
  chat_id: number;
}

export interface ProfilesClubRightsTable {
  id: Generated<number>;
  created_at: Generated<Date>;
  relation_type: string;
  profile_id: string | null;
  club_id: string | null;
}

export interface TablesTable {
  id: Generated<number>;
  created_at: Generated<Date>;
  club_id: string;
  title: Generated<string>;
  description: Generated<string>;
  people_max: Generated<number>;
}

export interface TelegramChatsTable {
  created_at: Generated<Date>;
  user_id: string;
  bot_name: string;
  chat_id: number;
}

export interface TelegramChatsLogsTable {
  admin_name: string;
  bot_token: string;
  chat_id: number;
}

export interface TelegramBotClubBindingsTable {
  chat_id: number;
  bot_name: string;
  club_id: string;
  updated_at: Generated<Date>;
}

export interface UserSchedulesTable {
  id: Generated<number>;
  created_at: Generated<Date>;
  owner_id: string;
  visibility: string;
  archive: Generated<boolean>;
  title: string;
}

export interface UserSchedulesHistoryTable {
  id: Generated<number>;
  created_at: Generated<Date>;
  schedule_id: number;
  start_date: Date | string;
  segment_size: Generated<number>;
  segments: boolean[];
}

// Views ---------------------------------------------------------------------

export interface UsersRawDataView {
  id: string;
  raw_user_meta_data: Record<string, any>;
}

export interface GameboxesWithClubIdView {
  id: number;
  title: string;
  photo_url: string | null;
  id_tesera: number | null;
  id_bgg: number | null;
  rating_tesera: number | null;
  rating_bgg: number | null;
  link_tesera: string | null;
  link_bgg: string | null;
  year: number | null;
  players_min: number | null;
  players_max: number | null;
  players_good: number[] | null;
  playtime_min: number | null;
  playtime_max: number | null;
  playtime_avg: number | null;
  alias_tesera: string | null;
  titles: string[];
  club_id: string[];
}

export interface GatheringsWithGuestsView {
  id: number;
  created_at: Date;
  owner_id: string;
  start_date: Date | null;
  comment_owner: string;
  guests_max: number;
  comment_club: string;
  club_id: string;
  table_id: number | null;
  own_name: string | null;
  gamebox_id: number | null;
  user_id: string | null;
  guests_number: number | null;
  raw_user_meta_data: Record<string, any> | null;
  telegram_username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  gamebox: GameboxesTable | null;
  owneruser: { id: string; metadata: Record<string, any> } | null;
}

export interface Database {
  users: UsersTable;
  gameboxes: GameboxesTable;
  clubs: ClubsTable;
  clubs_collections: ClubsCollectionsTable;
  clubs_info: ClubsInfoTable;
  clubs_settings: ClubsSettingsTable;
  gatherings: GatheringsTable;
  gatherings_guests: GatheringsGuestsTable;
  profiles: ProfilesTable;
  profiles_club_rights: ProfilesClubRightsTable;
  tables: TablesTable;
  telegram_chats: TelegramChatsTable;
  telegram_chats_logs: TelegramChatsLogsTable;
  telegram_bot_club_bindings: TelegramBotClubBindingsTable;
  user_schedules: UserSchedulesTable;
  user_schedules_history: UserSchedulesHistoryTable;

  users_raw_data: UsersRawDataView;
  gameboxes_with_club_id: GameboxesWithClubIdView;
  gatherings_with_guests: GatheringsWithGuestsView;
}

export type Tables<K extends keyof Database> = Selectable<Database[K]>;
export type TablesInsert<K extends keyof Database> = Insertable<Database[K]>;
export type TablesUpdate<K extends keyof Database> = Updateable<Database[K]>;
