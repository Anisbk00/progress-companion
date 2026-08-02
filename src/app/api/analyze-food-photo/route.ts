/**
 * Food Photo Analysis API
 *
 * Uses Google Gemini (gemini-2.0-flash) for vision analysis via its
 * OpenAI-compatible endpoint. Free tier available from Google AI Studio.
 *
 * Security: Rate limited, MIME-validated, input-sanitized, error-sanitized.
 *
 * @module api/analyze-food-photo
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import { checkRateLimit, createRateLimitKey, getClientIp, RATE_LIMITS, getRateLimitHeaders } from '@/lib/rate-limit'
import { validateContentType, sanitizeErrorForClient, secureJsonResponse } from '@/lib/api-security'
import { validateAiOutput } from '@/lib/ai-security'
import { logger } from '@/lib/logger'

export const maxDuration = 10

// ─── Security Constants ────────────────────────────────────────

/** Allowed MIME types for food photo analysis */
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
])

/** Maximum base64 payload size (~5MB decoded ≈ 6.7MB base64) */
const MAX_BASE64_LENGTH = 7_000_000

/** Maximum image dimensions to prevent memory bomb */
const MAX_IMAGE_PIXELS = 4096 * 4096 // 16MP

// ─── AI Prompt ─────────────────────────────────────────────────

const FOOD_ANALYSIS_PROMPT = `You are a nutrition expert analyzing images. Your FIRST task is to determine if the image contains food or a beverage meant for human consumption.

CRITICAL: Respond ONLY with a valid JSON object (no markdown, no code blocks).

If the image does NOT contain food or a beverage (e.g. it shows a person, animal, building, furniture, clothing, electronics, landscape, text document, vehicle, or any non-food object), respond with:
{"isFood": false}

If the image DOES contain food or a beverage, respond with:
{
  "isFood": true,
  "name": "Brief food name (2-4 words max)",
  "description": "Brief description of the food visible (1 sentence)",
  "calories": number (total calories estimated),
  "protein": number (grams of protein),
  "carbs": number (grams of carbohydrates),
  "fat": number (grams of fat),
  "fiber": number (grams of fiber),
  "sugar": number (grams of sugar),
  "sodium": number (milligrams of sodium),
  "servingSize": number (estimated serving size in grams),
  "servingUnit": "g" or "ml" or "piece",
  "confidence": number (0.0 to 1.0 - how confident in the analysis),
  "detectedItems": ["list", "of", "individual", "food", "items", "visible"]
}

Important rules:
- If there is ANY doubt whether the image contains food, set isFood to false
- Food means something edible or drinkable that a person would consume as a meal, snack, or beverage
- Plates, utensils, packaging, and cooking tools are NOT food
- Raw ingredients, spices, and unprepared items ARE food
- Be realistic with macro estimates based on typical portion sizes
- If multiple foods are visible, estimate combined macros
- Always return valid JSON with all fields present`

// ─── Internal: Gemini Vision Call ─────────────────────────────
// Gemini provides top-tier vision via its OpenAI-compatible endpoint.
// Free tier: Gemini 2.5 Flash, generous daily limits.
// Endpoint: https://ai.google.dev/gemini-api/docs/openai (OpenAI-compatible)

