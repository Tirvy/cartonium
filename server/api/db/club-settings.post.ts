import { z } from 'zod';
import { requireClubAdmin } from '#server/utils/authz';
import { clubSettingsFromDb } from '#server/transformers';
import { readBodyAs, uuidSchema } from '#server/utils/validation';

const settingsSchema = z.object({
  club_id: uuidSchema,
  reservation_links: z.array(z.string().max(2000)).max(50).default([]),
  reservation_phones: z.array(z.string().max(50)).max(50).default([]),
  gathering_warning: z.string().max(5000).default(''),
  guest_can_gather_own: z.boolean().default(false),
  guest_can_reserve: z.boolean().default(false),
  themes: z.record(z.string(), z.unknown()).default({}),
  avatar_url: z.string().max(2000).default(''),
  collection_search_rating: z.boolean().default(true),
  collection_search_players: z.boolean().default(true),
  collection_search_duration: z.boolean().default(true),
});

export default defineEventHandler(async (event) => {
  const body = await readBodyAs(event, settingsSchema);
  const { db } = await requireClubAdmin(event, body.club_id);

  const row = await db
    .insertInto('clubs_settings')
    .values(body)
    .onConflict((oc) => oc.column('club_id').doUpdateSet(body))
    .returningAll()
    .executeTakeFirstOrThrow();

  return clubSettingsFromDb(row);
});
