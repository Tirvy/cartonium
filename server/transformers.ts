import type { Selectable } from 'kysely'
import type {
  Club,
  ClubCollection,
  ClubInfo,
  ClubSettings,
  GameBox,
  GameBoxWithClub,
  Gathering,
  GatheringWithGuests,
  Schedule,
  Table,
} from '#shared/types/frontend'
import type {
  ClubsInfoTable,
  ClubsSettingsTable,
  ClubsTable,
  ClubsCollectionsTable,
  GameboxesTable,
  GameboxesWithClubIdView,
  GatheringsTable,
  GatheringsWithGuestsView,
  TablesTable,
  UserSchedulesHistoryTable,
  UserSchedulesTable,
  Tables,
} from '#shared/types/database'

type ClubRow = Selectable<ClubsTable>
type ClubSettingsRow = Partial<Selectable<ClubsSettingsTable>>

function gameboxFallback(ownName: string | null): GameBox {
  return {
    id: 0,
    title: ownName || 'Unknown game',
    titles: ownName ? [ownName] : [],
    aliasTesera: undefined,
    idBgg: undefined,
    idTesera: undefined,
    linkBgg: undefined,
    linkTesera: undefined,
    photoUrl: undefined,
    playersGood: undefined,
    playersMax: undefined,
    playersMin: undefined,
    playtimeAvg: undefined,
    playtimeMax: undefined,
    playtimeMin: undefined,
    ratingBgg: undefined,
    ratingTesera: undefined,
    year: undefined,
  }
}

// clubs ---------------------------------------------------------------------
export function clubFromDb(data: ClubRow, clubSettingsData: ClubSettingsRow): Club {
  return {
    id: data.id,
    title: data.title,
    urlName: data.url_name,
    themes: (clubSettingsData.themes as Record<string, unknown>) || {},
    avatarUrl: clubSettingsData.avatar_url || '',
    guestCanGatherOwn: clubSettingsData.guest_can_gather_own ?? false,
    guestCanReserve: clubSettingsData.guest_can_reserve ?? false,
    collectionSearchRating: clubSettingsData.collection_search_rating ?? true,
    collectionSearchDuration: clubSettingsData.collection_search_duration ?? true,
    collectionSearchPlayers: clubSettingsData.collection_search_players ?? true,
    reservationLinks: clubSettingsData.reservation_links || [],
    reservationPhones: clubSettingsData.reservation_phones || [],
    gatheringWarning: clubSettingsData.gathering_warning || '',
  }
}

export function clubSettingsFromDb(data: Selectable<ClubsSettingsTable>): ClubSettings {
  return {
    clubId: data.club_id,
    themes: (data.themes as Record<string, unknown>) || {},
    avatarUrl: data.avatar_url || '',
    guestCanGatherOwn: data.guest_can_gather_own,
    guestCanReserve: data.guest_can_reserve,
    collectionSearchRating: data.collection_search_rating ?? true,
    collectionSearchDuration: data.collection_search_duration ?? true,
    collectionSearchPlayers: data.collection_search_players ?? true,
    reservationLinks: data.reservation_links || [],
    reservationPhones: data.reservation_phones || [],
    gatheringWarning: data.gathering_warning || '',
  }
}

// clubCollections -----------------------------------------------------------
export function clubCollectionFromDb(
  data: Selectable<ClubsCollectionsTable> & { id: number },
): ClubCollection {
  return {
    clubId: data.club_id,
    gameBoxId: data.game_box_id,
    id: data.id,
  }
}

// clubInfo ------------------------------------------------------------------
export function clubInfoFromDb(data: Selectable<ClubsInfoTable>): ClubInfo {
  return {
    clubId: data.club_id,
    textHtml: data.text_html,
    textDelta: (data.text_delta as Record<string, unknown>) || {},
  }
}