async function callGeminiVision(imageBase64: string, mimeType: string): Promise<Record<string, unknown>> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('NO_API_KEY')
  }

  const dataUrl = `data:${mimeType};base64,${imageBase64}`

  const response = await fetch('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gemini-2.0-flash',
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: FOOD_ANALYSIS_PROMPT },
          { type: 'image_url', image_url: { url: dataUrl } },
        ],
      }],
      temperature: 0.35,
      max_tokens: 2048,
    }),
    signal: AbortSignal.timeout(25000),
  })

  if (!response.ok) {
    if (response.status === 429) throw new Error('RATE_LIMIT')
    if (response.status === 401) throw new Error('API_KEY_INVALID')

    // Capture the actual Groq error for server-side diagnostics
    let groqErrorDetail = response.statusText || `HTTP ${response.status}`
    try {
      const errorBody = await response.text()
      groqErrorDetail = errorBody.slice(0, 500) || groqErrorDetail
    } catch { /* response.text() failed — use statusText */ }

    // Log full detail server-side (visible in Vercel function logs)
    logger.error('Gemini vision API error', {
      status: response.status,
      detail: groqErrorDetail,
      model: 'gemini-2.0-flash',
    })

    // Throw with status code embedded so the catch block can surface it to the client
    // (HTTP status code is safe to expose — it's just a number, not sensitive data)
    throw new Error(`AI_SERVICE_ERROR:${response.status}`)
  }

  const result = await response.json()
  const textContent = result.choices?.[0]?.message?.content

  if (!textContent) throw new Error('AI_EMPTY_RESPONSE')

  // Parse JSON from response — with safety bounds
  let cleanContent = textContent.trim()
  if (cleanContent.length > 10_000) {
    throw new Error('AI_RESPONSE_TOO_LARGE')
  }
  if (cleanContent.startsWith('```json')) cleanContent = cleanContent.slice(7)
  else if (cleanContent.startsWith('```')) cleanContent = cleanContent.slice(3)
  if (cleanContent.endsWith('```')) cleanContent = cleanContent.slice(0, -3)
  cleanContent = cleanContent.trim()
  if (!cleanContent.startsWith('{')) {
    const jsonMatch = cleanContent.match(/\{[\s\S]*\}/)
    if (jsonMatch) cleanContent = jsonMatch[0]
    else throw new Error('AI_INVALID_JSON')
  }
  cleanContent = cleanContent.replace(/[\r\n]+/g, ' ').trim()

  // Validate AI output for XSS/safety before parsing
  const { sanitized, safe } = validateAiOutput(cleanContent)
  if (!safe) {
    logger.warn('AI output failed safety validation', { warnings: sanitized })
  }

  // Safe JSON parse with prototype pollution protection
  try {
    return JSON.parse(sanitized) as Record<string, unknown>
  } catch {
    throw new Error('AI_INVALID_JSON')
  }
}

// ─── Internal: Image Parsing with MIME Validation ──────────────

function parseImage(body: { image: string }): { base64Data: string; mimeType: string } {
  const image = body.image

  if (!image || typeof image !== 'string') {
    throw new Error('INVALID_IMAGE')
  }

  // Enforce max payload size
  if (image.length > MAX_BASE64_LENGTH) {
    throw new Error('IMAGE_TOO_LARGE')
  }

  if (image.startsWith('data:')) {
    const matches = image.match(/^data:([^;]+);base64,([A-Za-z0-9+/=]+)$/)
    if (!matches) {
      throw new Error('INVALID_IMAGE_FORMAT')
    }

    const mimeType = matches[1]
    const base64Data = matches[2]

    // Validate MIME type against allowlist
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      throw new Error('UNSUPPORTED_IMAGE_TYPE')
    }

    // Validate base64 is not suspiciously small (empty/invalid image)
    if (base64Data.length < 100) {
      throw new Error('INVALID_IMAGE')
    }

    return { base64Data, mimeType }
  }

  throw new Error('INVALID_IMAGE_FORMAT')
}

// ─── Internal: Build Response ──────────────────────────────────

function buildResponse(food: Record<string, unknown>) {
  if (food.isFood === false) {
    return {
      success: true,
      isFood: false,
    }
  }

  return {
    success: true,
    isFood: true,
    food: {
      name: String(food.name || 'Unknown Food').slice(0, 100),
      description: String(food.description || '').slice(0, 200),
      calories: Math.max(0, Number(food.calories) || 0),
      protein: Math.max(0, Number(food.protein) || 0),
      carbs: Math.max(0, Number(food.carbs) || 0),
      fat: Math.max(0, Number(food.fat) || 0),
      fiber: food.fiber ? Math.max(0, Number(food.fiber)) : undefined,
      sugar: food.sugar ? Math.max(0, Number(food.sugar)) : undefined,
      sodium: food.sodium ? Math.max(0, Number(food.sodium)) : undefined,
      servingSize: Math.max(1, Number(food.servingSize) || 100),
      servingUnit: ['g', 'ml', 'piece'].includes(String(food.servingUnit)) ? String(food.servingUnit) : 'g',
      confidence: (() => {
        const rawConf = Number(food.confidence) || 0.7
        const foodName = String(food.name || '').trim().toLowerCase()
        const isUnidentified = /unknown|unidentified|could not identify|not recognizable|cannot determine/i.test(foodName)
        return Math.min(1, Math.max(0, isUnidentified ? 0.2 : rawConf))
      })(),
      detectedItems: Array.isArray(food.detectedItems) ? food.detectedItems.slice(0, 10).map(String) : [],
    },
    provider: 'ai',
    model: 'AI Vision',
  }
}

