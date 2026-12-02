import DOMPurify from 'isomorphic-dompurify'

/** Sanitize club-authored HTML before it is stored or rendered. */
export function sanitizeClubHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ['class', 'style', 'target', 'rel'],
  })
}
