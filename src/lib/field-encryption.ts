/**
 * Field-Level Encryption Utility
 *
 * Provides AES-256-GCM encryption for sensitive fields stored in the database.
 * Used to encrypt wearable device access_tokens and any other secrets at rest.
 *
 * Security model:
 * - Encryption key derived from ENCRYPTION_KEY env var via HKDF-SHA256
 * - AES-256-GCM provides authenticated encryption (integrity + confidentiality)
 * - Random IV per encryption operation prevents deterministic ciphertext
 * - Token format: `enc:v1:<hex-iv>:<hex-ciphertext>:<hex-authTag>`
 *
 * @module lib/field-encryption
 */

import crypto from 'node:crypto'

const ALGORITHM = 'aes-256-gcm'
const KEY_LENGTH = 32 // 256 bits
const IV_LENGTH = 12 // 96 bits (recommended for GCM)
const AUTH_TAG_LENGTH = 16 // 128 bits
const VERSION_PREFIX = 'enc:v1:'

/**
 * Derive a 32-byte encryption key from the ENCRYPTION_KEY env var.
 * Uses HKDF-SHA256 with a fixed info string for domain separation.
 * Caches the derived key for the lifetime of the process.
 */
let _derivedKey: Buffer | null = null

function getEncryptionKey(): Buffer {
  if (_derivedKey) return _derivedKey

  const rawKey = process.env.ENCRYPTION_KEY
  if (!rawKey) {
    // In development, derive a deterministic key from the Supabase service role key.
    // In production, ENCRYPTION_KEY MUST be set as a 32+ char random string.
    const fallback = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
    if (!fallback && process.env.NODE_ENV === 'production') {
      throw new Error('ENCRYPTION_KEY environment variable is required in production')
    }
    // Derive key using HKDF for proper key separation
    _derivedKey = Buffer.from(crypto.hkdfSync(
      'sha256',
      fallback || 'dev-only-key-do-not-use-in-production',
      'progress-companion-field-encryption',
      Buffer.alloc(0),
      KEY_LENGTH,
    ))
    return _derivedKey!
  }

  _derivedKey = Buffer.from(crypto.hkdfSync(
    'sha256',
    rawKey,
    'progress-companion-field-encryption',
    Buffer.alloc(0),
    KEY_LENGTH,
  ))
  return _derivedKey!
}

/**
 * Encrypt a plaintext string for storage in the database.
 *
 * @param plaintext - The secret value to encrypt (e.g., OAuth access token)
 * @returns Encrypted token string in format: `enc:v1:<hex-iv>:<hex-ciphertext>:<hex-authTag>`
 * @throws If encryption fails
 */
export function encryptField(plaintext: string): string {
  if (!plaintext) return ''

  const key = getEncryptionKey()
  const iv = crypto.randomBytes(IV_LENGTH)

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  })

  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ])

  const authTag = cipher.getAuthTag()

  return `${VERSION_PREFIX}${iv.toString('hex')}:${encrypted.toString('hex')}:${authTag.toString('hex')}`
}

/**
 * Decrypt an encrypted token string from the database.
 *
 * @param encryptedToken - Token in format: `enc:v1:<hex-iv>:<hex-ciphertext>:<hex-authTag>`
 * @returns Decrypted plaintext string
 * @throws If decryption fails (tampered data, wrong key, etc.)
 */
export function decryptField(encryptedToken: string): string {
  if (!encryptedToken) return ''

  // Pass through unencrypted tokens (backward compatibility)
  if (!encryptedToken.startsWith(VERSION_PREFIX)) {
    return encryptedToken
  }

  const key = getEncryptionKey()
  const parts = encryptedToken.slice(VERSION_PREFIX.length).split(':')

  if (parts.length !== 3) {
    throw new Error('Invalid encrypted token format')
  }

  const [ivHex, ciphertextHex, authTagHex] = parts

  const iv = Buffer.from(ivHex, 'hex')
  const ciphertext = Buffer.from(ciphertextHex, 'hex')
  const authTag = Buffer.from(authTagHex, 'hex')

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  })

  decipher.setAuthTag(authTag)

  try {
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ])
    return decrypted.toString('utf8')
  } catch {
    throw new Error('Decryption failed — data may be tampered or key mismatch')
  }
}

/**
 * Check if a value is encrypted (starts with our prefix).
 * Useful for determining whether to decrypt before use.
 */
export function isEncrypted(value: string | null | undefined): boolean {
  return !!value && value.startsWith(VERSION_PREFIX)
}
