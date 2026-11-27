import { apiURL } from '../bgg/common';
import { XMLParser } from 'fast-xml-parser';
import { getDb } from '#server/utils/db';

const parser = new XMLParser({
  ignoreAttributes: false,
});

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const gameBoxIds: number[] = (body.gameBoxIds || [])
    .map(Number)
    .filter((id: number) => Number.isFinite(id) && id > 0);

  if (!gameBoxIds.length) {
    return [];
  }

  const db = await getDb();
  const data = await db
    .selectFrom('gameboxes_with_club_id')
    .selectAll()
    .where('id', 'in', gameBoxIds)
    .execute();

  if (!data.length) {
    return [];
  }

  const res = await $fetch(`${apiURL}/thing`, {
    query: { id: data.map((item) => item.id_bgg).join(',') },
  });
  const parsed = parser.parse(res as string);

  function getThumbnails() {
    const target = parsed.items?.item;
    if (Array.isArray(target)) {
      return target.map((item: any) => item?.thumbnail);
    }
    return [target?.thumbnail];
  }

  const thumbnailsURLs = getThumbnails();

  if (thumbnailsURLs.length !== data.length) {
    return new Error(
      `Not all thumbnails were downloaded ${thumbnailsURLs.length} / ${data.length}`,
    );
  }

  const storage = useStorage('gamebox-pics');
  const responses = [];

  for (let i = 0; i < thumbnailsURLs.length; i++) {
    if (!thumbnailsURLs[i]) {
      continue;
    }
    const picture = await fetch(thumbnailsURLs[i]).then((response) => response.arrayBuffer());
    await storage.setItemRaw(String(data[i].id), Buffer.from(picture));
    responses.push({ id: data[i].id, ok: true });
  }

  return responses;
});
