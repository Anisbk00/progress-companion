/**
 * Food Photo Analysis API
 * 
 * Uses Groq (llama-4-scout-17b-16e-instruct) for vision analysis.
 * Groq provides <3s inference via LPU architecture.
 * 
 * @module api/analyze-food-photo
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'

export const maxDuration = 10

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

async function callGroqVision(imageBase64: string, mimeType: string): Promise<Record<string, unknown>> {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    throw new Error('No AI API key configured')
  }

  const dataUrl = `data:${mimeType};base64,${imageBase64}`

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'meta-llama/llama-4-scout-17b-16e-instruct',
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
    signal: AbortSignal.timeout(8000),
  })

  if (!response.ok) {
    const errorText = await response.text()
    if (response.status === 429) throw new Error('RATE_LIMIT')
    if (response.status === 401) throw new Error('API_KEY_INVALID')
    throw new Error(`AI API error ${response.status}: ${errorText.substring(0, 200)}`)
  }

  const result = await response.json()
  const textContent = result.choices?.[0]?.message?.content

  if (!textContent) throw new Error('No content in AI response')

  // Parse JSON from response
  let cleanContent = textContent.trim()
  if (cleanContent.startsWith('```json')) cleanContent = cleanContent.slice(7)
  else if (cleanContent.startsWith('```')) cleanContent = cleanContent.slice(3)
  if (cleanContent.endsWith('```')) cleanContent = cleanContent.slice(0, -3)
  cleanContent = cleanContent.trim()
  if (!cleanContent.startsWith('{')) {
    const jsonMatch = cleanContent.match(/\{[\s\S]*\}/)
    if (jsonMatch) cleanContent = jsonMatch[0]
  }
  cleanContent = cleanContent.replace(/[\r\n]+/g, ' ').trim()

  return JSON.parse(cleanContent)
}

function parseImage(body: { image: string }): { base64Data: string; mimeType: string } {
  const image = body.image
  if (image.startsWith('data:')) {
    const matches = image.match(/^data:([^;]+);base64,(.+)$/)
    if (!matches) throw new Error('Invalid image data URL format')
    return { base64Data: matches[2], mimeType: matches[1] }
  }
  throw new Error('Only base64 data URLs are supported')
}

function buildResponse(food: Record<string, unknown>) {
  // Gate: if the AI classified the image as non-food, return rejection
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
      // Force low confidence for unidentified foods — the UI gates on < 0.5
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

export async function POST(request: NextRequest) {
  try {
    const { user } = await getSupabaseUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    let body: any
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
    }

    const { AnalyzeFoodPhotoSchema } = await import('@/lib/validation')
    const parseResult = AnalyzeFoodPhotoSchema.safeParse(body)
    if (!parseResult.success) {
      return NextResponse.json({ error: 'Invalid input', details: parseResult.error.flatten() }, { status: 400 })
    }

    const { base64Data, mimeType } = parseImage(body)

    // Call AI vision model to analyze the food photo
    const aiResult = await callGroqVision(base64Data, mimeType)

    // Build and return structured response
    const response = buildResponse(aiResult)
    return NextResponse.json(response)

  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    if (msg === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (msg === 'RATE_LIMIT') {
      return NextResponse.json({ error: 'AI service rate limited — please try again in a moment' }, { status: 429 })
    }
    if (msg === 'API_KEY_INVALID') {
      return NextResponse.json({ error: 'AI service not configured' }, { status: 503 })
    }
    if (msg === 'No AI API key configured') {
      return NextResponse.json({ error: 'AI service not configured — missing API key' }, { status: 503 })
    }
    return NextResponse.json(
      { error: 'Failed to analyze food photo' },
      { status: 500 }
    )
  }
}