// gameBox -------------------------------------------------------------------
export function gameBoxFromDb(
  data: Selectable<GameboxesWithClubIdView> | Selectable<GameboxesTable>,
): GameBoxWithClub {
  return {
    aliasTesera: data.alias_tesera || undefined,
    id: data.id,
    idBgg: data.id_bgg || undefined,
    idTesera: data.id_tesera || undefined,
    linkBgg: data.link_bgg || undefined,
    linkTesera: data.link_tesera || undefined,
    photoUrl: data.photo_url || undefined,
    playersGood: data.players_good || undefined,
    playersMax: data.players_max || undefined,
    playersMin: data.players_min || undefined,
    playtimeAvg: data.playtime_avg || undefined,
    playtimeMax: data.playtime_max || undefined,
    playtimeMin: data.playtime_min || undefined,
    ratingBgg: data.rating_bgg || undefined,
    ratingTesera: data.rating_tesera || undefined,
    title: data.title,
    titles: data.titles,
    year: data.year || undefined,
    clubId: 'club_id' in data ? data.club_id : null,
  }
}

export function gameBoxToDb(gameBox: GameBoxWithClub): Tables<'gameboxes'> {
  return {
    alias_tesera: gameBox.aliasTesera || null,
    id_bgg: gameBox.idBgg || null,
    id_tesera: gameBox.idTesera || null,
    link_bgg: gameBox.linkBgg || null,
    link_tesera: gameBox.linkTesera || null,
    photo_url: gameBox.photoUrl || null,
    players_good: gameBox.playersGood || null,
    players_max: gameBox.playersMax || null,
    players_min: gameBox.playersMin || null,
    playtime_avg: gameBox.playtimeAvg || null,
    playtime_max: gameBox.playtimeMax || null,
    playtime_min: gameBox.playtimeMin || null,
    rating_bgg: gameBox.ratingBgg || null,
    rating_tesera: gameBox.ratingTesera || null,
    title: gameBox.title,
    titles: gameBox.titles,
    year: gameBox.year || null,
    id: gameBox.id,
  }
}

// gathering -----------------------------------------------------------------
export function gatheringFromDb(data: Selectable<GatheringsTable>): Gathering {
  return {
    id: data.id,
    ownerId: data.owner_id,
    startDate: data.start_date as unknown as string,
    commentOwner: data.comment_owner,
    guestsMax: data.guests_max,
    commentClub: data.comment_club,
    clubId: data.club_id,
    tableId: data.table_id,
    ownName: data.own_name as string,
    gameboxId: data.gamebox_id as number,
  }
}

export function gatheringWithGuestsFromDb(
  data: Selectable<GatheringsWithGuestsView>,
): GatheringWithGuests {
  const userDataSource = data.raw_user_meta_data || data
  const userData = data.guests_number
    ? {
        title: getName(userDataSource),
        imageUrl: data.avatar_url || '',
        messageUrl: '',
        totalGuests: data.guests_number,
        id: data.user_id || '',
        telegramLink: data.telegram_username
          ? `tg://resolve?domain=${data.telegram_username}`
          : '',
        telegramUsername: data.telegram_username || undefined,
      }
    : undefined

  function getName(userData: any): string {
    return (
      userData.first_name ||
      userData.name ||
      userData.full_name ||
      userData.email?.split('@')[0] ||
      'Unknown'
    )
  }

  return {
    clubId: data.club_id,
    commentClub: data.comment_club,
    commentOwner: data.comment_owner,
    gameboxId: data.gamebox_id as number,
    gamebox: data.gamebox ? gameBoxFromDb(data.gamebox) : gameboxFallback(data.own_name),
    ownTitle: data.own_name as string,
    tableId: data.table_id,
    guestsMax: data.guests_max,
    id: data.id,
    ownerId: data.owner_id,
    ownerUser: data.owneruser || { id: data.owner_id, metadata: {} },
    startDate: data.start_date as unknown as string,
    guests: userData ? [userData] : [],
    slotsFilled: data.guests_number || 0,
    ownName: data.own_name as string,
  }
}

// tables --------------------------------------------------------------------
export function tablesFromDb(data: Selectable<TablesTable>): Table {
  return {
    id: data.id,
    clubId: data.club_id,
    title: data.title,
    description: data.description,
    peopleMax: data.people_max,
  }
}

// schedules -----------------------------------------------------------------
export function scheduleFromDb(
  data: Selectable<UserSchedulesTable> & {
    history?: Selectable<UserSchedulesHistoryTable>[]
  },
): Schedule {
  return {
    id: data.id,
    title: data.title,
    visibility: data.visibility as Schedule['visibility'],
    history:
      data.history?.map((item) => ({
        id: item.id,
        created: item.created_at,
        segmentSize: item.segment_size,
        segments: item.segments,
      })) || [],
  }
}
