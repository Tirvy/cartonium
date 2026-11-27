function detectImageMime(buffer: Buffer): string {
  if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return 'image/png';
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (buffer.length >= 6 && buffer.subarray(0, 4).toString('ascii') === 'GIF8') {
    return 'image/gif';
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return 'image/jpeg';
}

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') || '';
  if (!/^\d+$/.test(id)) {
    throw createError({ statusCode: 404, statusMessage: 'Not found' });
  }

  const picture = await useStorage('gamebox-pics').getItemRaw(id);
  if (!picture) {
    throw createError({ statusCode: 404, statusMessage: 'Not found' });
  }

  const buffer = Buffer.isBuffer(picture) ? picture : Buffer.from(picture as Uint8Array);
  setHeader(event, 'Content-Type', detectImageMime(buffer));
  setHeader(event, 'Cache-Control', 'public, max-age=86400');
  return buffer;
});
