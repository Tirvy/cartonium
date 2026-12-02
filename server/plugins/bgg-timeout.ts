import type { H3Event } from 'h3';

type promiseResolve = (value: unknown) => void;

const bggResolveQueue: { resolve: promiseResolve; event: H3Event }[] = [];
const BGG_GAP_MS = 2500;
const BGG_COOLDOWN_MS = 5 * 60 * 1000;

function shouldHandleBggEvent(event: H3Event) {
  return getRequestURL(event).pathname.startsWith('/api/bgg/');
}

function flushQueue() {
  bggResolveQueue.forEach((item) => {
    item.event.respondWith(new Response(null, { status: 429 }));
    item.resolve(null);
  });
  bggResolveQueue.length = 0;
}

let cooldownTimer: NodeJS.Timeout | undefined;

function startCooldown() {
  cooldownTimer = setTimeout(() => {
    cooldownTimer = undefined;
  }, BGG_COOLDOWN_MS);
  cooldownTimer.unref?.();
}

/**
 * BGG rate-limits aggressively. Serialise its endpoints with a small queue and
 * pause everything for a few minutes when BGG answers 429.
 */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('request', async (event) => {
    if (!shouldHandleBggEvent(event)) {
      return;
    }

    if (getHeader(event, 'flush-queue')) {
      flushQueue();
    }

    if (cooldownTimer) {
      event.respondWith(new Response(null, { status: 429 }));
      return;
    }

    if (bggResolveQueue.length > 0) {
      await new Promise((resolve) => bggResolveQueue.push({ resolve, event }));
    } else {
      // The first request proceeds immediately; its slot is released in
      // `afterResponse` after a short gap.
      void new Promise((resolve) => bggResolveQueue.push({ resolve, event }));
    }
  });

  nitroApp.hooks.hook('afterResponse', (event) => {
    if (!shouldHandleBggEvent(event)) {
      return;
    }

    if (getResponseStatus(event) === 429) {
      startCooldown();
    }

    if (bggResolveQueue.length === 0) {
      return;
    }

    setTimeout(() => {
      bggResolveQueue.shift();
      bggResolveQueue[0]?.resolve(null);
    }, BGG_GAP_MS);
  });
});
