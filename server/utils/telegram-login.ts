import crypto from 'node:crypto'
import { env } from './env'

const ISSUER = 'https://oauth.telegram.org'
const JWKS_URL = 'https://oauth.telegram.org/.well-known/jwks.json'

/** Public keys are cached; refetched when an unknown `kid` arrives or after this TTL. */
const JWKS_TTL_MS = 60 * 60 * 1000
/** Reject tokens issued too long ago to limit replay of a leaked id_token. */
const MAX_TOKEN_AGE_SECONDS = 15 * 60
const CLOCK_SKEW_SECONDS = 60

export interface TelegramUserData {
  id: number
  first_name?: string
  last_name?: string
  username?: string
  photo_url?: string
  name?: string
}

interface Jwk {
  kty?: string
  kid?: string
  alg?: string
  use?: string
  // RSA
  n?: string
  e?: string
  // EC / OKP
  crv?: string
  x?: string
  y?: string
}

interface IdTokenHeader {
  alg?: string
  kid?: string
}

interface IdTokenClaims {
  iss?: string
  aud?: string | string[]
  sub?: string
  exp?: number
  iat?: number
  id?: number | string
  name?: string
  given_name?: string
  family_name?: string
  preferred_username?: string
  picture?: string
}

/**
 * Node's `crypto.verify` algorithm per JWT `alg`. RS* uses the RSA digest name,
 * ES* uses the raw digest, EdDSA passes `null`.
 */
const SIGNATURE_ALGORITHMS: Record<string, string | null> = {
  RS256: 'RSA-SHA256',
  RS384: 'RSA-SHA384',
  RS512: 'RSA-SHA512',
  ES256: 'sha256',
  ES384: 'sha384',
  ES512: 'sha512',
  EdDSA: null,
}

let jwksCache: { keys: Jwk[]; fetchedAt: number } | null = null

async function fetchJwks(force = false): Promise<Jwk[]> {
  if (!force && jwksCache && Date.now() - jwksCache.fetchedAt < JWKS_TTL_MS) {
    return jwksCache.keys
  }

  const response = await $fetch<{ keys?: Jwk[] }>(JWKS_URL)
  const keys = Array.isArray(response?.keys) ? response.keys : []
  jwksCache = { keys, fetchedAt: Date.now() }
  return keys
}

function decodeSegment<T>(segment: string): T | null {
  try {
    const json = Buffer.from(segment, 'base64url').toString('utf8')
    return JSON.parse(json) as T
  } catch {
    return null
  }
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value ? value : undefined
}

async function findPublicKey(header: IdTokenHeader): Promise<crypto.KeyObject | null> {
  if (!header.kid) {
    return null
  }

  let keys = await fetchJwks()
  let jwk = keys.find((key) => key.kid === header.kid)

  // Key rotation: refresh once if the token references an unknown key id.
  if (!jwk) {
    keys = await fetchJwks(true)
    jwk = keys.find((key) => key.kid === header.kid)
  }

  if (!jwk) {
    return null
  }

  try {
    return crypto.createPublicKey({ key: jwk as crypto.JsonWebKey, format: 'jwk' })
  } catch {
    return null
  }
}

/**
 * Verifies a Telegram OIDC `id_token` (RS256 by default) against Telegram's
 * JWKS and returns the user claims mapped to the app's login shape.
 *
 * Returns `null` for anything that fails signature or claim validation.
 */
export async function verifyTelegramIdToken(
  idToken: string,
): Promise<TelegramUserData | null> {
  const clientId = env.NUXT_PUBLIC_BOT_CLIENT_ID
  if (!clientId) {
    return null
  }

  const parts = idToken.split('.')
  const [headerSegment, payloadSegment, signatureSegment] = parts
  if (parts.length !== 3 || !headerSegment || !payloadSegment || !signatureSegment) {
    return null
  }

  const header = decodeSegment<IdTokenHeader>(headerSegment)
  const claims = decodeSegment<IdTokenClaims>(payloadSegment)
  if (!header?.alg || !claims) {
    return null
  }

  if (!(header.alg in SIGNATURE_ALGORITHMS)) {
    return null
  }

  const key = await findPublicKey(header)
  if (!key) {
    return null
  }

  const signatureValid = crypto.verify(
    SIGNATURE_ALGORITHMS[header.alg],
    Buffer.from(`${headerSegment}.${payloadSegment}`),
    key,
    Buffer.from(signatureSegment, 'base64url'),
  )
  if (!signatureValid) {
    return null
  }

  const now = Math.floor(Date.now() / 1000)

  if (claims.iss !== ISSUER || !claims.sub) {
    return null
  }

  const audience = Array.isArray(claims.aud) ? claims.aud : [claims.aud]
  if (!audience.some((value) => String(value) === clientId)) {
    return null
  }

  if (typeof claims.exp !== 'number' || claims.exp + CLOCK_SKEW_SECONDS < now) {
    return null
  }

  if (typeof claims.iat !== 'number') {
    return null
  }

  if (claims.iat - CLOCK_SKEW_SECONDS > now || now - claims.iat > MAX_TOKEN_AGE_SECONDS) {
    return null
  }

  const id = Number(claims.id)
  if (!Number.isInteger(id) || id <= 0) {
    return null
  }

  return {
    id,
    first_name: text(claims.given_name),
    last_name: text(claims.family_name),
    username: text(claims.preferred_username),
    photo_url: text(claims.picture),
    name: text(claims.name),
  }
}
