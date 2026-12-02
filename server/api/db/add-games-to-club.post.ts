import { z } from 'zod';
import { requireClubAdmin } from '#server/utils/authz';
import { getQueryAs, readBodyAs, uuidSchema } from '#server/utils/validation';

const querySchema = z.object({
  clubid: uuidSchema,
});

const bodySchema = z.object({
  gameBoxIds: z.array(z.coerce.number().int().positive()).max(500),
});

export default defineEventHandler(async (event) => {
  const { clubid } = getQueryAs(event, querySchema);
  const body = await readBodyAs(event, bodySchema);
  const { db } = await requireClubAdmin(event, clubid);

  const gameBoxIds = [...new Set(body.gameBoxIds)];
  if (!gameBoxIds.length) {
    return { ok: true, added: 0 };
  }

  const data = await db
    .insertInto('clubs_collections')
    .values(gameBoxIds.map((gameBoxId) => ({ game_box_id: gameBoxId, club_id: clubid })))
    .onConflict((oc) => oc.columns(['game_box_id', 'club_id']).doNothing())
    .returning('game_box_id')
    .execute();

  return { ok: true, added: data.length };
});
