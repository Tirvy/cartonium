import { apiURL } from "./common";



export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const username = String(query.username || '').trim();
    if (!username) {
      return { result: { error: 'user must be a string' } };
    }

    const res: any = await $fetch(`${apiURL}/user/${username}`);
    return res?.collection?.map((item: any) => item.game);
  } catch (error: unknown) {
    if (error instanceof Error) {
      return { result: [], error: error.message };
    }
    console.error('[tesera/get-user-collection]', error);
  }
});