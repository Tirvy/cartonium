import { getDb } from '#server/utils/db';
import { gatheringWithGuestsFromDb } from '#server/transformers';
import type { GatheringWithGuests } from '#shared/types/frontend';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const clubId = query.clubid as string;

  let startDate: Date;
  if (query['date-from']) {
    startDate = new Date(query['date-from'] as string);
    if (Number.isNaN(startDate.getTime())) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid date-from value' });
    }
  } else {
    startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
  }

  const db = await getDb();
  const data = await db
    .selectFrom('gatherings_with_guests')
    .selectAll()
    .where('start_date', '>=', startDate)
    .where('club_id', '=', clubId)
    .orderBy('start_date', 'asc')
    .execute();

  return clampGatherings(data.map(gatheringWithGuestsFromDb));
});

function clampGatherings(gatheringsArray: GatheringWithGuests[]) {
  const hashed = gatheringsArray.reduce((acc: Record<string, GatheringWithGuests>, gathering) => {
    const foundItem = acc[gathering.id];
    if (foundItem) {
      foundItem.guests = [...foundItem.guests, ...gathering.guests];
      foundItem.slotsFilled = foundItem.guests.reduce((sum, item) => sum + item.totalGuests, 0);
    } else {
      acc[gathering.id] = { ...gathering };
    }
    return acc;
  }, {});

  return Object.values(hashed);
}
