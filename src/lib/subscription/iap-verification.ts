/**
 * IAP Receipt Verification
 *
 * Server-side verification of Apple and Google in-app purchase receipts.
 * Validates receipts against Apple/Google servers before trusting client-side data.
 *
 * Graceful degradation: If env vars (APPLE_SHARED_SECRET, GOOGLE_SERVICE_ACCOUNT_JSON)
 * are not configured, verification is skipped with a warning so development flow
 * is not broken.
 *
 * @module lib/subscription/iap-verification
 */

// ═══════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════

export interface AppleVerificationResult {
  valid: boolean
  transactionId?: string
  expiresDate?: string
  productId?: string
  error?: string
}

export interface GoogleVerificationResult {
  valid: boolean
  orderId?: string
  expiresDate?: string
  error?: string
}

export interface IAPVerificationResult {
  verified: boolean
  transactionId?: string
  expiresDate?: string
  productId?: string
  error?: string
}

interface AppleReceiptResponse {
  status: number
  receipt?: {
    in_app?: Array<{
      transaction_id: string
      product_id: string
      expires_date_ms?: string
    }>
  }
  latest_receipt_info?: Array<{
    transaction_id: string
    product_id: string
    expires_date_ms?: string
  }>
  environment?: string
}

interface GoogleServiceAccount {
  client_email: string
  private_key: string
  project_id?: string
}

interface GoogleTokenResponse {
  access_token: string
  expires_in: number
  token_type: string
}

interface GooglePurchaseResponse {
  orderId?: string
  expiryTime?: string
  purchaseState?: number
  consumptionState?: number
  acknowledgmentState?: number
}

// ═══════════════════════════════════════════════════════════════
// Apple Receipt Verification
// ═══════════════════════════════════════════════════════════════

const APPLE_PRODUCTION_URL = 'https://buy.itunes.apple.com/verifyReceipt'
const APPLE_SANDBOX_URL = 'https://sandbox.itunes.apple.com/verifyReceipt'

/** Apple verifyReceipt status codes we explicitly handle */
const APPLE_STATUS_OK = 0
const APPLE_STATUS_SANDBOX_RECEIPT = 21007

/** Human-readable Apple error status descriptions */
const APPLE_STATUS_ERRORS: Record<number, string> = {
  21000: 'App Store could not read the JSON object',
  21002: 'Receipt data was malformed or missing',
  21003: 'Receipt could not be authenticated',
  21004: 'Shared secret does not match',
  21005: 'Receipt server is not currently available',
  21006: 'Receipt is valid but subscription has expired',
  21008: 'Receipt is from the production environment but was sent to sandbox',
  21009: 'Internal data access error',
  21010: 'User account could not be found or has been deleted',
}

/**
 * Verify an Apple receipt with Apple's verifyReceipt endpoint.
 *
 * Sends the receipt to the production endpoint first. If Apple returns
 * status 21007 (sandbox receipt sent to production), retries with the
 * sandbox endpoint.
 */
export async function verifyAppleReceipt(
  receiptData: string
): Promise<AppleVerificationResult> {
  const sharedSecret = process.env.APPLE_SHARED_SECRET

  if (!sharedSecret) {
    return {
      valid: false,
      error: 'APPLE_SHARED_SECRET not configured',
    }
  }

  const requestBody = JSON.stringify({
    'receipt-data': receiptData,
    password: sharedSecret,
    'exclude-old-transactions': true,
  })

  try {
    // Try production first
    const prodResult = await callAppleEndpoint(APPLE_PRODUCTION_URL, requestBody)

    // If status 21007, retry with sandbox
    if (prodResult.status === APPLE_STATUS_SANDBOX_RECEIPT) {
      const sandboxResult = await callAppleEndpoint(APPLE_SANDBOX_URL, requestBody)
      return parseAppleResponse(sandboxResult)
    }

    return parseAppleResponse(prodResult)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown network error'
    return {
      valid: false,
      error: `Apple verification request failed: ${message}`,
    }
  }
}

/**
 * Call an Apple verifyReceipt endpoint and return the parsed JSON response.
 */
async function callAppleEndpoint(
  url: string,
  body: string
): Promise<AppleReceiptResponse> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    signal: AbortSignal.timeout(15_000), // 15s timeout
  })

  if (!response.ok) {
    throw new Error(`Apple endpoint returned HTTP ${response.status}`)
  }

  const json: unknown = await response.json()

  if (!json || typeof json !== 'object' || !('status' in json)) {
    throw new Error('Invalid Apple response format')
  }

  return json as AppleReceiptResponse
}

