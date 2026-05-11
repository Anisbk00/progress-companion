/**
 * Snapshot Image Generator
 * 
 * Renders the user's IdentitySnapshot data as a beautiful share card image.
 * Uses the native Canvas API — no external dependencies.
 */

export interface SnapshotImageData {
  level: number
  xp: number
  streak: number
  nutritionScore: number
  totalPhotos: number
  totalMeals: number
  totalWorkouts: number
  daysTracked: number
  userName?: string
  weight?: string
  bodyFat?: string
  consistency?: number
}

// ═══════════════════════════════════════════════════════════════
// Color palette — matches the app's emerald theme
// ═══════════════════════════════════════════════════════════════
const COLORS = {
  bg: '#0a0f0d',
  cardBg: '#111a16',
  cardBorder: '#1e3a2f',
  primary: '#10b981',
  primaryDark: '#059669',
  primaryLight: '#34d399',
  primaryAlpha10: 'rgba(16, 185, 129, 0.10)',
  primaryAlpha20: 'rgba(16, 185, 129, 0.20)',
  primaryAlpha30: 'rgba(16, 185, 129, 0.30)',
  text: '#e4e7e6',
  textMuted: '#9ca3af',
  textDim: '#6b7280',
  white: '#ffffff',
  gold: '#f59e0b',
  goldAlpha15: 'rgba(245, 158, 11, 0.15)',
  goldBorder: 'rgba(245, 158, 11, 0.25)',
  orange: '#f97316',
  orangeAlpha15: 'rgba(249, 115, 22, 0.15)',
  orangeBorder: 'rgba(249, 115, 22, 0.25)',
  purple: '#a855f7',
  purpleAlpha15: 'rgba(168, 85, 247, 0.15)',
  purpleBorder: 'rgba(168, 85, 247, 0.25)',
  emeraldAlpha15: 'rgba(16, 185, 129, 0.15)',
  emeraldBorder: 'rgba(16, 185, 129, 0.25)',
  teal: '#14b8a6',
  tealAlpha15: 'rgba(20, 184, 166, 0.15)',
  tealBorder: 'rgba(20, 184, 166, 0.25)',
}

// ═══════════════════════════════════════════════════════════════
// Dimensions (1080×1350 — Instagram-friendly portrait)
// ═══════════════════════════════════════════════════════════════
const W = 1080
const H = 1350
const PADDING = 48
const CARD_RADIUS = 24
const SMALL_CARD_RADIUS = 16

/**
 * Generate a shareable snapshot image from the user's identity data.
 * Returns a Blob (PNG).
 */
export async function generateSnapshotImage(data: SnapshotImageData): Promise<Blob> {
  // Scale factor for crisp rendering on retina displays
  const SCALE = 2
  const canvas = document.createElement('canvas')
  canvas.width = W * SCALE
  canvas.height = H * SCALE
  const ctx = canvas.getContext('2d')!
  ctx.scale(SCALE, SCALE)

  // ── Background ──
  drawBackground(ctx)

  // ── Header / Branding ──
  drawHeader(ctx, data.userName)

  // ── Main Stats Grid (2×2) ──
  const gridY = 260
  const gridGap = 16
  const cardW = (W - PADDING * 2 - gridGap) / 2
  const cardH = 140

  // Level card
  drawStatCard(ctx, PADDING, gridY, cardW, cardH, {
    icon: drawCrownIcon,
    label: 'LEVEL',
    value: `${data.level}`,
    bg: COLORS.goldAlpha15,
    border: COLORS.goldBorder,
    accent: COLORS.gold,
  })

  // XP card
  drawStatCard(ctx, PADDING + cardW + gridGap, gridY, cardW, cardH, {
    icon: drawStarIcon,
    label: 'TOTAL XP',
    value: data.xp.toLocaleString(),
    bg: COLORS.purpleAlpha15,
    border: COLORS.purpleBorder,
    accent: COLORS.purple,
  })

  // Streak card
  drawStatCard(ctx, PADDING, gridY + cardH + gridGap, cardW, cardH, {
    icon: drawFlameIcon,
    label: 'STREAK',
    value: `${data.streak} days`,
    bg: COLORS.orangeAlpha15,
    border: COLORS.orangeBorder,
    accent: COLORS.orange,
  })

  // Nutrition Score card
  drawStatCard(ctx, PADDING + cardW + gridGap, gridY + cardH + gridGap, cardW, cardH, {
    icon: drawActivityIcon,
    label: 'NUTRITION',
    value: `${data.nutritionScore}%`,
    bg: COLORS.emeraldAlpha15,
    border: COLORS.emeraldBorder,
    accent: COLORS.primary,
  })

  // ── Totals Strip ──
  const stripY = gridY + (cardH + gridGap) * 2 + 24
  drawTotalsStrip(ctx, PADDING, stripY, W - PADDING * 2, data)

  // ── Consistency / Weight / BodyFat row ──
  const detailY = stripY + 100 + 24
  drawDetailRow(ctx, PADDING, detailY, W - PADDING * 2, data)

  // ── Footer ──
  drawFooter(ctx)

  // Convert to PNG blob
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Canvas toBlob returned null'))
      },
      'image/png',
      1.0
    )
  })
}

