import { XMLParser } from 'fast-xml-parser';
import { z } from 'zod';
import { apiURL } from '../bgg/common';
import { requireGlobalAdmin } from '#server/utils/authz';
import { readBodyAs } from '#server/utils/validation';

const parser = new XMLParser({
  ignoreAttributes: false,
});

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_HOSTS = ['geekdo-images.com', 'boardgamegeek.com'];

const bodySchema = z.object({
  gameBoxIds: z.array(z.coerce.number().int().positive()).max(50),
});

function arrize<T>(value: T | T[] | undefined | null): T[] {
  if (value == null) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

function isAllowedImageUrl(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      ALLOWED_IMAGE_HOSTS.some(
        (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
      )
    );
  } catch {
    return false;
  }
}

export default defineEventHandler(async (event) => {
  const body = await readBodyAs(event, bodySchema);
  await requireGlobalAdmin(event);

  const gameBoxIds = [...new Set(body.gameBoxIds)];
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

  const targets = data.filter(
    (item): item is typeof item & { id_bgg: number } =>
      typeof item.id_bgg === 'number' && Number.isFinite(item.id_bgg) && item.id_bgg > 0,
  );

  if (!targets.length) {
    throw createError({ statusCode: 400, statusMessage: 'Selected games have no BGG ids' });
  }

  const res = await $fetch(`${apiURL}/thing`, {
    query: { id: targets.map((item) => item.id_bgg).join(',') },
  });
  const parsed = parser.parse(res as string);
  const thumbnailsById = new Map<number, unknown>(
    arrize(parsed.items?.item).map((item: any) => [Number(item?.['@_id']), item?.thumbnail]),
  );

  const storage = useStorage('gamebox-pics');
  const responses: { id: number; ok: boolean; error?: string }[] = [];

  for (const item of targets) {
    const thumbnail = thumbnailsById.get(item.id_bgg);

    if (!isAllowedImageUrl(thumbnail)) {
      responses.push({ id: item.id, ok: false, error: 'Invalid thumbnail URL' });
      continue;
    }

    try {
      const response = await fetch(thumbnail, {
        signal: AbortSignal.timeout(15_000),
        headers: { accept: 'image/*' },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.startsWith('image/')) {
        throw new Error('Response is not an image');
      }

      const contentLength = Number(response.headers.get('content-length') || 0);
      if (contentLength > MAX_IMAGE_BYTES) {
        throw new Error('Image is too large');
      }

      const picture = await response.arrayBuffer();
      if (picture.byteLength > MAX_IMAGE_BYTES) {
        throw new Error('Image is too large');
      }

      await storage.setItemRaw(String(item.id), Buffer.from(picture));
      responses.push({ id: item.id, ok: true });
    } catch (error) {
      responses.push({
        id: item.id,
        ok: false,
        error: error instanceof Error ? error.message : 'Download failed',
      });
    }
  }

  return responses;
});
