/**
 * Shared Avatar URL Resolution
 *
 * Resolves raw Supabase Storage paths to full public URLs.
 * Works on both client and server side.
 *
 * Buckets tried (in order):
 * 1. progress-photos — standard for user avatars in this app
 * 2. avatars — legacy bucket
 *
 * @module lib/supabase/avatar
 */

import { SUPABASE_URL } from './config'

/**
 * Storage buckets that may contain avatar files.
 */
const AVATAR_BUCKETS = ['progress-photos', 'avatars'] as const

/**
 * Resolves a raw avatar URL to a full public URL.
 *
 * - If already a full http(s) URL → return as-is
 * - If a data: URL → return as-is
 * - If relative path → prepend Supabase Storage public URL
 *
 * Returns the URL using the `progress-photos` bucket as primary.
 * The caller can use `resolveAllAvatarUrls()` to get all possible URLs for fallback.
 */
export function resolveAvatarUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://') || rawUrl.startsWith('data:')) {
    return rawUrl
  }
  return `${SUPABASE_URL}/storage/v1/object/public/${AVATAR_BUCKETS[0]}/${rawUrl}`
}

/**
 * Returns all possible public URLs for a raw avatar path (one per bucket).
 * Useful for client-side fallback: try the first, onError → try the second.
 */
export function resolveAllAvatarUrls(rawUrl: string | null | undefined): string[] {
  if (!rawUrl) return []
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://') || rawUrl.startsWith('data:')) {
    return [rawUrl]
  }
  return AVATAR_BUCKETS.map(
    (bucket) => `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${rawUrl}`
  )
}
