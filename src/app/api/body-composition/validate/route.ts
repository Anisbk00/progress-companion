/**
 * Body Composition Photo Validation API
 * POST /api/body-composition/validate
 *
 * Pre-validates that an uploaded photo contains a human body before
 * running the expensive full body-composition analysis pipeline.
 * Uses the existing Groq VLM (same as the main analysis endpoint).
 *
 * Defense-in-depth: The main /api/body-composition POST endpoint also
 * has its own isHuman gate via Groq VLM. This endpoint provides an
 * earlier, faster, more focused gate.
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import { analyzePhoto } from '@/lib/ai/groq-service'

const VALIDATION_PROMPT = `You are a strict body-photo validation system. Analyze this image and determine if it shows a HUMAN BODY suitable for body composition analysis.

A VALID photo MUST contain:
- A visible human person (at least torso + limbs visible)
- The person's body must be clearly visible (not just a face, hand, or foot)
- The body must be in a pose that allows body composition estimation (standing, front/side/back view)
- The person should be wearing workout clothes, swimsuit, or minimal clothing that reveals body shape

An INVALID photo is one that shows:
- No human at all (animals, objects, landscapes, food, buildings, vehicles, screens, documents)
- Only a face close-up without visible body
- Only hands, feet, or isolated body parts
- A fully covered person where body shape is completely hidden (e.g., wearing a thick winter coat)
- Cartoon, drawing, or AI-generated humanoid that is not a real person
- Blurry or dark image where the human form is indistinguishable

Return ONLY JSON (no markdown, no code blocks, no extra text):
{"isHumanBody": true/false, "confidence": 0.0-1.0, "reason": "brief explanation"}`

export async function POST(request: NextRequest) {
  try {
    // ── Auth ──────────────────────────────────────────────────────
    const { user } = await getSupabaseUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // ── Parse body ────────────────────────────────────────────────
    let body: { imageData?: string; mimeType?: string }
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    const { imageData, mimeType = 'image/jpeg' } = body

    if (!imageData || typeof imageData !== 'string') {
      return NextResponse.json({ error: 'imageData is required (base64 string or data URL)' }, { status: 400 })
    }

    // ── Prepare image URL for Groq VLM ───────────────────────────
    // Accept both raw base64 and data URLs
    const imageUrl = imageData.startsWith('data:')
      ? imageData
      : `data:${mimeType};base64,${imageData}`

    // ── Run Groq VLM human detection ─────────────────────────────
    let isHumanBody = false
    let detectionConfidence = 0
    let detectionReason = ''

    try {
      const result = await analyzePhoto(imageUrl, 'body-composition', VALIDATION_PROMPT)

      if (!result.success || !result.analysis) {
        // VLM call failed — don't block, let main endpoint's gate handle it
        return NextResponse.json({
          valid: true,
          fallback: true,
          reason: 'Validation service unavailable — proceeding with analysis (fallback gate active)',
        })
      }

      const analysis = result.analysis as Record<string, unknown>
      isHumanBody = analysis.isHumanBody === true
      detectionConfidence = typeof analysis.confidence === 'number' ? analysis.confidence : (isHumanBody ? 0.8 : 0.2)
      detectionReason = typeof analysis.reason === 'string' ? analysis.reason : (isHumanBody ? 'Human body detected' : 'No human body detected')
    } catch (error) {
      // If Groq validation fails, don't block — let the main analysis
      // endpoint's own isHuman gate serve as fallback
      return NextResponse.json({
        valid: true,
        fallback: true,
        reason: 'Validation service unavailable — proceeding with analysis (fallback gate active)',
      })
    }

    // ── Return result (always 200 — valid:false is an expected outcome, not an error) ──
    if (!isHumanBody) {
      return NextResponse.json({
        valid: false,
        confidence: detectionConfidence,
        reason: detectionReason || 'No human body detected in this photo. Please take a photo that clearly shows your body (torso or full body).',
      })
    }

    return NextResponse.json({
      valid: true,
      confidence: detectionConfidence,
      reason: detectionReason,
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
