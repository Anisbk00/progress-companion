import { parseOptions, suggestPlan } from '../src/lib/iron-coach/plan-options.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'
import { format, startOfWeek, addWeeks, subWeeks } from 'date-fns'

function load(file, start, end, env) {
  const source = readFileSync(new URL('../src/' + file, import.meta.url), 'utf8')
  const i = source.indexOf(start)
  const j = source.indexOf(end, i)
  assert.ok(i >= 0 && j > i)
  const js = ts.transpile(source.slice(i, j), { target: ts.ScriptTarget.ES2022 })
  return Function(...Object.keys(env), js + ';return loadPlan')(...Object.values(env))
}

const monday = startOfWeek(new Date(), { weekStartsOn: 1 })
function planner(currentWeekStart, respond) {
  const calls = []
  const state = {}
  const env = { parseOptions, suggestPlan, currentWeekStart, format, startOfWeek, locale: 'en', pending: { current: null },
    t: key => key, useCallback: fn => fn,
    apiFetch: async (url, opts) => {
      calls.push(opts.method)
      return respond(opts, calls.length)
    } }
  for (const key of ['Editing','Suggested','Error','ErrorMessage','ToastMessage','IsRegenerating','IsLoading','Plan','SelectedDayIndex','GenerationSource','AiErrors','RegenerationsRemaining']) {
    env['set' + key] = value => { state[key] = value }
  }
  const run = load('components/iron-coach/weekly-planner.tsx','const loadPlan = useCallback','const handleRegenerate',env)
  return { run, calls, state }
}

test('past weeks are read-only even with no saved plan', async () => {
  const p = planner(subWeeks(monday, 1), () => Response.json({ success: true, plan: null }))
  await p.run()
  assert.deepEqual(p.calls, ['GET'])
  assert.equal(p.state.Error, 'no_history')
  assert.equal(p.state.Plan, null)
})

const plan = { daily_plan: [{ date: '1999-01-01' }, { date: format(new Date(), 'yyyy-MM-dd') }] }
test('planner consumes the last line without a newline and selects local today', async () => {
  const p = planner(monday, () => new Response(JSON.stringify({ type: 'done', success: true, plan })))
  await p.run(false,suggestPlan())
  assert.equal(p.state.SelectedDayIndex, 1)
  assert.deepEqual(p.state.Plan, plan)
  assert.deepEqual(p.calls, ['POST'])
})

test('interrupted plan generation recovers from cache without another generation', async () => {
  const p = planner(monday, opts => opts.method === 'POST'
    ? new Response('{"type":"status"}\n') : Response.json({ success: true, plan }))
  await p.run(false,suggestPlan())
  assert.deepEqual(p.calls, ['POST', 'GET'])
  assert.deepEqual(p.state.Plan, plan)
  assert.equal(p.state.IsLoading, false)
})

test('late responses cannot replace a newer plan', async () => {
  const first = Promise.withResolvers()
  const p = planner(monday, (_, n) => n === 1 ? first.promise : Response.json({ success: true, plan }))
  const old = p.run()
  await p.run()
  first.resolve(Response.json({ success: true, plan: { daily_plan: [{ date: '2000-01-01' }] } }))
  await old
  assert.deepEqual(p.state.Plan, plan)
})

test('progress filters by local week boundaries across New Year and DST', () => {
  const src = readFileSync(new URL('../src/app/api/iron-coach/progress/route.ts', import.meta.url), 'utf8')
  const js = ts.transpile(src.slice(src.indexOf('const from = searchParams'), src.indexOf('let { data: logs')), { target: ts.ScriptTarget.ES2022 })
  const run = Function('searchParams','sb','user','exercise','muscleGroup','offset','limit',js+';return loadWeek()')
  for (const day of ['2025-12-29','2026-03-23','2026-10-19']) {
    const from = new Date(day + 'T00:00:00')
    const until = addWeeks(from, 1)
    const calls = []
    const sb = new Proxy({}, { get: (_, method) => (...args) => { calls.push([method,...args]); return sb } })
    run(new URLSearchParams({from: from.toISOString(), until: until.toISOString()}), sb, {id:'test'}, null, null, 0, 100)
    assert.deepEqual(calls.slice(-2), [['gte','logged_at',from.toISOString()],['lt','logged_at',until.toISOString()]])
  }
})

test('first opening creates a default once and subsequent openings read it',async()=>{
  const suggested = suggestPlan('strength',4,60)
  let body
  const p = planner(monday,(opts,n)=>{
    if(opts.method==='POST') body=JSON.parse(opts.body)
    return Response.json({success:true,plan:n===1?null:plan,suggested,regenerations_remaining:2})
  })
  await p.run()
  assert.deepEqual(p.calls,['GET','POST'])
  assert.deepEqual(body.preferences,suggested)
  assert.equal(body.force_regenerate,false)
  assert.equal(p.state.Editing,false)
  assert.deepEqual(p.state.Plan,plan)
  await p.run()
  assert.deepEqual(p.calls,['GET','POST','GET'])
  assert.deepEqual(p.state.Plan,plan)
})

test('failed reads never trigger automatic creation',async()=>{
  const p=planner(monday,()=>Response.json({error:'offline'},{status:503}))
  await p.run()
  assert.deepEqual(p.calls,['GET'])
  assert.equal(p.state.Error,'ai_unavailable')
})

test('regeneration sends selected preferences and preserves the plan after an error',async()=>{
  const preferences = {...suggestPlan(),days:[1,3],diet:'vegan'}
  let body
  const p = planner(monday,opts=>{
    if (opts.method==='GET') return Response.json({success:true,plan})
    body=JSON.parse(opts.body)
    return Response.json({error:'unavailable'},{status:503})
  })
  await p.run()
  await p.run(true,preferences)
  assert.deepEqual(body.preferences,preferences)
  assert.equal(body.force_regenerate,true)
  assert.deepEqual(p.state.Plan,plan)
  assert.ok(p.state.ErrorMessage)
})

test('week rollover keeps the selected schedule without using a generation', async () => {
  const src = readFileSync(new URL('../src/app/api/iron-coach/weekly-planner/route.ts',import.meta.url),'utf8')
  const js = ts.transpile('async function carry(){'+src.slice(src.indexOf('// Reuse the user'),src.indexOf('// Fetch comprehensive user data',src.indexOf('// Reuse the user')))+'}',{target:ts.ScriptTarget.ES2022})
  const run = Function('sb','user','NextResponse','weekStartStr','weekEndStr','MAX_WEEKLY_GENERATIONS','forceRegenerate',''+js+';return carry()')
  const previous = { week_start_date:'2026-12-28', plan_data:{ generation_count:2, preferences:{diet:'vegan'},
    daily_plan:Array.from({length:7},(_,i)=>({workout:'day '+i})) } }
  let saved
  const sb = new Proxy({}, {get:(_,key)=>(...args)=>{
    if(key==='maybeSingle') return {data:previous}
    if(key==='single') return {data:saved}
    if(key==='upsert') { assert.equal(args[1].ignoreDuplicates,true); saved=args[0]; return {} }
    return sb
  }})
  const result = await run(sb,{id:'owner'},{json:x=>x},'2027-01-04','2027-01-10',2,false)
  assert.equal(saved.user_id,'owner')
  assert.equal(result.plan.daily_plan[6].date,'2027-01-10')
  assert.equal(result.plan.daily_plan[6].workout,'day 6')
  assert.deepEqual(result.plan.preferences,previous.plan_data.preferences)
  assert.equal(result.regenerations_remaining,2)
  assert.equal(previous.plan_data.generation_count,2)
})