/**
 * Parse an Apple receipt verification response into our result type.
 */
function parseAppleResponse(
  response: AppleReceiptResponse
): AppleVerificationResult {
  const status = response.status

  if (status === APPLE_STATUS_OK) {
    // Prefer latest_receipt_info (subscriptions), fall back to in_app
    const transactions =
      response.latest_receipt_info ?? response.receipt?.in_app ?? []

    if (transactions.length === 0) {
      return {
        valid: true, // Receipt is valid, just no transactions found
      }
    }

    // Get the most recent transaction (last in array)
    const latest = transactions[transactions.length - 1]

    const expiresDate = latest.expires_date_ms
      ? new Date(Number(latest.expires_date_ms)).toISOString()
      : undefined

    return {
      valid: true,
      transactionId: latest.transaction_id,
      productId: latest.product_id,
      expiresDate,
    }
  }

  // Known error status
  const errorMessage =
    APPLE_STATUS_ERRORS[status] ??
    `Apple verification failed with status ${status}`

  return {
    valid: false,
    error: errorMessage,
  }
}

// ═══════════════════════════════════════════════════════════════
// Google Purchase Verification
// ═══════════════════════════════════════════════════════════════

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
const GOOGLE_IAP_SCOPE = 'https://www.googleapis.com/auth/androidpublisher'
const GOOGLE_PURCHASE_API_BASE =
  'https://androidpublisher.googleapis.com/androidpublisher/v3/applications'

// Cached Google access token
let cachedGoogleToken: { token: string; expiresAt: number } | null = null

/**
 * Verify a Google Play purchase using the Play Developer API.
 *
 * Requires GOOGLE_SERVICE_ACCOUNT_JSON env var with service account credentials
 * that have access to the androidpublisher API.
 */
export async function verifyGooglePurchase(
  packageName: string,
  productId: string,
  purchaseToken: string
): Promise<GoogleVerificationResult> {
  const saJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON

  if (!saJson) {
    return {
      valid: false,
      error: 'GOOGLE_SERVICE_ACCOUNT_JSON not configured',
    }
  }

  let serviceAccount: GoogleServiceAccount
  try {
    serviceAccount = JSON.parse(saJson) as GoogleServiceAccount
  } catch {
    return {
      valid: false,
      error: 'GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON',
    }
  }

  if (!serviceAccount.client_email || !serviceAccount.private_key) {
    return {
      valid: false,
      error: 'Google service account missing client_email or private_key',
    }
  }

  try {
    // Get access token
    const accessToken = await getGoogleAccessToken(serviceAccount)

    // Call Play Developer API: purchases.subscriptionsv2.get
    const url = `${GOOGLE_PURCHASE_API_BASE}/${packageName}/purchases/subscriptionsv2/tokens/${purchaseToken}`

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(15_000),
    })

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '')
      return {
        valid: false,
        error: `Google Play API returned HTTP ${response.status}: ${errorBody.substring(0, 200)}`,
      }
    }

    const data: unknown = await response.json()

    if (!data || typeof data !== 'object') {
      return {
        valid: false,
        error: 'Invalid Google Play API response format',
      }
    }

    return parseGoogleResponse(data as Record<string, unknown>)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown network error'
    return {
      valid: false,
      error: `Google verification request failed: ${message}`,
    }
  }
}

/**
 * Parse a Google Play Developer API subscription purchase response.
 *
 * The subscriptionsv2.get response contains a `subscription` object with
 * line items that have expiry times.
 */
function parseGoogleResponse(
  data: Record<string, unknown>
): GoogleVerificationResult {
  // subscriptionsv2 response structure
  const subscription = data.subscription as Record<string, unknown> | undefined

  // Check if the subscription is active
  const subscriptionState = data.subscriptionState as string | undefined
  if (subscriptionState && subscriptionState !== 'SUBSCRIPTION_STATE_ACTIVE') {
    // Also consider PAUSED or IN_GRACE_PERIOD as valid but note it
    if (
      subscriptionState !== 'SUBSCRIPTION_STATE_PAUSED' &&
      subscriptionState !== 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD'
    ) {
      return {
        valid: false,
        error: `Subscription state is ${subscriptionState}`,
      }
    }
  }

  // Extract order ID from the most recent transaction
  const lineItems = (subscription?.lineItems ??
    data.lineItems ??
    []) as Array<Record<string, unknown>>

  // Get the latest line item
  const latestItem = lineItems.length > 0 ? lineItems[lineItems.length - 1] : null

  // Extract expiry time from line item
  const expiryTime = (latestItem?.expiryTime ??
    subscription?.expiryTime ??
    data.expiryTime) as string | undefined

  const expiresDate = expiryTime
    ? new Date(expiryTime).toISOString()
    : undefined

  // Extract order ID
  const orderId = (data.orderId ??
    subscription?.orderId) as string | undefined

  return {
    valid: true,
    orderId,
    expiresDate,
  }
}