// ═══════════════════════════════════════════════════════════════
// Drawing helpers
// ═══════════════════════════════════════════════════════════════

function drawBackground(ctx: CanvasRenderingContext2D) {
  // Dark gradient background
  const grad = ctx.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, '#0c1210')
  grad.addColorStop(0.5, '#0a0f0d')
  grad.addColorStop(1, '#080d0b')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  // Subtle radial glow at top
  const radialGrad = ctx.createRadialGradient(W / 2, 100, 50, W / 2, 100, 500)
  radialGrad.addColorStop(0, 'rgba(16, 185, 129, 0.08)')
  radialGrad.addColorStop(1, 'rgba(16, 185, 129, 0)')
  ctx.fillStyle = radialGrad
  ctx.fillRect(0, 0, W, 700)

  // Subtle grid pattern
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.03)'
  ctx.lineWidth = 0.5
  for (let x = 0; x < W; x += 40) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, H)
    ctx.stroke()
  }
  for (let y = 0; y < H; y += 40) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(W, y)
    ctx.stroke()
  }
}

function drawHeader(ctx: CanvasRenderingContext2D, userName?: string) {
  // Brand name
  ctx.font = '600 14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  ctx.fillStyle = COLORS.primary
  ctx.textBaseline = 'middle'
  ctx.fillText('PROGRESS COMPANION', PADDING, 60)

  // "IDENTITY SNAPSHOT" title
  ctx.font = '800 36px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  ctx.fillStyle = COLORS.white
  ctx.fillText('Identity Snapshot', PADDING, 110)

  // User name or date
  ctx.font = '400 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  ctx.fillStyle = COLORS.textMuted
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  })
  if (userName) {
    ctx.fillText(`${userName}  ·  ${dateStr}`, PADDING, 148)
  } else {
    ctx.fillText(dateStr, PADDING, 148)
  }

  // Decorative line
  const lineGrad = ctx.createLinearGradient(PADDING, 0, PADDING + 200, 0)
  lineGrad.addColorStop(0, COLORS.primary)
  lineGrad.addColorStop(1, 'rgba(16, 185, 129, 0)')
  ctx.strokeStyle = lineGrad
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(PADDING, 175)
  ctx.lineTo(PADDING + 200, 175)
  ctx.stroke()
}

interface StatCardConfig {
  icon: (ctx: CanvasRenderingContext2D, x: number, y: number, color: string) => void
  label: string
  value: string
  bg: string
  border: string
  accent: string
}

