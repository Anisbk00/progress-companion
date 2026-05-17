/**
 * ELITE PERFORMANCE DOSSIER — AI Athletic Intelligence Report
 * GET /api/profile/export-pdf
 *
 * 5-page premium diagnostic report.
 * Doctor-level. Authoritative. Actionable. Shareable.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServerClient, requireAuth } from '@/lib/supabase/server'
import { buildPerformanceDossier } from '@/lib/performance-dossier'

export const maxDuration = 60
export const dynamic = 'force-dynamic'

// ═══════════════════════════════════════════════════════════
const MO = ['January','February','March','April','May','June','July','August','September','October','November','December']
const p2 = (n: number) => n < 10 ? `0${n}` : `${n}`
const fd = (d: Date, f: string) => f.replace('MMMM', MO[d.getMonth()]).replace('yyyy', `${d.getFullYear()}`).replace('MM', p2(d.getMonth() + 1)).replace('dd', p2(d.getDate())).replace('d', `${d.getDate()}`)

// A4
const PW = 595.28, PH = 841.89, ML = 50, CW = PW - 100, FT = 42

// ═══════════════════════════════════════════════════════════
function san(raw: string | number | null | undefined): string {
  const s = String(raw ?? ''); let o = ''
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); o += c <= 255 ? s[i] : '?' }
  return o
}
function wl(pg: any, t: string, x: number, y: number, w: number, sz: number, f: any, c: any, lh: number): number {
  if (!t) return y - lh
  const words = t.split(' '); let line = '', cy = y
  for (const word of words) {
    const test = line ? line + ' ' + word : word
    if (f.widthOfTextAtSize(san(test), sz) > w && line) { pg.drawText(san(line), { x, y: cy, size: sz, font: f, color: c }); cy -= lh; line = word } else line = test
  }
  if (line) { pg.drawText(san(line), { x, y: cy, size: sz, font: f, color: c }); cy -= lh }
  return cy
}

// ═══════════════════════════════════════════════════════════
interface D { p: any; up: any; activeGoals: any[]; weights: any[]; bodyFats: any[]; muscleMasses: any[]; measurements: any[]; recentWorkoutsTyped: any[]; allWorkoutsTyped: any[]; recentFood: any[]; hydration: any[]; steps: any[]; sleep: any[]; dailyTargets: any; supplements: any[]; latestWeight: any; latestBF: any; latestMM: any; oldestWeight: any; weightChange: string | null; bmi: string | null; totalWorkoutDuration: number; totalWorkoutCalories: number; totalVolume: number; totalReps: number; avgHeartRate: number | null; activityBreakdown: Record<string, number>; currentStreak: number; workouts90d: number; totalCal90d: number; avgCalories: number; avgProtein: number; avgCarbs: number; avgFat: number; avgHydration: number; safeAvgSteps: number; avgSleepDuration: number | null; avgSleepScore: number | null; measurementGroups: Record<string, any[]> }

// ═══════════════════════════════════════════════════════════
async function buildPdf(data: D, user: any): Promise<Uint8Array> {
  let pl: any
  try { pl = await import('pdf-lib') } catch (e) { throw new Error(`pdf-lib: ${e}`) }
  const { PDFDocument, StandardFonts, rgb } = pl

  // ─── Color System ──────────────────────────────────
  const K = {
    bg: rgb(0.98, 0.985, 0.99),
    page: rgb(1.00, 1.00, 1.00),
    headerBg: rgb(0.04, 0.08, 0.07),
    headerBg2: rgb(0.06, 0.10, 0.09),
    txt: rgb(0.08, 0.08, 0.10),
    sub: rgb(0.25, 0.27, 0.31),
    body: rgb(0.22, 0.24, 0.28),
    muted: rgb(0.55, 0.57, 0.61),
    faint: rgb(0.88, 0.89, 0.91),
    divider: rgb(0.82, 0.84, 0.86),
    acc: rgb(0.04, 0.56, 0.46),
    accLt: rgb(0.92, 0.97, 0.95),
    accDim: rgb(0.03, 0.40, 0.34),
    gold: rgb(0.82, 0.60, 0.04),
    goldLt: rgb(1.00, 0.97, 0.92),
    red: rgb(0.82, 0.18, 0.18),
    redLt: rgb(1.00, 0.95, 0.95),
    slate: rgb(0.38, 0.44, 0.58),
  }

  const sc = (st: string) => st === 'EXCELLENT' ? K.gold : st === 'OPTIMAL' ? K.acc : (st === 'CRITICAL' || st === 'BELOW STANDARD') ? K.red : K.gold
  const sb = (st: string) => st === 'EXCELLENT' ? K.goldLt : st === 'OPTIMAL' ? K.accLt : (st === 'CRITICAL' || st === 'BELOW STANDARD') ? K.redLt : K.goldLt

  const doc = await PDFDocument.create()
  const fR = await doc.embedFont(StandardFonts.Helvetica)
  const fB = await doc.embedFont(StandardFonts.HelveticaBold)
  const fI = await doc.embedFont(StandardFonts.HelveticaOblique)
  const fBI = await doc.embedFont(StandardFonts.HelveticaBoldOblique)

  let pg: any, y = 0, pn = 0
  const errs: string[] = []
  const S = (l: string, fn: () => void) => { try { fn() } catch (e) { errs.push(`${l}: ${e}`) } }

  // ─── Primitives ────────────────────────────────────
  function np() { pg = doc.addPage([PW, PH]); pg.drawRectangle({ x: 0, y: 0, width: PW, height: PH, color: K.page }); pn++ }
  function need(h: number) { if (y - h < FT) np() }
  const dt = (t: string, x: number, cy: number, sz: number, f: any, c: any) => pg.drawText(san(t), { x, y: cy, size: sz, font: f, color: c })
  const dc = (t: string, cy: number, sz: number, f: any, c: any) => { const w = f.widthOfTextAtSize(san(t), sz); dt(t, ML + (CW - w) / 2, cy, sz, f, c) }
  const dr = (t: string, cy: number, sz: number, f: any, c: any) => { const w = f.widthOfTextAtSize(san(t), sz); dt(t, ML + CW - w, cy, sz, f, c) }
  const hl = (cy: number, c = K.divider) => pg.drawRectangle({ x: ML, y: cy, width: CW, height: 0.4, color: c })
  const rct = (x: number, cy: number, w: number, h: number, bg: any) => pg.drawRectangle({ x, y: cy - h, width: w, height: h, color: bg })
  const bar = (x: number, cy: number, w: number, pct: number, c = K.acc) => {
    const bh = 3; pg.drawRectangle({ x, y: cy, width: w, height: bh, color: K.faint })
    const fw = Math.max(0, Math.min(w * (Math.max(0, Math.min(pct, 100)) / 100), w))
    if (fw > 1) pg.drawRectangle({ x, y: cy, width: fw, height: bh, color: c })
  }
  const sec = (t: string, c = K.acc) => { need(24); y -= 6; pg.drawRectangle({ x: ML, y: y - 0.5, width: 24, height: 1.5, color: c }); dt(t, ML + 30, y, 8.5, fB, K.txt); y -= 14 }
  const row = (l: string, v: string, vc = K.txt) => { y -= 10.5; dt(l, ML + 8, y, 7, fR, K.muted); dt(v, ML + CW - 8 - fB.widthOfTextAtSize(san(v), 7), y, 7, fB, vc) }
  const pr = (t: string, cy: number, mw = CW - 20, sz = 7.5) => wl(pg, t, ML + 8, cy, mw, sz, fR, K.body, 11)
  const blt = (n: number, t: string, cy: number) => { dt(`${n}.`, ML + 8, cy, 7.5, fB, K.acc); const nw = fB.widthOfTextAtSize(`${n}.`, 7.5); return wl(pg, t, ML + 8 + nw + 5, cy, CW - 30 - nw, 7.5, fR, K.body, 11) }
  const vn = (v: number, u = ''): string => (!v || v === 0) ? 'N/A' : v >= 1000 ? `${v.toLocaleString()}${u}` : `${v}${u}`

  // Dark page header bar
  function hdr(title: string) {
    pg.drawRectangle({ x: 0, y: PH - 38, width: PW, height: 38, color: K.headerBg })
    pg.drawRectangle({ x: 0, y: PH - 38, width: PW, height: 1.5, color: K.acc })
    dt('ELITE PERFORMANCE DOSSIER', ML, PH - 24, 6.5, fB, K.acc)
    const tw = fB.widthOfTextAtSize('ELITE PERFORMANCE DOSSIER', 6.5)
    dt(title, ML + tw + 12, PH - 24, 6.5, fR, K.faint)
    dr(`${fd(new Date(), 'MMMM yyyy')}  |  Page ${pn}/5`, PH - 24, 6, fR, K.faint)
    y = PH - 52
  }

  // Page footer
  function ft() {
    hl(FT - 4, K.divider)
    dt('ELITE PERFORMANCE DOSSIER', ML, 26, 5, fB, K.acc)
    dc(`${fd(new Date(), 'MMMM yyyy')}  |  Report ${rid}  |  Page ${pn} of 5`, 26, 5, fR, K.faint)
    dr('PROGRESS COMPANION', 26, 5, fB, K.muted)
  }

  // ═══════════════════════════════════════════════════════
  // BUILD DOSSIER
  // ═══════════════════════════════════════════════════════
  const dossier = buildPerformanceDossier({
    recentWorkouts: data.recentWorkoutsTyped, allWorkouts: data.allWorkoutsTyped,
    totalWorkoutDuration: data.totalWorkoutDuration, totalWorkoutCalories: data.totalWorkoutCalories,
    totalVolume: data.totalVolume, totalReps: data.totalReps, avgHeartRate: data.avgHeartRate,
    activityBreakdown: data.activityBreakdown, currentStreak: data.currentStreak,
    workouts90d: data.workouts90d, totalCal90d: data.totalCal90d, avgCalories: data.avgCalories,
    avgProtein: data.avgProtein, avgCarbs: data.avgCarbs, avgFat: data.avgFat,
    avgHydration: data.avgHydration, safeAvgSteps: data.safeAvgSteps, recentFood: data.recentFood,
    dailyTargets: data.dailyTargets, weights: data.weights, bodyFats: data.bodyFats,
    muscleMasses: data.muscleMasses, latestWeight: data.latestWeight, latestBF: data.latestBF,
    latestMM: data.latestMM, oldestWeight: data.oldestWeight, weightChange: data.weightChange,
    bmi: data.bmi, measurements: data.measurements, measurementGroups: data.measurementGroups,
    sleep: data.sleep, avgSleepDuration: data.avgSleepDuration, avgSleepScore: data.avgSleepScore,
    userProfile: data.up, goals: data.activeGoals,
  })
  const name = data.p?.name || user.user_metadata?.name || 'Athlete'
  const { scores: Sc, alerts, transformationPhases: phases, nonNegotiables, priorityStack } = dossier
  const dateStr = fd(new Date(), 'MMMM d, yyyy')
  const rid = Date.now().toString(36).toUpperCase().slice(-8)
  const gsc = Sc.global.score
  const gcl = sc(Sc.global.status)

  // ═══════════════════════════════════════════════════════
  // PAGE 1 — AI PERFORMANCE OVERVIEW
  // ═══════════════════════════════════════════════════════
  np()
  hdr('AI PERFORMANCE OVERVIEW')

  // Name + Date block
  dc(san(name).toUpperCase(), y - 2, 18, fB, K.txt)
  y -= 22
  dc(`${dateStr}  |  Report ${rid}`, y, 7, fR, K.muted)
  y -= 22

  // ── 1.2 AI PERFORMANCE VERDICT ──────────────────────
  rct(ML, y, CW, 72, sb(Sc.global.status))
  pg.drawRectangle({ x: ML, y: y, width: CW, height: 2, color: gcl })

  // Big score
  const gStr = `${gsc}`
  dt(gStr, ML + 22, y - 46, 44, fB, gcl)
  dt('/100', ML + 22 + fB.widthOfTextAtSize(gStr, 44) + 3, y - 28, 10, fB, K.muted)
  dt(san(Sc.global.status), ML + 22, y - 14, 9, fB, gcl)

  // Right: identity + adaptation
  const rx = ML + CW - 180
  dt('CLASSIFICATION', rx, y - 12, 5, fB, K.muted)
  dt(san(Sc.identity), rx, y - 24, 11, fB, gcl)
  const adC = dossier.adaptationStatus === 'OPTIMIZED' ? K.acc : dossier.adaptationStatus === 'PARTIAL' ? K.gold : K.red
  dt('ADAPTATION', rx, y - 38, 5, fB, K.muted)
  dt(san(dossier.adaptationStatus), rx, y - 50, 11, fB, adC)

  if (data.currentStreak > 0) {
    dt('STREAK', ML + CW - 180, y - 62, 5, fB, K.muted)
    dt(`${data.currentStreak} DAYS`, ML + CW - 180, y - 70, 7, fB, K.acc)
  }
  y -= 82

  // Domain mini scores
  const dW2 = (CW - 12) / 4
  const ds = [
    { l: 'TRAINING', s: Sc.training, w: 0.30 },
    { l: 'NUTRITION', s: Sc.nutrition, w: 0.30 },
    { l: 'RECOVERY', s: Sc.recovery, w: 0.20 },
    { l: 'CONSISTENCY', s: Sc.consistency, w: 0.20 },
  ]
  ds.forEach((d, i) => {
    const dx = ML + i * (dW2 + 4), cl = sc(d.s.status)
    rct(dx, y, dW2, 44, K.page)
    pg.drawRectangle({ x: dx, y: y, width: dW2, height: 1.5, color: cl })
    dt(d.l, dx + 8, y - 12, 5, fB, K.muted)
    dt(`${d.s.score}`, dx + 8, y - 32, 18, fB, cl)
    dt(`${d.w * 100}%`, dx + dW2 - 8 - fR.widthOfTextAtSize(`${d.w * 100}%`, 5.5), y - 12, 5.5, fR, K.faint)
    bar(dx + 8, y - 40, dW2 - 16, d.s.score, cl)
  })
  y -= 54

  // ── 1.3 AI DIAGNOSIS ────────────────────────────────
  sec('AI DIAGNOSIS')
  pg.drawRectangle({ x: ML, y: y, width: CW, height: 1.5, color: K.acc })
  y -= 8
  y = pr(dossier.globalInsight, y, CW - 20, 8)
  y -= 10

  // ── 1.4 SYSTEM ALERTS ──────────────────────────────
  if (alerts.length > 0) {
    sec('SYSTEM ALERTS', K.red)
    alerts.slice(0, 5).forEach(a => {
      S('a1', () => {
        need(20)
        const c = a.severity === 'CRITICAL' ? K.red : K.gold
        pg.drawCircle({ x: ML + 14, y: y + 2, size: 2, color: c })
        dt(san(a.severity), ML + 20, y, 7, fB, c)
        y -= 11
        y = pr(a.message, y, CW - 30, 7)
        y -= 6
      })
    })
  }

  // ── 1.5 ATHLETE PROFILE ────────────────────────────
  const pp: string[] = []
  if (data.up?.birth_date) { const age = Math.floor((Date.now() - new Date(data.up.birth_date).getTime()) / (365.25 * 86400000)); if (age > 0) pp.push(`Age ${age}`) }
  if (data.up?.height_cm) pp.push(`${data.up.height_cm} cm`)
  if (data.latestWeight) pp.push(`${data.latestWeight.value} ${data.latestWeight.unit}`)
  if (data.latestBF) pp.push(`${data.latestBF.value}% BF`)
  if (data.bmi) pp.push(`BMI ${data.bmi}`)
  if (data.up?.primary_goal) pp.push(data.up.primary_goal.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()))
  if (data.up?.fitness_level) pp.push(data.up.fitness_level.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()))
  if (pp.length) {
    sec('ATHLETE PROFILE')
    dc(pp.join('   |   '), y, 7, fR, K.body)
    y -= 14
  }

  // ── 1.6 CURRENT STATE ANALYSIS ─────────────────────
  sec('CURRENT STATE ANALYSIS')
  const csa: [string, string, any][] = [
    ['Effective Sessions', `${dossier.effectiveSessionCount} / ${data.recentWorkoutsTyped.length}`, K.txt],
    ['Useless Sessions', dossier.uselessWorkouts > 0 ? `${dossier.uselessWorkouts} sessions` : 'None', dossier.uselessWorkouts > 0 ? K.gold : K.acc],
    ['Frequency', `${dossier.sessionsPerWeek.toFixed(1)} sessions/week`, K.txt],
    ['Avg Duration', `${dossier.avgEffectiveDuration} min`, K.txt],
    ['Total Volume', vn(data.totalVolume, ' kg'), K.txt],
    ['Calorie Intake', dossier.calPctOfTarget > 0 ? `${data.avgCalories} kcal (${dossier.calPctOfTarget}%)` : 'N/A', K.txt],
    ['Protein Intake', dossier.proPctOfTarget > 0 ? `${data.avgProtein}g (${dossier.proPctOfTarget}%)` : 'N/A', K.txt],
    ['Sleep', dossier.sleepHoursAvg ? `${dossier.sleepHoursAvg}h/night` : 'N/A', K.txt],
    ['Fatigue', san(dossier.fatigueEstimation), dossier.fatigueEstimation === 'LOW' ? K.acc : dossier.fatigueEstimation === 'CRITICAL' ? K.red : K.gold],
  ]
  csa.forEach(([l, v, c]) => row(l, v, c))
  y -= 6

  // ── 1.7 TREND SNAPSHOT ─────────────────────────────
  sec('TREND SNAPSHOT')
  const tr = dossier.currentTrends
  y = pr(`Weight: ${tr.weight}`, y, CW - 20, 7.5); y -= 4
  y = pr(`Training: ${tr.training}`, y, CW - 20, 7.5); y -= 4
  y = pr(`Consistency: ${tr.consistency}`, y, CW - 20, 7.5); y -= 6

  // ── 1.8 SYSTEM INTERPRETATION ──────────────────────
  sec('SYSTEM INTERPRETATION')
  y = pr(dossier.systemInterpretation, y, CW - 20, 8)
  y -= 10

  // ── 1.9 PREDICTIVE OUTLOOK ─────────────────────────
  sec('PREDICTIVE OUTLOOK')
  const fw = (CW - 10) / 2, fh = 64
  rct(ML, y, fw, fh, K.page)
  pg.drawRectangle({ x: ML, y: y, width: fw, height: 1.5, color: K.red })
  dt('IF UNCHANGED', ML + 10, y - 14, 6.5, fB, K.red)
  let fy = y - 26
  dossier.projectionIfUnchanged.slice(0, 3).forEach(p => { fy = wl(pg, p, ML + 10, fy, fw - 20, 6.5, fR, K.body, 9) })
  const fx = ML + fw + 10
  rct(fx, y, fw, fh, K.page)
  pg.drawRectangle({ x: fx, y: y, width: fw, height: 1.5, color: K.acc })
  dt('IF OPTIMIZED', fx + 10, y - 14, 6.5, fB, K.acc)
  fy = y - 26
  dossier.projectionIfOptimized.slice(0, 3).forEach(p => { fy = wl(pg, p, fx + 10, fy, fw - 20, 6.5, fR, K.body, 9) })
  y -= fh + 12

  // ── 1.10 ACTION PROTOCOL ───────────────────────────
  sec('ACTION PROTOCOL')
  const ap = Sc.training.score <= Sc.nutrition.score ? dossier.trainingProtocol : dossier.nutritionProtocol
  ap.slice(0, 4).forEach((s, i) => { S('p1', () => { need(16); y = blt(i + 1, s, y - 2); y -= 5 }) })

  ft()

  // ═══════════════════════════════════════════════════════
  // PAGE 2 — TRAINING ANALYSIS
  // ═══════════════════════════════════════════════════════
  np()
  hdr('TRAINING ANALYSIS')

  // Score hero
  const tCl = sc(Sc.training.status)
  rct(ML, y, CW, 52, sb(Sc.training.status))
  pg.drawRectangle({ x: ML, y: y, width: CW, height: 2.5, color: tCl })
  dt(`${Sc.training.score}`, ML + 22, y - 36, 30, fB, tCl)
  dt('/100', ML + 22 + fB.widthOfTextAtSize(`${Sc.training.score}`, 30) + 3, y - 24, 9, fB, K.muted)
  dt(san(Sc.training.status), ML + 22, y - 14, 9, fB, tCl)
  dr('Training Score', y - 36, 7, fI, K.muted)
  y -= 62

  // 2.2 Workload Diagnosis
  sec('WORKLOAD DIAGNOSIS')
  pg.drawRectangle({ x: ML, y: y, width: CW, height: 1.5, color: K.slate })
  y -= 8
  y = wl(pg, dossier.trainingDiagnosis, ML + 8, y, CW - 20, 8, fI, K.body, 11.5)
  y -= 10

  // 2.3 Training Alerts
  const tA = alerts.filter(a => a.message.toLowerCase().includes('training') || a.message.toLowerCase().includes('session') || a.message.toLowerCase().includes('workout') || a.message.toLowerCase().includes('frequency'))
  if (tA.length) { sec('TRAINING ALERTS', K.red); tA.slice(0, 3).forEach(a => { S('ta', () => { need(18); const c = a.severity === 'CRITICAL' ? K.red : K.gold; dt(san(a.severity), ML + 8, y, 7, fB, c); y -= 10; y = pr(a.message, y, CW - 20, 7); y -= 5 }) }) }

  // 2.4 Training Load Summary
  sec('TRAINING LOAD SUMMARY')
  const tR: [string, string][] = [
    ['Effective Sessions', `${dossier.effectiveSessionCount} / ${data.recentWorkoutsTyped.length}`],
    ['Useless Sessions (<10 min)', `${dossier.uselessWorkouts}`],
    ['Frequency', `${dossier.sessionsPerWeek.toFixed(1)}/week`],
    ['Avg Effective Duration', `${dossier.avgEffectiveDuration} min`],
    ['Total Duration (30d)', `${vn(data.totalWorkoutDuration)} min`],
    ['Calories Burned', `${vn(Math.round(data.totalWorkoutCalories))} kcal`],
    ['Total Volume', `${vn(data.totalVolume)} kg`],
    ['Avg Heart Rate', data.avgHeartRate ? `${data.avgHeartRate} bpm` : 'N/A'],
    ['Session Quality', `${dossier.sessionQualityScore}/100`],
    ['Rest Days', `${dossier.restDaysCount} / 30`],
  ]
  tR.forEach(([l, v]) => row(l, v))
  y -= 6

  // 2.5 Activity Breakdown
  if (Object.keys(data.activityBreakdown).length > 0) {
    sec('ACTIVITY BREAKDOWN')
    Object.entries(data.activityBreakdown).sort(([, a], [, b]) => b - a).slice(0, 6).forEach(([type, count]) => {
      S('ab', () => {
        need(14); const pct = Math.round((count / Math.max(data.recentWorkoutsTyped.length, 1)) * 100)
        const label = type.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())
        dt(san(label), ML + 8, y, 7, fR, K.body)
        bar(ML + 110, y + 1, CW - 160, pct, K.slate)
        dr(`${pct}%`, y, 7, fB, K.muted)
        y -= 12
      })
    })
    y -= 4
  }

  // 2.6 Session Quality
  sec('SESSION QUALITY ANALYSIS')
  y = pr(`Session quality score: ${dossier.sessionQualityScore}/100. Composite measurement of duration adequacy (40%), frequency adherence (30%), and volume accumulation (30%).`, y, CW - 20, 7.5)
  y -= 6

  // 2.7 Consistency
  sec('CONSISTENCY PATTERN')
  y = pr(`Active streak: ${data.currentStreak} days. Workout frequency: ${dossier.sessionsPerWeek.toFixed(1)} sessions/week across ${dossier.workoutDaysCount} active days.`, y, CW - 20, 7.5)
  y -= 6

  // 2.8 Gap Analysis
  sec('TRAINING GAP ANALYSIS')
  y = pr(dossier.trainingGapAnalysis, y, CW - 20, 7.5)
  y -= 6

  // 2.9 Outcome Forecast
  sec('OUTCOME FORECAST')
  const tP = dossier.trainingInsights.slice(0, 2)
  const tO = dossier.projectionIfOptimized.filter(p => p.toLowerCase().includes('strength') || p.toLowerCase().includes('muscle') || p.toLowerCase().includes('volume')).slice(0, 2)
  if (tP.length) { dt('Current trajectory:', ML + 8, y, 7, fB, K.muted); y -= 10; tP.forEach(p => { y = pr(p, y, CW - 20, 7); y -= 3 }) }
  if (tO.length) { y -= 3; dt('Optimized trajectory:', ML + 8, y, 7, fB, K.acc); y -= 10; tO.forEach(p => { y = pr(p, y, CW - 20, 7); y -= 3 }) }
  y -= 6

  // 2.10 Training Protocol
  sec('TRAINING PROTOCOL')
  dossier.trainingProtocol.slice(0, 5).forEach((s, i) => { S('tp', () => { need(16); y = blt(i + 1, s, y - 2); y -= 5 }) })

  ft()

  // ═══════════════════════════════════════════════════════
  // PAGE 3 — NUTRITION ANALYSIS
  // ═══════════════════════════════════════════════════════
  np()
  hdr('NUTRITION ANALYSIS')

  const nCl = sc(Sc.nutrition.status)
  rct(ML, y, CW, 52, sb(Sc.nutrition.status))
  pg.drawRectangle({ x: ML, y: y, width: CW, height: 2.5, color: nCl })
  dt(`${Sc.nutrition.score}`, ML + 22, y - 36, 30, fB, nCl)
  dt('/100', ML + 22 + fB.widthOfTextAtSize(`${Sc.nutrition.score}`, 30) + 3, y - 24, 9, fB, K.muted)
  dt(san(Sc.nutrition.status), ML + 22, y - 14, 9, fB, nCl)
  dr('Nutrition Score', y - 36, 7, fI, K.muted)
  y -= 62

  // 3.2 Metabolic Diagnosis
  sec('METABOLIC DIAGNOSIS')
  y = pr(dossier.metabolicDiagnosis, y, CW - 20, 8)
  y -= 8

  // 3.3 Nutrition Alerts
  const nA = alerts.filter(a => a.message.toLowerCase().includes('calori') || a.message.toLowerCase().includes('protein') || a.message.toLowerCase().includes('hydrat') || a.message.toLowerCase().includes('meal'))
  if (nA.length) { sec('NUTRITION ALERTS', K.red); nA.slice(0, 3).forEach(a => { S('na', () => { need(18); const c = a.severity === 'CRITICAL' ? K.red : K.gold; dt(san(a.severity), ML + 8, y, 7, fB, c); y -= 10; y = pr(a.message, y, CW - 20, 7); y -= 5 }) }) }

  // 3.4 Energy Balance
  sec('ENERGY BALANCE')
  const ebR: [string, string, number | null][] = [
    ['BMR', `${dossier.estimatedBMR} kcal/day`, null],
    ['TDEE', `${dossier.estimatedTDEE} kcal/day`, null],
    ['Target Intake', `${dossier.estimatedCalorieTarget} kcal/day`, null],
    ['Actual Intake', data.avgCalories > 0 ? `${data.avgCalories} kcal` : 'N/A', data.avgCalories > 0 ? dossier.calPctOfTarget : null],
  ]
  ebR.forEach(([l, v, pct]) => {
    y -= 10.5; dt(l, ML + 8, y, 7, fR, K.muted); dt(v, ML + 130, y, 7, fB, K.txt)
    if (pct !== null && pct > 0) { const c = (pct >= 80 && pct <= 120) ? K.acc : pct > 120 ? K.gold : K.red; bar(ML + 240, y + 1, CW - 280, pct, c) }
  })
  y -= 8

  // 3.5 Macro Analysis
  sec('MACRO ANALYSIS')
  const mR: [string, string, number | null][] = [
    ['Protein', data.avgProtein > 0 ? `${data.avgProtein}g / ${dossier.estimatedProteinTarget}g` : 'N/A', data.avgProtein > 0 ? dossier.proPctOfTarget : null],
    ['Carbs', data.avgCarbs > 0 ? `${data.avgCarbs}g` : 'N/A', null],
    ['Fat', data.avgFat > 0 ? `${data.avgFat}g` : 'N/A', null],
    ['Protein Efficiency', `${dossier.proteinEfficiency}%`, dossier.proteinEfficiency],
  ]
  mR.forEach(([l, v, pct]) => {
    y -= 10.5; dt(l, ML + 8, y, 7, fR, K.muted); dt(v, ML + 130, y, 7, fB, K.txt)
    if (pct !== null && pct > 0) { const c = pct >= 80 ? K.acc : pct > 50 ? K.gold : K.red; bar(ML + 240, y + 1, CW - 280, pct, c) }
  })
  y -= 8

  // 3.7 Hydration + 3.8 Diet Pattern
  sec('HYDRATION & DIET PATTERN')
  y = pr(data.avgHydration > 0 ? `Hydration: ${data.avgHydration} ml/day average.` : 'Hydration data not available.', y, CW - 20, 7.5)
  y -= 4
  y = pr(dossier.dietPatternInsight, y, CW - 20, 7.5)
  y -= 6

  // 3.9 Nutrition Gap
  sec('NUTRITION GAP ANALYSIS')
  y = pr(dossier.nutritionGapAnalysis, y, CW - 20, 7.5)
  y -= 6

  // 3.10 Outcome Forecast
  sec('OUTCOME FORECAST')
  const nP = dossier.projectionIfOptimized.filter(p => p.toLowerCase().includes('nutrition') || p.toLowerCase().includes('recovery') || p.toLowerCase().includes('energy') || p.toLowerCase().includes('muscle')).slice(0, 3)
  if (nP.length) nP.forEach(p => { y = pr(p, y, CW - 20, 7); y -= 3 })
  else y = pr(dossier.nutritionDiagnosis, y, CW - 20, 7.5)
  y -= 6

  // 3.11 Nutrition Protocol
  sec('NUTRITION PROTOCOL')
  dossier.nutritionProtocol.slice(0, 5).forEach((s, i) => { S('np', () => { need(16); y = blt(i + 1, s, y - 2); y -= 5 }) })

  ft()

  // ═══════════════════════════════════════════════════════
  // PAGE 4 — BODY & RECOVERY
  // ═══════════════════════════════════════════════════════
  np()
  hdr('BODY & RECOVERY')

  const rCl = sc(Sc.recovery.status)
  rct(ML, y, CW, 52, sb(Sc.recovery.status))
  pg.drawRectangle({ x: ML, y: y, width: CW, height: 2.5, color: rCl })
  dt(`${Sc.recovery.score}`, ML + 22, y - 36, 30, fB, rCl)
  dt('/100', ML + 22 + fB.widthOfTextAtSize(`${Sc.recovery.score}`, 30) + 3, y - 24, 9, fB, K.muted)
  dt(san(Sc.recovery.status), ML + 22, y - 14, 9, fB, rCl)
  dr('Recovery Score', y - 36, 7, fI, K.muted)
  y -= 62

  // 4.2 Recovery Diagnosis
  sec('RECOVERY DIAGNOSIS')
  y = pr(dossier.recoveryDiagnosis, y, CW - 20, 8)
  y -= 8

  // 4.3 Recovery Alerts
  const rA = alerts.filter(a => a.message.toLowerCase().includes('sleep') || a.message.toLowerCase().includes('recovery') || a.message.toLowerCase().includes('rest'))
  if (rA.length) { sec('RECOVERY ALERTS', K.red); rA.slice(0, 3).forEach(a => { S('ra', () => { need(18); const c = a.severity === 'CRITICAL' ? K.red : K.gold; dt(san(a.severity), ML + 8, y, 7, fB, c); y -= 10; y = pr(a.message, y, CW - 20, 7); y -= 5 }) }) }

  // 4.4 Body Composition
  sec('BODY COMPOSITION ANALYSIS')
  y = pr(dossier.bodyCompositionAnalysis, y, CW - 20, 8)
  y -= 6

  // 4.5 Body Trend
  sec('BODY TREND')
  y = pr(data.weightChange !== null ? `30-day weight change: ${Number(data.weightChange) > 0 ? '+' : ''}${data.weightChange} kg.` : 'Insufficient data to establish weight trend.', y, CW - 20, 7.5)
  y -= 6

  // 4.6 Adaptation Capacity
  sec('ADAPTATION CAPACITY')
  y = pr(dossier.adaptationCapacity, y, CW - 20, 7.5)
  y -= 6

  // 4.7 Fatigue Estimation
  sec('FATIGUE ESTIMATION')
  const fC = dossier.fatigueEstimation === 'CRITICAL' ? K.red : dossier.fatigueEstimation === 'HIGH' ? K.gold : dossier.fatigueEstimation === 'MODERATE' ? K.gold : K.acc
  dt(san(dossier.fatigueEstimation), ML + 8, y, 8, fB, fC)
  y -= 12
  y = pr(dossier.fatigueExplanation, y, CW - 20, 7.5)
  y -= 6

  // 4.8 Sleep Intelligence
  sec('SLEEP INTELLIGENCE')
  y = pr(dossier.sleepIntelligence, y, CW - 20, 7.5)
  y -= 6

  // 4.9 Recovery Gap
  sec('RECOVERY GAP ANALYSIS')
  y = pr(dossier.recoveryGapAnalysis, y, CW - 20, 7.5)
  y -= 6

  // 4.10 Physiological Risks
  if (dossier.physiologicalRisks.length > 0) {
    sec('PHYSIOLOGICAL RISKS', K.red)
    dossier.physiologicalRisks.slice(0, 4).forEach(r => { S('rk', () => { need(16); y = pr(r, y, CW - 20, 7); y -= 6 }) })
    y -= 2
  }

  // 4.11 Recovery Forecast
  sec('RECOVERY FORECAST')
  const rP = dossier.projectionIfOptimized.filter(p => p.toLowerCase().includes('recover') || p.toLowerCase().includes('sleep')).slice(0, 2)
  if (rP.length) rP.forEach(p => { y = pr(p, y, CW - 20, 7); y -= 3 })
  else y = pr('Optimize sleep to 7-9h/night with consistent schedule.', y, CW - 20, 7.5)
  y -= 6

  // 4.12 Recovery Protocol
  sec('RECOVERY PROTOCOL')
  dossier.recoveryProtocol.slice(0, 4).forEach((s, i) => { S('rp', () => { need(16); y = blt(i + 1, s, y - 2); y -= 5 }) })

  ft()

  // ═══════════════════════════════════════════════════════
  // PAGE 5 — FINAL VERDICT & EXECUTION
  // ═══════════════════════════════════════════════════════
  np()
  hdr('FINAL VERDICT & EXECUTION')

  // 5.1 Overall Score + 5.2 Identity
  rct(ML, y, CW, 58, K.headerBg)
  pg.drawRectangle({ x: ML, y: y, width: CW, height: 2.5, color: gcl })
  dt(`${gsc}`, ML + 22, y - 40, 36, fB, gcl)
  dt('/100', ML + 22 + fB.widthOfTextAtSize(`${gsc}`, 36) + 3, y - 28, 9, fB, K.faint)
  const ix = ML + 22 + fB.widthOfTextAtSize(`${gsc}`, 36) + fB.widthOfTextAtSize('/100', 9) + 20
  dt(san(Sc.identity), ix, y - 38, 10, fB, gcl)
  dt(san(dossier.adaptationStatus), ix, y - 22, 8, fB, adC)
  dr('Overall Performance', y - 32, 7, fI, K.faint)
  y -= 70

  // 5.3 Final AI Verdict
  sec('FINAL AI VERDICT')
  y = pr(dossier.globalInsight, y, CW - 20, 8)
  y -= 8

  // 5.4 Primary Bottleneck
  sec('PRIMARY BOTTLENECK', K.gold)
  pg.drawRectangle({ x: ML, y: y, width: CW, height: 1.5, color: K.gold })
  y -= 8
  dt(san(dossier.primaryBottleneck), ML + 8, y, 9, fB, K.gold)
  y -= 14
  y = pr(dossier.bottleneckExplanation, y, CW - 20, 7.5)
  y -= 6

  // 5.5 Priority Stack
  sec('PRIORITY STACK')
  priorityStack.slice(0, 4).forEach((p, i) => { S('ps', () => { y -= 10; dt(`${i + 1}.`, ML + 8, y, 7.5, fB, K.acc); const nw = fB.widthOfTextAtSize(`${i + 1}.`, 7.5); dt(san(p), ML + 8 + nw + 5, y, 7.5, fB, K.txt); y -= 4 }) })
  y -= 4

  // 5.6 Transformation Path
  if (phases.length > 0) {
    sec('TRANSFORMATION PATH')
    phases.forEach((phase: any, i: number) => {
      S('ph', () => {
        need(34); y -= 2
        rct(ML, y, CW, 26, K.headerBg2)
        pg.drawRectangle({ x: ML, y: y, width: CW, height: 1.5, color: K.acc })
        dt(`Phase ${i + 1}: ${san(phase.phase)}`, ML + 10, y - 12, 8, fB, K.page)
        dt(san(phase.duration), ML + CW - 10 - fI.widthOfTextAtSize(san(phase.duration), 7), y - 12, 7, fI, K.faint)
        y -= 22
        y = pr(`Focus: ${phase.focus}`, y, CW - 20, 7.5)
        y -= 5
      })
    })
    y -= 2
  }

  // 5.7 30-60 Day Projection
  sec('30-60 DAY PROJECTION')
  const prj = [...dossier.projectionIfOptimized.slice(0, 3)]
  if (prj.length) prj.forEach(p => { y = pr(p, y, CW - 20, 7.5); y -= 3 })
  else y = pr('Optimize all domains to achieve measurable progress within 60 days.', y, CW - 20, 7.5)
  y -= 6

  // 5.8 Execution Contract
  if (nonNegotiables.length > 0) {
    sec('EXECUTION CONTRACT')
    const nnH = nonNegotiables.length * 13 + 8
    rct(ML, y, CW, nnH, K.headerBg)
    pg.drawRectangle({ x: ML, y: y, width: CW, height: 1.5, color: K.red })
    nonNegotiables.forEach((item: string, i: number) => { dt(`${i + 1}.  ${san(item)}`, ML + 10, y - 6 - i * 13, 7.5, fB, K.page) })
    y -= nnH + 8
  }

  // ── 5.9 Shareable Performance Card ──────────────────
  need(180)
  y -= 10
  const cW = CW, cH = 120, cX = ML, cY = y
  rct(cX, y, cW, cH, K.headerBg)
  pg.drawRectangle({ x: cX, y: y, width: cW, height: 2, color: K.acc })
  dt('PROGRESS COMPANION', cX + 12, cY - 14, 6, fB, K.acc)
  dr('Performance Report', cY - 14, 6, fI, K.faint)
  dt(san(name), cX + 12, cY - 30, 11, fB, K.page)
  dt(dateStr, cX + 12, cY - 42, 6.5, fR, K.faint)
  dt(`${gsc}`, cX + 12, cY - 66, 32, fB, gcl)
  dt('/100', cX + 16 + fB.widthOfTextAtSize(`${gsc}`, 32), cY - 56, 7, fB, K.faint)
  dt(san(Sc.identity), cX + 12, cY - 80, 8, fB, gcl)
  const mW3 = (cW - 42) / 4
  const mD = [
    { l: 'TRN', s: Sc.training.score, c: sc(Sc.training.status) },
    { l: 'NUT', s: Sc.nutrition.score, c: sc(Sc.nutrition.status) },
    { l: 'REC', s: Sc.recovery.score, c: sc(Sc.recovery.status) },
    { l: 'CON', s: Sc.consistency.score, c: sc(Sc.consistency.status) },
  ]
  mD.forEach((d, i) => {
    const dx = cX + 12 + i * (mW3 + 6), dy = cY - 100
    dt(d.l, dx, dy, 5, fB, K.faint)
    dt(`${d.s}`, dx, dy - 13, 13, fB, d.c)
  })
  y -= cH + 12

  // 5.10 Final AI Directive
  sec('FINAL AI DIRECTIVE')
  y = pr(dossier.finalDirective, y, CW - 20, 8)
  y -= 14

  // Disclaimer
  hl(y); y -= 16
  dc('Generated by Progress Companion', y, 6.5, fI, K.muted)
  dc('This report is based on tracked data and AI analysis. Consult a professional for medical advice.', y - 10, 5.5, fR, K.muted)

  ft()

  // PDF warnings — non-critical
  return doc.save()
}

// ═══════════════════════════════════════════════════════════
// GET handler
// ═══════════════════════════════════════════════════════════
export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth()
    const supabase = await createServerClient()

    const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    const { data: up } = await supabase.from('user_profiles').select('*').eq('user_id', user.id).single()

    const [goalsRes, weightsRes, bfRes, mmRes, measRes, workoutsRes, allWRes, foodRes, hydRes, stepsRes, sleepRes, targetsRes, suppRes] = await Promise.all([
      supabase.from('goals' as any).select('*').eq('user_id', user.id).eq('is_active', true),
      supabase.from('weight_logs').select('*').eq('user_id', user.id).order('date', { ascending: false }).limit(60),
      supabase.from('body_fat_logs').select('*').eq('user_id', user.id).order('date', { ascending: false }).limit(30),
      supabase.from('muscle_mass_logs').select('*').eq('user_id', user.id).order('date', { ascending: false }).limit(10),
      supabase.from('measurements').select('*').eq('user_id', user.id).order('date', { ascending: false }).limit(60),
      supabase.from('workouts').select('*').eq('user_id', user.id).gte('start_time', new Date(Date.now() - 30 * 86400000).toISOString()).order('start_time', { ascending: false }).limit(60),
      supabase.from('workouts').select('*').eq('user_id', user.id).order('start_time', { ascending: false }).limit(120),
      supabase.from('food_logs').select('*').eq('user_id', user.id).gte('date', new Date(Date.now() - 30 * 86400000).toISOString()).order('date', { ascending: false }).limit(90),
      supabase.from('hydration_logs').select('*').eq('user_id', user.id).gte('date', new Date(Date.now() - 30 * 86400000).toISOString()).order('date', { ascending: false }).limit(30),
      supabase.from('step_logs').select('*').eq('user_id', user.id).gte('date', new Date(Date.now() - 30 * 86400000).toISOString()).order('date', { ascending: false }).limit(30),
      supabase.from('sleep_logs').select('*').eq('user_id', user.id).order('date', { ascending: false }).limit(30),
      supabase.from('daily_targets').select('*').eq('user_id', user.id).single(),
      supabase.from('supplements' as any).select('*').eq('user_id', user.id).eq('is_active', true),
    ])

    const weights = weightsRes.data || []
    const bodyFats = bfRes.data || []
    const muscleMasses = mmRes.data || []
    const measurements = measRes.data || []
    const recentWorkoutsTyped = (workoutsRes.data || []).map((w: any) => ({ ...w, duration_minutes: w.duration_minutes || (w.active_duration ? Math.round(w.active_duration / 60) : null) }))
    const allWorkoutsTyped = (allWRes.data || []).map((w: any) => ({ ...w, duration_minutes: w.duration_minutes || (w.active_duration ? Math.round(w.active_duration / 60) : null) }))
    const sleep = sleepRes.data || []
    const hydration = hydRes.data || []
    const steps = stepsRes.data || []
    const recentFood = foodRes.data || []
    const dailyTargets = targetsRes.data
    const supplements = suppRes.data || []

    const totalWorkoutDuration = recentWorkoutsTyped.reduce((s: number, w: any) => s + (w.duration_minutes || 0), 0)
    const totalWorkoutCalories = recentWorkoutsTyped.reduce((s: number, w: any) => s + (w.calories_burned || 0), 0)
    const totalVolume = recentWorkoutsTyped.reduce((s: number, w: any) => s + (w.total_volume || 0), 0)
    const totalReps = recentWorkoutsTyped.reduce((s: number, w: any) => s + (w.total_reps || 0), 0)
    const hrReadings = recentWorkoutsTyped.map((w: any) => w.avg_heart_rate).filter(Boolean) as number[]
    const avgHeartRate = hrReadings.length > 0 ? Math.round(hrReadings.reduce((a: number, b: number) => a + b, 0) / hrReadings.length) : null

    const activityBreakdown: Record<string, number> = {}
    recentWorkoutsTyped.forEach((w: any) => { const t = w.workout_type || 'OTHER'; activityBreakdown[t] = (activityBreakdown[t] || 0) + 1 })
    const currentStreak = (p as any)?.current_streak || 0

    const cutoff90 = new Date(Date.now() - 90 * 86400000).toISOString()
    const { data: w90 } = await supabase.from('workouts').select('calories_burned').eq('user_id', user.id).gte('start_time', cutoff90)
    const workouts90d = w90?.length || 0
    const totalCal90d = (w90 || []).reduce((s: number, w: any) => s + (w.calories_burned || 0), 0)

    const avgCalories = recentFood.length > 0 ? Math.round(recentFood.reduce((s: number, f: any) => s + (f.calories || 0), 0) / Math.max(recentFood.length, 1)) : 0
    const avgProtein = recentFood.length > 0 ? Math.round(recentFood.reduce((s: number, f: any) => s + (f.protein || 0), 0) / Math.max(recentFood.length, 1)) : 0
    const avgCarbs = recentFood.length > 0 ? Math.round(recentFood.reduce((s: number, f: any) => s + (f.carbs || 0), 0) / Math.max(recentFood.length, 1)) : 0
    const avgFat = recentFood.length > 0 ? Math.round(recentFood.reduce((s: number, f: any) => s + (f.fat || 0), 0) / Math.max(recentFood.length, 1)) : 0
    const avgHydration = hydration.length > 0 ? Math.round(hydration.reduce((s: number, h: any) => s + (h.amount_ml || 0), 0) / Math.max(hydration.length, 1)) : 0
    const safeAvgSteps = steps.length > 0 ? Math.round(steps.reduce((s: number, st: any) => s + (st.steps || 0), 0) / Math.max(steps.length, 1)) : 0
    const avgSleepDuration = sleep.length > 0 ? Math.round(sleep.reduce((s: number, sl: any) => s + (sl.duration_minutes || 0), 0) / Math.max(sleep.length, 1)) : null
    const avgSleepScore = sleep.length > 0 ? Math.round(sleep.filter((sl: any) => sl.quality_score != null).reduce((s: number, sl: any) => s + sl.quality_score, 0) / Math.max(sleep.filter((sl: any) => sl.quality_score != null).length, 1)) : null

    const measurementGroups: Record<string, any[]> = {}
    measurements.forEach((m: any) => { const t = m.measurement_type || 'Other'; if (!measurementGroups[t]) measurementGroups[t] = []; measurementGroups[t].push(m) })

    const latestWeight = weights[0] || null
    const latestBF = bodyFats[0] || null
    const latestMM = muscleMasses[0] || null
    const oldestWeight = weights[weights.length - 1] || null
    const weightChange = latestWeight && oldestWeight ? ((latestWeight as any).value - (oldestWeight as any).value).toFixed(1) : null

    const bmi = (() => { const w = (latestWeight as any)?.value; const h = (up as any)?.height_cm; if (!w || !h) return null; return (w / ((h / 100) ** 2)).toFixed(1) })()

    const pdfBytes = await buildPdf({ p, up, activeGoals: goalsRes.data || [], weights, bodyFats, muscleMasses, measurements, recentWorkoutsTyped, allWorkoutsTyped, recentFood, hydration, steps, sleep, dailyTargets, supplements, latestWeight, latestBF, latestMM, oldestWeight, weightChange, bmi, totalWorkoutDuration, totalWorkoutCalories, totalVolume, totalReps, avgHeartRate, activityBreakdown, currentStreak, workouts90d, totalCal90d, avgCalories, avgProtein, avgCarbs, avgFat, avgHydration, safeAvgSteps, avgSleepDuration, avgSleepScore, measurementGroups }, user)

    return new NextResponse(pdfBytes as unknown as BodyInit, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="elite-performance-dossier-${new Date().toISOString().slice(0, 10)}.pdf"` } })
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    const stack = error instanceof Error ? error.stack : ''
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 })
  }
}
