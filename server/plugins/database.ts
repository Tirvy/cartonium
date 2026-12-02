import { closeDb, getDb } from '../utils/db';

export default defineNitroPlugin(async (nitroApp) => {
  await getDb();
  console.log('[db] ready');

  nitroApp.hooks.hook('close', async () => {
    await closeDb();
  });
});