function drawStatCard(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, config: StatCardConfig) {
  // Card background with border
  ctx.fillStyle = config.bg
  roundRect(ctx, x, y, w, h, SMALL_CARD_RADIUS)
  ctx.fill()

  ctx.strokeStyle = config.border
  ctx.lineWidth = 1
  roundRect(ctx, x, y, w, h, SMALL_CARD_RADIUS)
  ctx.stroke()

  // Top accent line
  ctx.fillStyle = config.accent
  roundRect(ctx, x, y, w, 3, SMALL_CARD_RADIUS, true)
  ctx.fill()

  // Icon + Label
  const iconY = y + 36
  const iconX = x + 20
  config.icon(ctx, iconX, iconY, config.accent)

  ctx.font = '500 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  ctx.fillStyle = COLORS.textMuted
  ctx.textBaseline = 'middle'
  ctx.fillText(config.label, iconX + 24, iconY)

  // Value
  ctx.font = '700 34px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  ctx.fillStyle = COLORS.white
  ctx.fillText(config.value, x + 20, y + h - 32)
}

function drawTotalsStrip(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, data: SnapshotImageData) {
  const h = 100
  // Strip background
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)'
  roundRect(ctx, x, y, w, h, SMALL_CARD_RADIUS)
  ctx.fill()

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
  ctx.lineWidth = 1
  roundRect(ctx, x, y, w, h, SMALL_CARD_RADIUS)
  ctx.stroke()

  const colW = w / 4
  const items = [
    { value: data.totalPhotos, label: 'Photos', color: COLORS.primaryLight },
    { value: data.totalMeals, label: 'Meals', color: COLORS.gold },
    { value: data.totalWorkouts, label: 'Workouts', color: COLORS.orange },
    { value: data.daysTracked, label: 'Days', color: COLORS.purple },
  ]

  items.forEach((item, i) => {
    const cx = x + colW * i + colW / 2

    // Value
    ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    ctx.fillStyle = COLORS.white
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(item.value), cx, y + 40)

    // Label
    ctx.font = '500 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    ctx.fillStyle = COLORS.textMuted
    ctx.fillText(item.label, cx, y + 72)

    // Separator
    if (i < 3) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(x + colW * (i + 1), y + 20)
      ctx.lineTo(x + colW * (i + 1), y + h - 20)
      ctx.stroke()
    }
  })

  // Reset text align
  ctx.textAlign = 'left'
}

function drawDetailRow(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, data: SnapshotImageData) {
  const h = 120
  const cards: { label: string; value: string; color: string; bg: string }[] = []

  if (data.consistency !== undefined) {
    cards.push({ label: 'CONSISTENCY', value: `${data.consistency}%`, color: COLORS.teal, bg: COLORS.tealAlpha15 })
  }
  if (data.weight) {
    cards.push({ label: 'WEIGHT', value: data.weight, color: COLORS.primary, bg: COLORS.emeraldAlpha15 })
  }
  if (data.bodyFat) {
    cards.push({ label: 'BODY FAT', value: data.bodyFat, color: COLORS.orange, bg: COLORS.orangeAlpha15 })
  }

  if (cards.length === 0) return

  const gap = 12
  const cardW = cards.length === 1 ? w : (w - gap * (cards.length - 1)) / cards.length

  cards.forEach((card, i) => {
    const cx = x + i * (cardW + gap)

    ctx.fillStyle = card.bg
    roundRect(ctx, cx, y, cardW, h, SMALL_CARD_RADIUS)
    ctx.fill()

    ctx.strokeStyle = `${card.color}33`
    ctx.lineWidth = 1
    roundRect(ctx, cx, y, cardW, h, SMALL_CARD_RADIUS)
    ctx.stroke()

    // Accent dot
    ctx.fillStyle = card.color
    ctx.beginPath()
    ctx.arc(cx + 20, y + 32, 5, 0, Math.PI * 2)
    ctx.fill()

    // Label
    ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    ctx.fillStyle = COLORS.textMuted
    ctx.textBaseline = 'middle'
    ctx.fillText(card.label, cx + 34, y + 32)

    // Value
    ctx.font = '700 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    ctx.fillStyle = COLORS.white
    ctx.fillText(card.value, cx + 20, y + h - 32)
  })
}

function drawFooter(ctx: CanvasRenderingContext2D) {
  const y = H - 60

  // Separator
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(PADDING, y - 16)
  ctx.lineTo(W - PADDING, y - 16)
  ctx.stroke()

  // Brand
  ctx.font = '500 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  ctx.fillStyle = COLORS.textDim
  ctx.textBaseline = 'middle'
  ctx.fillText('Progress Companion  ·  AI-Powered Fitness Intelligence', PADDING, y + 4)

  // Date
  ctx.font = '400 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText('Generated just now', W - PADDING, y + 4)
  ctx.textAlign = 'left'
}

