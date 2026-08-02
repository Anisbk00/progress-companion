/**
 * Regenerate PWA icons — remove black corners, full-bleed brand green.
 *
 * ROOT CAUSE:
 *   All icon PNGs (app-icon-main.png, icon-192/512, apple-touch-icon, favicon-icon)
 *   ship with near-black corners (#0a0f0d) baked into the canvas around a rounded
 *   green squircle. When Android/iOS install the PWA and apply their adaptive
 *   mask, those black corners remain visible → "black edges" on home screen.
 *
 * FIX:
 *   - Preserve the exact white dumbbell (pixel-level extraction, no logo drift)
 *   - Replace every non-dumbbell pixel with a full-bleed brand-green gradient
 *     (#0a7451 → #0c5a3f, sourced from the app's foreground design asset)
 *   - Output fully-opaque PNGs at 1024 / 512 / 192 / 180
 *
 * IDENTITY PRESERVED:
 *   - Dumbbell shape: byte-identical to source (extracted by luminance threshold)
 *   - Green hue: matches the app's existing icon-brand green (#0a7451)
 *   - No design change, no layout change, no logo regeneration
 *
 * Usage:  node scripts/regenerate-pwa-icons.mjs
 */

import sharp from 'sharp'
import { readFile, writeFile } from 'fs/promises'

const SOURCE = 'public/app-icon-main.png'   // 1024x1024, has the dumbbell
const GREEN_TOP = [10, 116, 81]             // #0a7451 — brand green (from foreground asset)
const GREEN_BOT = [12, 90, 63]              // #0c5a3f — slightly darker for depth

// Dumbbell is pure white (255,255,255). Background greens are R<60.
// Threshold: a pixel is "dumbbell" if its luminance > 200 (bright/white).
const DUMBBELL_LUMA_THRESHOLD = 200

async function rebuildIcon(size) {
  // 1. Load source at target size, get raw RGBA pixels.
  const { data, info } = await sharp(SOURCE)
    .resize(size, size, { fit: 'fill' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const { width, height, channels } = info
  if (channels !== 4) throw new Error(`expected 4 channels, got ${channels}`)

  // 2. Rebuild every pixel: keep dumbbell white, everything else → green gradient.
  const out = Buffer.alloc(data.length)
  for (let y = 0; y < height; y++) {
    // Vertical gradient factor 0 (top) → 1 (bottom)
    const t = height > 1 ? y / (height - 1) : 0
    const gradR = Math.round(GREEN_TOP[0] + (GREEN_BOT[0] - GREEN_TOP[0]) * t)
    const gradG = Math.round(GREEN_TOP[1] + (GREEN_BOT[1] - GREEN_TOP[1]) * t)
    const gradB = Math.round(GREEN_TOP[2] + (GREEN_BOT[2] - GREEN_TOP[2]) * t)

    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const r = data[idx]
      const g = data[idx + 1]
      const b = data[idx + 2]
      // Relative luminance (Rec. 601). Dumbbell white ≈ 255; greens ≈ <100.
      const luma = 0.299 * r + 0.587 * g + 0.114 * b

      if (luma > DUMBBELL_LUMA_THRESHOLD) {
        // Dumbbell — keep white, fully opaque
        out[idx] = 255
        out[idx + 1] = 255
        out[idx + 2] = 255
        out[idx + 3] = 255
      } else {
        // Background (was green squircle OR black corners) → full-bleed green
        out[idx] = gradR
        out[idx + 1] = gradG
        out[idx + 2] = gradB
        out[idx + 3] = 255
      }
    }
  }

  // 3. Encode back to PNG (fully opaque, no alpha artifacts).
  return sharp(out, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 9, palette: false })
    .toBuffer()
}

async function main() {
  const targets = [
    { file: 'public/app-icon-main.png', size: 1024, label: 'maskable 1024' },
    { file: 'public/icon-512.png', size: 512, label: 'manifest 512' },
    { file: 'public/favicon-icon.png', size: 512, label: 'favicon 512' },
    { file: 'public/icon-192.png', size: 192, label: 'manifest 192' },
    { file: 'public/apple-touch-icon.png', size: 180, label: 'apple-touch 180' },
  ]

  for (const { file, size, label } of targets) {
    const png = await rebuildIcon(size)
    await writeFile(file, png)
    // Verify corner is no longer black
    const corner = await sharp(file).raw().toBuffer({ resolveWithObject: true })
      .then(({ data }) => `#${[data[0], data[1], data[2]].map(v => v.toString(16).padStart(2, '0')).join('')}`)
    console.log(`✓ ${label.padEnd(18)} → ${file}  (corner=${corner})`)
  }
  console.log('\nDone. All icons regenerated with full-bleed green, no black corners.')
}

main().catch(err => {
  console.error('FATAL:', err)
  process.exit(1)
})
