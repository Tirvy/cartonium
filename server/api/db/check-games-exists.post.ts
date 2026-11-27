import { sql } from 'kysely';
import { getDb } from '#server/utils/db';
import { gameBoxFromDb } from '#server/transformers';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  let titles = body.titles as string[];

  if (!titles?.length) {
    throw createError({ statusCode: 400, statusMessage: 'title required' });
  }

  titles = titles.map((title) => title.trim()).filter(Boolean);
  if (!titles.length) {
    return [];
  }

  const db = await getDb();
  let retData: Tables<'gameboxes'>[] = [];

  const splitLimit = 80;
  let titlesLeft = [...titles];

  while (titlesLeft.length > 0) {
    const toSlice = titlesLeft.length > splitLimit ? splitLimit : titlesLeft.length;
    const titlesNow = titlesLeft.slice(0, toSlice);

    const titlesArray = sql.join(
      titlesNow.map((title) => sql`${title}`),
      sql`, `,
    );

    const data = await db
      .selectFrom('gameboxes')
      .selectAll()
      .where(sql<boolean>`titles && ARRAY[${titlesArray}]::text[]`)
      .execute();

    retData = retData.concat(data);
    titlesLeft = titlesLeft.slice(toSlice);
  }

  return retData.map(gameBoxFromDb);
});