// ═══════════════════════════════════════════════════════════════
// Icon drawing (simple geometric shapes)
// ═══════════════════════════════════════════════════════════════

function drawCrownIcon(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x, y - 8)
  ctx.lineTo(x + 4, y + 2)
  ctx.lineTo(x + 7, y - 4)
  ctx.lineTo(x + 11, y + 4)
  ctx.lineTo(x + 14, y - 4)
  ctx.lineTo(x + 17, y + 2)
  ctx.lineTo(x + 21, y - 8)
  ctx.lineTo(x + 19, y + 4)
  ctx.lineTo(x + 2, y + 4)
  ctx.closePath()
  ctx.fill()
}

function drawStarIcon(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  const cx = x + 10, cy = y - 2
  const spikes = 5, outerR = 9, innerR = 4
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const angle = (i * Math.PI / spikes) - Math.PI / 2
    const px = cx + r * Math.cos(angle)
    const py = cy + r * Math.sin(angle)
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fill()
}

function drawFlameIcon(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = color
  const cx = x + 10, cy = y + 2
  ctx.beginPath()
  ctx.moveTo(cx, cy - 12)
  ctx.bezierCurveTo(cx + 8, cy - 6, cx + 6, cy + 2, cx + 4, cy + 8)
  ctx.bezierCurveTo(cx + 2, cy + 12, cx, cy + 12, cx, cy + 12)
  ctx.bezierCurveTo(cx, cy + 12, cx - 2, cy + 12, cx - 4, cy + 8)
  ctx.bezierCurveTo(cx - 6, cy + 2, cx - 8, cy - 6, cx, cy - 12)
  ctx.closePath()
  ctx.fill()
  // Inner flame
  ctx.fillStyle = 'rgba(255,255,255,0.3)'
  ctx.beginPath()
  ctx.moveTo(cx, cy - 6)
  ctx.bezierCurveTo(cx + 3, cy - 2, cx + 2, cy + 2, cx + 1, cy + 5)
  ctx.bezierCurveTo(cx, cy + 6, cx, cy + 6, cx, cy + 6)
  ctx.bezierCurveTo(cx, cy + 6, cx, cy + 6, cx - 1, cy + 5)
  ctx.bezierCurveTo(cx - 2, cy + 2, cx - 3, cy - 2, cx, cy - 6)
  ctx.closePath()
  ctx.fill()
}

function drawActivityIcon(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.strokeStyle = color
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const cx = x + 10, cy = y - 2
  // Heart-like activity shape
  ctx.beginPath()
  ctx.moveTo(cx, cy + 6)
  ctx.lineTo(cx - 4, cy - 2)
  ctx.lineTo(cx - 8, cy + 6)
  ctx.lineTo(cx, cy + 12)
  ctx.lineTo(cx + 8, cy + 6)
  ctx.lineTo(cx + 4, cy - 2)
  ctx.closePath()
  ctx.stroke()
}

// ═══════════════════════════════════════════════════════════════
// Utility: rounded rectangle
// ═══════════════════════════════════════════════════════════════

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number,
  r: number,
  topOnly = false
) {
  ctx.beginPath()
  const radius = Math.min(r, w / 2, h / 2)
  if (topOnly) {
    ctx.moveTo(x + radius, y)
    ctx.arcTo(x + w, y, x + w, y + h, radius)
    ctx.arcTo(x + w, y, x, y, radius)
    ctx.lineTo(x, y + h)
    ctx.lineTo(x + w, y + h)
  } else {
    ctx.moveTo(x + radius, y)
    ctx.arcTo(x + w, y, x + w, y + h, radius)
    ctx.arcTo(x + w, y + h, x, y + h, radius)
    ctx.arcTo(x, y + h, x, y, radius)
    ctx.arcTo(x, y, x + w, y, radius)
  }
  ctx.closePath()
}
