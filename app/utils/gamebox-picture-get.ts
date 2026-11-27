export async function gameboxPictureGet(gamebox: GameBox) {
  const localUrl = `/images/gamebox-pics/${gamebox.id}`;
  try {
    const resp = await fetch(localUrl, { method: 'HEAD' });
    if (resp.ok) {
      return localUrl;
    }
  } catch {
    // fall through to the remote picture
  }
  return gamebox.photoUrl;
}