/**
 * Get a Google OAuth2 access token using service account credentials.
 * Caches the token until it expires.
 */
async function getGoogleAccessToken(
  serviceAccount: GoogleServiceAccount
): Promise<string> {
  // Return cached token if still valid (with 60s buffer)
  if (cachedGoogleToken && cachedGoogleToken.expiresAt > Date.now() + 60_000) {
    return cachedGoogleToken.token
  }

  const now = Math.floor(Date.now() / 1000)
  const expiry = now + 3600 // 1 hour

  // Build JWT claim set
  const jwtPayload = {
    iss: serviceAccount.client_email,
    scope: GOOGLE_IAP_SCOPE,
    aud: GOOGLE_TOKEN_URL,
    iat: now,
    exp: expiry,
  }

  // Sign JWT with RSA-SHA256
  const jwt = await signJWT(jwtPayload, serviceAccount.private_key)

  // Exchange JWT for access token
  const tokenResponse = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(jwt)}`,
    signal: AbortSignal.timeout(15_000),
  })

  if (!tokenResponse.ok) {
    const errorBody = await tokenResponse.text().catch(() => '')
    throw new Error(
      `Google OAuth2 token request failed (HTTP ${tokenResponse.status}): ${errorBody.substring(0, 200)}`
    )
  }

  const tokenData = (await tokenResponse.json()) as GoogleTokenResponse

  if (!tokenData.access_token) {
    throw new Error('Google OAuth2 response missing access_token')
  }

  // Cache the token
  cachedGoogleToken = {
    token: tokenData.access_token,
    expiresAt: Date.now() + (tokenData.expires_in ?? 3600) * 1000,
  }

  return cachedGoogleToken.token
}

/**
 * Sign a JWT payload with an RSA private key using Node.js crypto.
 * Returns the full JWT string (header.payload.signature).
 */
async function signJWT(
  payload: Record<string, unknown>,
  privateKeyPem: string
): Promise<string> {
  const { createSign } = await import('node:crypto')

  const header = { alg: 'RS256', typ: 'JWT' }

  const base64url = (str: string) =>
    Buffer.from(str)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')

  const encodedHeader = base64url(JSON.stringify(header))
  const encodedPayload = base64url(JSON.stringify(payload))
  const signingInput = `${encodedHeader}.${encodedPayload}`

  const signer = createSign('RSA-SHA256')
  signer.update(signingInput)
  signer.end()

  const signature = signer.sign(privateKeyPem)
  const encodedSignature = signature
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

  return `${encodedHeader}.${encodedPayload}.${encodedSignature}`
}

// ═══════════════════════════════════════════════════════════════
// Unified Verification Dispatcher
// ═══════════════════════════════════════════════════════════════

/**
 * Verify an IAP receipt using the appropriate provider's verification API.
 *
 * - For Apple: calls verifyAppleReceipt with the raw receipt data
 * - For Google: parses receipt as `packageName:productId:purchaseToken` format
 *   and calls verifyGooglePurchase
 *
 * Returns a unified result regardless of provider.
 */
export async function verifyIAPReceipt(
  provider: 'apple' | 'google',
  receipt: string,
  transactionId?: string
): Promise<IAPVerificationResult> {
  if (provider === 'apple') {
    const result = await verifyAppleReceipt(receipt)

    return {
      verified: result.valid,
      transactionId: result.transactionId ?? transactionId,
      expiresDate: result.expiresDate,
      productId: result.productId,
      error: result.error,
    }
  }

  // Google: parse receipt as "packageName:productId:purchaseToken"
  const parts = receipt.split(':')
  if (parts.length < 3) {
    return {
      verified: false,
      error:
        'Google receipt must be in "packageName:productId:purchaseToken" format',
    }
  }

  // The purchase token may contain colons, so join everything after the second colon
  const packageName = parts[0]
  const productId = parts[1]
  const purchaseToken = parts.slice(2).join(':')

  const result = await verifyGooglePurchase(packageName, productId, purchaseToken)

  return {
    verified: result.valid,
    transactionId: result.orderId ?? transactionId,
    expiresDate: result.expiresDate,
    error: result.error,
  }
}
