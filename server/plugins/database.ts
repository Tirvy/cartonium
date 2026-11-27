import { getDb } from '../utils/db';

export default defineNitroPlugin(async () => {
  await getDb();
  console.log('[db] ready');
});
