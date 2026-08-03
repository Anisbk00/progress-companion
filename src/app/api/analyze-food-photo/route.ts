/**
 * Food Photo Analysis API
 *
 * Uses Groq (qwen/qwen3.6-27b) for vision analysis.
 * Qwen 3.6 27B is a multimodal model supporting image + text input.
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
// NOTE: qwen3.6-27b is a reasoning model — it emits <think>...</think>
// blocks before the answer. The parser strips these. The prompt guides
// the model to reason through portion estimation, cooking methods, and
// per-item macro calculation BEFORE producing the final JSON.

const FOOD_ANALYSIS_PROMPT = `You are an expert nutritionist and dietitian analyzing food images with precision. Your analysis must be as accurate and reliable as possible.

STEP 1 — CLASSIFY: Is this food or a beverage meant for human consumption?
- Food = edible/drinkable items consumed as a meal, snack, or beverage
- NOT food: people, animals, buildings, furniture, electronics, landscapes, documents, vehicles
- Plates, utensils, packaging = NOT food (but the food ON them IS)
- Raw ingredients, spices, unprepared items = ARE food
- If ANY doubt, respond: {"isFood": false}

STEP 2 — ANALYZE (reason in your thinking block):
For each food item visible, reason through these steps carefully:

  a) IDENTIFY: What is it specifically? (e.g., "grilled chicken breast", "white rice", "steamed broccoli")

  b) PORTION SIZE — Estimate grams using MULTIPLE visual references:
     - Standard dinner plate ≈ 26cm diameter (fill ratio matters: ¼ plate protein, ¼ starch, ½ vegetables)
     - Standard bowl ≈ 250ml capacity (rice/pasta fills ~150-200g cooked when ¾ full)
     - Palm-sized meat portion (no fingers) ≈ 100g, full hand ≈ 150g, both hands ≈ 250g
     - Cupped hand of rice/pasta ≈ 150g cooked, two cupped hands ≈ 300g
     - Fist-sized vegetable portion ≈ 100g, two fists ≈ 200g
     - Deck of cards ≈ 85g meat (USDA reference)
     - Tennis ball ≈ 150g fruit/vegetable
     - Standard glass ≈ 250ml, large glass ≈ 350ml
     - Restaurant portions are typically 1.5-2x home portions

  c) COOKING METHOD — Identify preparation (affects calorie density significantly):
     - Deep-fried: +50-70% calories from oil absorption (~15-20g oil absorbed)
     - Pan-fried/sautéed: +15-25% calories (~8-12g oil used, 60-80% absorbed)
     - Grilled/roasted: minimal added fat (~1-2g if oiled lightly)
     - Steamed/boiled: no added fat
     - Raw: no added fat
     - Oil-based sauce/dressing: ~10g oil per tablespoon (~90 cal)

  d) LOOKUP MACRO DENSITY — Use these USDA reference values (per 100g):
     MEATS (cooked, no bone):
       Chicken breast (grilled): 165 cal, 31g protein, 0g carbs, 3.6g fat
       Chicken thigh (grilled): 209 cal, 26g protein, 0g carbs, 11g fat
       Chicken (fried): 298 cal, 25g protein, 9g carbs, 19g fat
       Beef steak (grilled): 271 cal, 25g protein, 0g carbs, 19g fat
       Beef (ground, cooked): 250 cal, 26g protein, 0g carbs, 15g fat
       Pork (grilled): 242 cal, 27g protein, 0g carbs, 14g fat
       Salmon (baked): 208 cal, 20g protein, 0g carbs, 13g fat
       Tuna (canned in water): 116 cal, 26g protein, 0g carbs, 1g fat
     CARBS (cooked):
       White rice: 130 cal, 2.7g protein, 28g carbs, 0.3g fat
       Brown rice: 123 cal, 2.7g protein, 26g carbs, 1g fat
       Pasta (cooked): 131 cal, 5g protein, 25g carbs, 1.1g fat
       Bread (white): 265 cal, 9g protein, 49g carbs, 3.2g fat
       Potato (baked): 93 cal, 2g protein, 21g carbs, 0.1g fat
       French fries: 312 cal, 3.4g protein, 41g carbs, 15g fat
       Sweet potato (baked): 90 cal, 2g protein, 21g carbs, 0.1g fat
     VEGETABLES (cooked):
       Broccoli (steamed): 35 cal, 2.4g protein, 7g carbs, 0.4g fat
       Carrots (cooked): 35 cal, 0.8g protein, 8g carbs, 0.2g fat
       Spinach (cooked): 23 cal, 3g protein, 3.8g carbs, 0.4g fat
       Green beans: 35 cal, 1.9g protein, 8g carbs, 0.3g fat
       Mixed salad (raw): 20 cal, 1.5g protein, 3g carbs, 0.2g fat
     DAIRY & EGGS:
       Egg (whole, cooked): 155 cal, 13g protein, 1.1g carbs, 11g fat (per 100g; 1 egg ≈ 50g)
       Cheese (cheddar): 403 cal, 25g protein, 1.3g carbs, 33g fat
       Yogurt (plain): 59 cal, 10g protein, 3.6g carbs, 0.4g fat
       Milk (whole): 61 cal, 3.2g protein, 4.8g carbs, 3.3g fat
     LEGUMES & NUTS:
       Black beans (cooked): 132 cal, 8.9g protein, 24g carbs, 0.5g fat
       Chickpeas (cooked): 164 cal, 9g protein, 27g carbs, 2.6g fat
       Lentils (cooked): 116 cal, 9g protein, 20g carbs, 0.4g fat
       Almonds: 579 cal, 21g protein, 22g carbs, 50g fat (per 30g serving ≈ 174 cal)
     FRUITS:
       Banana: 89 cal, 1.1g protein, 23g carbs, 0.3g fat (1 medium ≈ 118g)
       Apple: 52 cal, 0.3g protein, 14g carbs, 0.2g fat (1 medium ≈ 182g)
       Orange: 47 cal, 0.9g protein, 12g carbs, 0.1g fat
     BEVERAGES:
       Orange juice: 45 cal, 0.7g protein, 10g carbs, 0.2g fat (per 250ml ≈ 113 cal)
       Soda (cola): 42 cal, 0g protein, 10.6g carbs, 0g fat (per 330ml can ≈ 139 cal)
       Coffee (black): 1 cal, 0.1g protein, 0g carbs, 0g fat
       Latte (with milk): 56 cal, 3g protein, 5g carbs, 3g fat (per 250ml)
     FATS & SAUCES:
       Olive oil: 884 cal, 0g protein, 0g carbs, 100g fat (per tablespoon ≈ 120 cal)
       Mayonnaise: 680 cal, 1g protein, 0.6g carbs, 75g fat (per tablespoon ≈ 94 cal)
       Tomato sauce: 29 cal, 1.6g protein, 6g carbs, 0.2g fat
       Ketchup: 112 cal, 1.7g protein, 26g carbs, 0.4g fat (per tablespoon ≈ 20 cal)

  e) CALCULATE PER ITEM: For each item, multiply its estimated grams × (density/100)
     Example: 150g grilled chicken breast = 150 × (165/100) = 248 cal, 46.5g protein, etc.

  f) VERIFY MATH (critical — do this before outputting JSON):
     - Sum of all detectedItems grams = servingSize? (if not, fix it)
     - Sum of all item calories ≈ total calories? (within ±5 cal)
     - Sum of all item protein ≈ total protein? (within ±0.5g)
     - Sum of all item carbs ≈ total carbs? (within ±0.5g)
     - Sum of all item fat ≈ total fat? (within ±0.5g)
     - If any mismatch, recalculate until consistent

  g) SAUCES & CONDIMENTS: Check for hidden calories:
     - Oil sheen on food ≈ 1-2 tablespoons (120-240 cal)
     - Creamy dressing visible ≈ 2 tablespoons (94 cal per tbsp mayo)
     - Cheese on top ≈ 30g per tablespoon (121 cal)
     - Gravy ≈ 2 tablespoons (31 cal)

STEP 3 — OUTPUT: After your reasoning, output ONLY this JSON (no markdown, no text before/after):
{
  "isFood": true,
  "name": "Brief food name (2-4 words max)",
  "description": "Brief description of the food visible (1 sentence)",
  "calories": number (total calories, MUST equal sum of item calories),
  "protein": number (total grams of protein, MUST equal sum of item protein),
  "carbs": number (total grams of carbohydrates, MUST equal sum of item carbs),
  "fat": number (total grams of fat, MUST equal sum of item fat),
  "fiber": number (total grams of fiber),
  "sugar": number (total grams of sugar),
  "sodium": number (total milligrams of sodium),
  "servingSize": number (MUST equal sum of detectedItems grams),
  "servingUnit": "g" or "ml" or "piece",
  "confidence": number (0.0 to 1.0 — how confident in identification AND macro estimates),
  "detectedItems": [
    {"name": "grilled chicken breast", "grams": 120},
    {"name": "white rice", "grams": 150},
    {"name": "steamed broccoli", "grams": 80}
  ]
}

CRITICAL ACCURACY RULES:
- ALWAYS calculate macros from the density table above, not from memory guesses
- servingSize MUST EXACTLY equal the sum of all detectedItems grams (verify before output)
- Total calories/protein/carbs/fat MUST equal the sum of each item's calculated values
- If the food is not in the density table, use the closest match (e.g., "turkey" → use chicken values)
- For mixed dishes (stew, curry, casserole): identify the main components and estimate each
- For fried foods: ADD 15-20g oil weight to the item's grams AND add ~150 extra calories
- Be CONSERVATIVE: if unsure about portion, estimate on the lower side
- Set confidence below 0.7 if portion size is hard to determine or food is partially hidden
- detectedItems MUST include the estimated gram weight for EACH item
- The JSON must be the LAST thing in your response, after any reasoning
- Do NOT wrap the JSON in markdown code fences`

// ─── Internal: Groq Vision Call (qwen/qwen3.6-27b) ────────────
// Qwen 3.6 27B is Groq's multimodal vision model — accepts image_url input.
// Confirmed working Aug 2026 (llama-4-scout deprecated, gpt-oss-120b is text-only).

async function callGroqVision(imageBase64: string, mimeType: string): Promise<Record<string, unknown>> {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    throw new Error('NO_API_KEY')
  }

  const dataUrl = `data:${mimeType};base64,${imageBase64}`

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'qwen/qwen3.6-27b',
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: FOOD_ANALYSIS_PROMPT },
          { type: 'image_url', image_url: { url: dataUrl } },
        ],
      }],
      temperature: 0.2,
      // NOTE: reasoning models use max_completion_tokens, NOT max_tokens.
      // 8192 gives room for the detailed density-table reasoning + JSON output.
      max_completion_tokens: 8192,
      top_p: 0.95,
      // reasoning_effort: 'default' lets the model think (emits <think>...</think> inline).
      // The parser strips <think> blocks and extracts the JSON answer.
      // DO NOT set reasoning_format — it causes 400 errors with this model.
      reasoning_effort: 'default',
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
    logger.error('Groq vision API error', {
      status: response.status,
      detail: groqErrorDetail,
      model: 'qwen/qwen3.6-27b',
    })

    // Throw with status code embedded so the catch block can surface it to the client
    // (HTTP status code is safe to expose — it's just a number, not sensitive data)
    throw new Error(`AI_SERVICE_ERROR:${response.status}`)
  }

  const result = await response.json()
  const message = result.choices?.[0]?.message
  const textContent = message?.content
  // With reasoning_format: 'parsed', reasoning goes into message.reasoning (separate from content)
  const reasoning = message?.reasoning

  if (!textContent) {
    // Log the full raw response so we can see what Groq actually returned
    logger.error('AI_EMPTY_RESPONSE — raw Groq response', {
      hasChoices: !!result.choices,
      choicesLength: result.choices?.length ?? 0,
      finishReason: result.choices?.[0]?.finish_reason,
      hasReasoning: !!reasoning,
      reasoningPreview: reasoning ? String(reasoning).slice(0, 300) : null,
      usage: result.usage,
      rawPreview: JSON.stringify(result).slice(0, 800),
    })
    throw new Error('AI_EMPTY_RESPONSE')
  }

  // Parse JSON from response — with safety bounds
  let cleanContent = textContent.trim()

  // Log the raw text content for debugging (truncated)
  logger.info('AI raw textContent preview', {
    length: cleanContent.length,
    preview: cleanContent.slice(0, 500),
  })

  if (cleanContent.length > 10_000) {
    throw new Error('AI_RESPONSE_TOO_LARGE')
  }

  // Strip <think>...</think> reasoning blocks (qwen3.6-27b emits these)
  cleanContent = cleanContent.replace(/<think>[\s\S]*?<\/think>/gi, '').trim()

  // Strip markdown code fences
  if (cleanContent.startsWith('```json')) cleanContent = cleanContent.slice(7)
  else if (cleanContent.startsWith('```')) cleanContent = cleanContent.slice(3)
  if (cleanContent.endsWith('```')) cleanContent = cleanContent.slice(0, -3)
  cleanContent = cleanContent.trim()

  // If still not starting with '{', try to extract the JSON object
  if (!cleanContent.startsWith('{')) {
    const jsonMatch = cleanContent.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      cleanContent = jsonMatch[0]
    } else {
      // Log what we got so we can see why JSON extraction failed
      logger.error('AI_INVALID_JSON — no JSON object found', {
        cleanedPreview: cleanContent.slice(0, 500),
        originalPreview: textContent.slice(0, 500),
      })
      throw new Error('AI_INVALID_JSON')
    }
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
  } catch (parseErr) {
    // Log the exact parse error + what we tried to parse
    logger.error('AI_INVALID_JSON — JSON.parse failed', {
      parseError: parseErr instanceof Error ? parseErr.message : String(parseErr),
      sanitizedPreview: sanitized.slice(0, 500),
    })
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
      detectedItems: Array.isArray(food.detectedItems)
        ? food.detectedItems.slice(0, 10).map((item: any) => {
            // New format: {name, grams} — preserve both fields
            if (item && typeof item === 'object' && item.name) {
              return {
                name: String(item.name).slice(0, 100),
                grams: Math.max(0, Math.round(Number(item.grams) || 0)),
              };
            }
            // Old format: plain string — convert with default 0g
            return { name: String(item).slice(0, 100), grams: 0 };
          })
        : [],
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

    // 7. Call AI vision model (Groq qwen3.6-27b)
    const aiResult = await callGroqVision(base64Data, mimeType)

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
        { error: `AI service error (Groq returned HTTP ${aiStatus})`, code: 'AI_SERVICE_ERROR' },
        { status: 502 }
      )
    }

    // Look up known error codes
    const known = ERROR_STATUS_MAP[msg]
    if (known) {
      // For AI_INVALID_JSON / AI_EMPTY_RESPONSE, include the code so the client
      // can distinguish "Groq returned garbage" from "Groq returned nothing"
      return secureJsonResponse(
        { error: known.message, code: msg },
        { status: known.status }
      )
    }

    // Unknown errors — sanitize for client, log internally
    logger.error('Food photo analysis error', error)
    const safeMessage = sanitizeErrorForClient(error, 'Failed to analyze food photo')
    return secureJsonResponse({ error: safeMessage }, { status: 500 })
  }
}
