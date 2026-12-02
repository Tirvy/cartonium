import { z } from 'zod';
import type { GameBoxWithClub } from '#shared/types/frontend';
import { gameBoxFromDb, gameBoxToDb } from '#server/transformers';
import { requireGlobalAdmin } from '#server/utils/authz';
import { readBodyAs } from '#server/utils/validation';
import { gameboxInputSchema } from './gamebox-add.post';

const editSchema = z.object({
  gamebox: gameboxInputSchema.extend({
    id: z.coerce.number().int().positive(),
  }),
});

export default defineEventHandler(async (event) => {
  const body = await readBodyAs(event, editSchema);
  const { db } = await requireGlobalAdmin(event);

  const values = { ...gameBoxToDb(body.gamebox as unknown as GameBoxWithClub) } as Record<
    string,
    unknown
  >;
  delete values.id;

  const updated = await db
    .updateTable('gameboxes')
    .set(values as never)
    .where('id', '=', body.gamebox.id)
    .returningAll()
    .execute();

  return updated.map(gameBoxFromDb);
});
