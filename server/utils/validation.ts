import type { H3Event } from 'h3'
import { z } from 'zod'

export const uuidSchema = z.string().uuid()
export const positiveIdSchema = z.coerce.number().int().positive()

function validationError(error: z.ZodError) {
  return createError({
    statusCode: 400,
    statusMessage: 'Invalid request',
    data: error.flatten(),
  })
}

export async function readBodyAs<T extends z.ZodTypeAny>(
  event: H3Event,
  schema: T,
): Promise<z.infer<T>> {
  const result = schema.safeParse(await readBody(event))
  if (!result.success) {
    throw validationError(result.error)
  }
  return result.data
}

export function getQueryAs<T extends z.ZodTypeAny>(event: H3Event, schema: T): z.infer<T> {
  const result = schema.safeParse(getQuery(event))
  if (!result.success) {
    throw validationError(result.error)
  }
  return result.data
}

export function parseWith<T extends z.ZodTypeAny>(schema: T, value: unknown): z.infer<T> {
  const result = schema.safeParse(value)
  if (!result.success) {
    throw validationError(result.error)
  }
  return result.data
}