// ─── Error Code → HTTP Status Map ──────────────────────────────

const ERROR_STATUS_MAP: Record<string, { status: number; message: string }> = {
  UNAUTHORIZED:            { status: 401, message: 'Unauthorized' },
  RATE_LIMIT:              { status: 429, message: 'AI service rate limited — please try again in a moment' },
  API_KEY_INVALID:         { status: 503, message: 'AI service not configured' },
  NO_API_KEY:              { status: 503, message: 'AI service not configured' },
  AI_SERVICE_ERROR:        { status: 502, message: 'AI service temporarily unavailable' },
  AI_EMPTY_RESPONSE:       { status: 502, message: 'AI service returned an empty response' },
  AI_INVALID_JSON:         { status: 502, message: 'AI service returned an invalid response' },
  AI_RESPONSE_TOO_LARGE:   { status: 502, message: 'AI service response was too large' },
  INVALID_IMAGE:           { status: 400, message: 'Invalid image data' },
  INVALID_IMAGE_FORMAT:    { status: 400, message: 'Invalid image format — only base64 data URLs are supported' },
  UNSUPPORTED_IMAGE_TYPE:  { status: 400, message: `Unsupported image type — allowed: ${[...ALLOWED_MIME_TYPES].join(', ')}` },
  IMAGE_TOO_LARGE:         { status: 413, message: 'Image too large — maximum 5MB' },
}

// ─── POST Handler ──────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    // 1. Rate limit check (AI-standard: 30 req/min)
    const ip = getClientIp(request)
    const rlKey = createRateLimitKey(request, 'ai-food-photo')
    const rlResult = checkRateLimit(rlKey, RATE_LIMITS.AI_STANDARD)
    if (!rlResult.success) {
      return NextResponse.json(
        { error: RATE_LIMITS.AI_STANDARD.message, code: 'RATE_LIMITED', retryAfter: rlResult.retryAfter },
        { status: 429, headers: getRateLimitHeaders(rlResult, RATE_LIMITS.AI_STANDARD) }
      )
    }

    // 2. Content-Type validation
    const ctCheck = validateContentType(request, 'application/json')
    if (!ctCheck.valid && ctCheck.error) {
      return ctCheck.error
    }

    // 3. Authentication
    const { user } = await getSupabaseUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 4. Parse body
    let body: any
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    // 5. Schema validation
    const { AnalyzeFoodPhotoSchema } = await import('@/lib/validation')
    const parseResult = AnalyzeFoodPhotoSchema.safeParse(body)
    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parseResult.error.flatten() },
        { status: 400 }
      )
    }

    // 6. Parse and validate image (MIME, size, format)
    const { base64Data, mimeType } = parseImage(body)

    // 7. Call AI vision model (Gemini)
    const aiResult = await callGeminiVision(base64Data, mimeType)

    // 8. Build and return structured response
    const response = buildResponse(aiResult)
    return secureJsonResponse(response)

  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)

    // Handle AI_SERVICE_ERROR:NNN — surface the AI provider status code to the client
    // (status code is safe to expose; full error detail is logged server-side only)
    if (msg.startsWith('AI_SERVICE_ERROR:')) {
      const aiStatus = msg.split(':')[1] || 'unknown'
      return secureJsonResponse(
        { error: `AI service error (Gemini returned HTTP ${aiStatus})`, code: 'AI_SERVICE_ERROR' },
        { status: 502 }
      )
    }

    // Look up known error codes
    const known = ERROR_STATUS_MAP[msg]
    if (known) {
      return secureJsonResponse({ error: known.message }, { status: known.status })
    }

    // Unknown errors — sanitize for client, log internally
    logger.error('Food photo analysis error', error)
    const safeMessage = sanitizeErrorForClient(error, 'Failed to analyze food photo')
    return secureJsonResponse({ error: safeMessage }, { status: 500 })
  }
}
