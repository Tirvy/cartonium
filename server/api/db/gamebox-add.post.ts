import { z } from 'zod';
import type { GameBoxWithClub } from '#shared/types/frontend';
import { gameBoxFromDb, gameBoxToDb } from '#server/transformers';
import { requireClubAdmin, requireGlobalAdmin } from '#server/utils/authz';
import { parseWith, uuidSchema } from '#server/utils/validation';

export const gameboxInputSchema = z
  .object({
    id: z.coerce.number().int().min(0).optional(),
    title: z.string().trim().min(1).max(500),
    titles: z.array(z.string().max(500)).max(100).default([]),
    aliasTesera: z.string().max(500).nullable().optional(),
    idBgg: z.coerce.number().int().positive().nullable().optional(),
    idTesera: z.coerce.number().int().positive().nullable().optional(),
    linkBgg: z.string().max(2000).nullable().optional(),
    linkTesera: z.string().max(2000).nullable().optional(),
    photoUrl: z.string().max(2000).nullable().optional(),
    playersGood: z.array(z.coerce.number().int().min(1).max(100)).nullable().optional(),
    playersMin: z.coerce.number().int().min(1).max(100).nullable().optional(),
    playersMax: z.coerce.number().int().min(1).max(100).nullable().optional(),
    playtimeAvg: z.coerce.number().int().min(0).max(100000).nullable().optional(),
    playtimeMax: z.coerce.number().int().min(0).max(100000).nullable().optional(),
    playtimeMin: z.coerce.number().int().min(0).max(100000).nullable().optional(),
    ratingBgg: z.coerce.number().min(0).max(10).nullable().optional(),
    ratingTesera: z.coerce.number().min(0).max(10).nullable().optional(),
    year: z.coerce.number().int().min(0).max(3000).nullable().optional(),
  })
  .passthrough();

export const gameboxAddSchema = z.union([
  z.array(gameboxInputSchema).max(200),
  z.object({
    club_id: uuidSchema.optional(),
    gameboxes: z.array(gameboxInputSchema).max(200),
  }),
]);

export default defineEventHandler(async (event) => {
  const parsed = parseWith(gameboxAddSchema, await readBody(event));
  const gameboxes = Array.isArray(parsed) ? parsed : parsed.gameboxes;
  const clubId = Array.isArray(parsed) ? undefined : parsed.club_id;

  if (!gameboxes.length) {
    return [];
  }

  if (clubId) {
    await requireClubAdmin(event, clubId);
  } else {
    await requireGlobalAdmin(event);
  }

  const rows = gameboxes.map((gamebox) => {
    const row = { ...gameBoxToDb(gamebox as unknown as GameBoxWithClub) } as Record<string, unknown>;
    if (row.id == null || row.id === 0) {
      delete row.id;
    }
    return row;
  });

  const db = await getDb();
  const inserted = await db
    .insertInto('gameboxes')
    .values(rows as never)
    .onConflict((oc) => oc.column('alias_tesera').doNothing())
    .returningAll()
    .execute();

  return inserted.map(gameBoxFromDb);
});
