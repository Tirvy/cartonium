import { apiURL } from "./common";
import { XMLParser } from "fast-xml-parser";

const parser = new XMLParser({
  ignoreAttributes: false,
});
const timeout = (ms: number) => new Promise(res => setTimeout(res, ms))

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const username = String(query.username || '').trim();
    if (!username) {
      return { result: { error: 'user must be a string' } };
    }
    return fetchCollectionFromBGG(username, 0);

    async function fetchCollectionFromBGG(username: string, attempt: number): Promise<unknown> {
      if (attempt >= 5) {
        throw new Error('BGG collection is still being generated; try again later');
      }
      const res: string = await $fetch(`${apiURL}/collection`, { query: { username, stats: 1 } });
      const ret = parser.parse(res);
      if (ret.message) {
        await timeout(2000);
        return fetchCollectionFromBGG(username, attempt + 1);
      }
      // console.log(res, '---------was the message\n\n');

      // todo: check wrong answer
      return ret?.items?.item || [];
    }

  } catch (error: unknown) {
    console.error('[bgg/get-user-collection]', error);
    if (error instanceof Error) {
      return { result: [], error: error.message };
    }
  }
});