/**
 * Experiments API — Supabase-native
 * GET   /api/experiments
 * POST  /api/experiments
 * PATCH /api/experiments
 *
 * Experiments are stored in ai_insights with insight_type = 'experiment'
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import { XPService, type XPAction } from '@/lib/xp-service'
import { generateText } from '@/lib/ai/gemini-service'

export async function GET() {
  try {
    const { supabase, user } = await getSupabaseUser()

    // Resolve user locale for locale-mismatch detection
    const { data: userSettings } = await supabase
      .from('user_settings')
      .select('language, preferred_language')
      .eq('user_id', user.id)
      .maybeSingle();
    const userLocale = userSettings?.language || userSettings?.preferred_language || 'en';

    const { data, error } = await supabase
      .from('ai_insights')
      .select('*')
      .eq('user_id', user.id)
      .eq('insight_type', 'experiment')
      .order('created_at', { ascending: false })

    if (error) throw error

    // Delete non-active experiments that don't match the user's current locale
    // This ensures stale English experiments are cleared when user switches to French
    if (data && data.length > 0 && userLocale !== 'en') {
      const staleIds: string[] = [];
      for (const e of data) {
        try {
          const content = typeof e.content === 'string' ? JSON.parse(e.content) : e.content;
          // Only delete non-active experiments with wrong or missing locale
          if (content.status !== 'active' && content.locale !== userLocale) {
            staleIds.push(e.id);
          }
        } catch { /* skip malformed */ }
      }
      if (staleIds.length > 0) {
        await supabase.from('ai_insights').delete().in('id', staleIds);
        // Filter out deleted experiments from the response
        const staleIdSet = new Set(staleIds);
        const filteredData = data.filter((e: any) => !staleIdSet.has(e.id));
        // Replace data with filtered set
        data.length = 0;
        data.push(...filteredData);
      }
    }

    // Parse content for each experiment
    const experiments = (data ?? []).map(e => {
      const content = typeof e.content === 'string' ? JSON.parse(e.content) : e.content;
      return {
        id: e.id,
        title: content.title || 'Untitled Experiment',
        description: content.description || '',
        category: content.category || 'habit',
        duration: content.duration || 14,
        expectedOutcome: content.expectedOutcome || '',
        dailyActions: content.dailyActions || [],
        whyItWorks: content.whyItWorks || '',
        tipsForSuccess: content.tipsForSuccess || [],
        status: content.status || 'available',
        startDate: content.startDate || null,
        endDate: content.endDate || null,
        adherence: content.adherence || 0,
        createdAt: e.created_at,
      };
    });

    return NextResponse.json({ experiments })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Failed to fetch experiments', details: msg }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { supabase, user } = await getSupabaseUser()
    const body = await request.json()

    // Check if there's already an active experiment
    const { data: activeExps, error: activeCheckError } = await supabase
      .from('ai_insights')
      .select('id, content')
      .eq('user_id', user.id)
      .eq('insight_type', 'experiment');

    if (!activeCheckError && activeExps) {
      for (const row of activeExps) {
        const content = typeof row.content === 'string' ? JSON.parse(row.content) : row.content;
        if (content.status === 'active') {
          return NextResponse.json({ 
            error: 'An active experiment already exists. Complete or abandon it first.',
            existingExperiment: { id: row.id, title: content.title }
          }, { status: 400 });
        }
      }
    }

    const duration = body.duration ?? 14;
    const startDate = new Date();
    const endDate = new Date(Date.now() + duration * 86400000);

    const { data, error } = await supabase.from('ai_insights').insert({
      user_id: user.id,
      insight_type: 'experiment',
      title: body.title || 'Experiment',
      content: JSON.stringify({
        title: body.title,
        description: body.description,
        category: body.category ?? 'nutrition',
        duration: duration,
        expectedOutcome: body.expectedOutcome || '',
        dailyActions: body.dailyActions || [],
        whyItWorks: body.whyItWorks || '',
        tipsForSuccess: body.tipsForSuccess || [],
        status: 'active',
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        adherence: 0,
      }),
    }).select().single()

    if (error) throw error

    return NextResponse.json({ success: true, experiment: data }, { status: 201 })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Failed to create experiment', details: msg }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { supabase, user } = await getSupabaseUser()
    const body = await request.json()

    if (!body.experimentId) return NextResponse.json({ error: 'Missing experimentId' }, { status: 400 })

    // If activating an experiment, check no other active experiment exists
    if (body.status === 'active') {
      const { data: allExps, error: checkError } = await supabase
        .from('ai_insights')
        .select('id, content')
        .eq('user_id', user.id)
        .eq('insight_type', 'experiment');

      if (!checkError && allExps) {
        for (const row of allExps) {
          if (row.id === body.experimentId) continue; // skip the one being activated
          const content = typeof row.content === 'string' ? JSON.parse(row.content) : row.content;
          if (content.status === 'active') {
            return NextResponse.json({ 
              error: 'An active experiment already exists. Complete it first.',
              existingExperiment: { id: row.id, title: content.title }
            }, { status: 400 });
          }
        }
      }
    }

    // First get the existing experiment
    const { data: existing, error: fetchError } = await supabase
      .from('ai_insights')
      .select('content')
      .eq('id', body.experimentId)
      .eq('user_id', user.id)
      .single();

    if (fetchError) throw fetchError;

    // Parse and merge content
    const existingContent = typeof existing.content === 'string' ? JSON.parse(existing.content) : existing.content;
    const updatedContent = {
      ...existingContent,
      ...body,
      status: body.status || existingContent.status,
    };

    const { data, error } = await supabase
      .from('ai_insights')
      .update({ content: JSON.stringify(updatedContent) })
      .eq('id', body.experimentId)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) throw error

    // ─── Award XP when experiment is completed ──────────────────
    let xpAwarded: { action: XPAction; amount: number; description: string; isOnTime: boolean } | null = null
    let newExperiment: Record<string, unknown> | null = null

    if (body.status === 'completed') {
      try {
        const xpService = new XPService(supabase)
        const startDate = existingContent.startDate ? new Date(existingContent.startDate).getTime() : null
        const durationDays = existingContent.duration || 14
        const now = Date.now()

        // Determine if completed on time (at or past the deadline)
        let isOnTime = false
        if (startDate) {
          const deadline = startDate + durationDays * 24 * 60 * 60 * 1000
          isOnTime = now >= deadline
        } else {
          isOnTime = false // No start date → treat as early
        }

        const action: XPAction = isOnTime ? 'experiment_completed_ontime' : 'experiment_completed_early'
        const description = isOnTime
          ? `🎯 "${existingContent.title}" completed on time!`
          : `"${existingContent.title}" completed`

        const result = await xpService.awardXP({
          userId: user.id,
          action,
          referenceId: body.experimentId,
          description,
        })

        if (result.success && result.awarded > 0) {
          xpAwarded = { action, amount: result.awarded, description, isOnTime }

          // Check if this is the first experiment completed (achievement)
          const { data: prevCompleted } = await supabase
            .from('xp_transactions')
            .select('id')
            .eq('user_id', user.id)
            .eq('action_type', 'first_experiment')
            .maybeSingle()

          if (!prevCompleted) {
            const firstResult = await xpService.awardXP({
              userId: user.id,
              action: 'first_experiment',
              referenceId: 'first_experiment_achievement',
              description: '🧪 First experiment completed! Keep going!',
            })
            if (firstResult.success && firstResult.awarded > 0) {
              // Add bonus to the response
              xpAwarded.amount += firstResult.awarded
              xpAwarded.description += ` +${firstResult.awarded} bonus!`
            }
          }
        }

      } catch (xpErr) {
        // Don't fail the experiment completion just because XP failed
      }

      // ─── Delete completed experiment + any other completed ones ────
      try {
        const { data: allExps } = await supabase
          .from('ai_insights')
          .select('id, content')
          .eq('user_id', user.id)
          .eq('insight_type', 'experiment');

        if (allExps) {
          const completedIds: string[] = [];
          const usedCategories = new Set<string>();
          for (const row of allExps) {
            const c = typeof row.content === 'string' ? JSON.parse(row.content) : row.content;
            if (c.status === 'completed') {
              completedIds.push(row.id);
            }
            if (c.status === 'active' || c.status === 'available') {
              usedCategories.add(c.category || 'habit');
            }
          }
          // Delete all completed experiments
          if (completedIds.length > 0) {
            await supabase.from('ai_insights').delete().in('id', completedIds);
          }
        }
      } catch (deleteErr) {
      }

      // ─── Auto-generate 1 replacement experiment ────
      try {
        // Resolve user locale for French translation
        const { data: userSettings } = await supabase
          .from('user_settings')
          .select('preferred_language, language')
          .eq('user_id', user.id)
          .maybeSingle();
        const userLocale = userSettings?.language || userSettings?.preferred_language || 'en';

        // Get remaining available experiments to avoid duplicate categories
        const { data: remainingExps } = await supabase
          .from('ai_insights')
          .select('content')
          .eq('user_id', user.id)
          .eq('insight_type', 'experiment');

        const usedCategories = new Set<string>();
        if (remainingExps) {
          for (const row of remainingExps) {
            const c = typeof row.content === 'string' ? JSON.parse(row.content) : row.content;
            if (c.status === 'active' || c.status === 'available') {
              usedCategories.add(c.category || 'habit');
            }
          }
        }

        const localeInstruction = userLocale === 'fr'
          ? `\n\nLANGUAGE RULE: The user's language is FRENCH. You MUST write ALL text fields (title, description, expectedOutcome, dailyActions, whyItWorks, tipsForSuccess) in French. The "category" and "id" fields must remain in English. All other string content must be in natural, fluent French.`
          : '';

        const systemPrompt = `You are an expert fitness and nutrition coach who creates personalized micro-experiments.

CRITICAL RULES:
1. Generate EXACTLY 1 experiment with a category that is DIFFERENT from these already-used categories: ${[...usedCategories].join(', ') || 'none'}. Pick from: nutrition, training, habit. If all are used, pick the one completed least recently.
2. Make this experiment UNIQUE and creative. Do NOT generate generic experiments like "protein boost" or "daily walk". Think of specific, surprising, science-backed micro-habits.
3. Each experiment should be small, achievable, and take 7-21 days.
4. Easy to understand and track. Designed to create lasting habit changes.
${localeInstruction}

Return ONLY valid JSON in this exact format, no markdown, no explanation:
{
  "experiments": [
    {
      "id": "exp_1",
      "title": "Short catchy title",
      "description": "2-3 sentence description of the experiment",
      "category": "nutrition",
      "duration": 14,
      "expectedOutcome": "What the user can expect to achieve",
      "dailyActions": ["Specific action 1", "Specific action 2"],
      "whyItWorks": "Brief explanation of the science/logic behind this",
      "tipsForSuccess": ["Tip 1", "Tip 2", "Tip 3"]
    }
  ]
}

SCOPE: Only fitness, nutrition, training, and health habits. Reject all off-topic questions.`;

        const userPrompt = `Generate 1 unique and creative micro-experiment for a fitness app user. Make it different from typical/generic experiments. Return ONLY the JSON object.`;

        const responseText = await generateText(userPrompt, systemPrompt, 4096);

        if (responseText) {
          const cleaned = responseText.replace(/```json?\s*/g, '').replace(/```/g, '').trim();
          const jsonMatch = cleaned.match(/\{[\s\S]*"experiments"[\s\S]*\}/);
          const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(cleaned);
          const experiments = parsed.experiments || [];

          if (experiments.length > 0) {
            const exp = experiments[0];
            exp.id = `exp_${Date.now()}_0`;
            const { data: insertedExp, error: insertError } = await supabase.from('ai_insights').insert({
              user_id: user.id,
              insight_type: 'experiment',
              title: exp.title || 'Experiment',
              content: JSON.stringify({
                ...exp,
                status: 'available',
                startDate: null,
                endDate: null,
                adherence: 0,
                locale: userLocale,
              }),
            }).select().single();

            if (insertError) {
            } else {
              newExperiment = insertedExp;
            }
          }
        }
      } catch (genErr) {
        // Non-fatal: the completion still succeeded, just no replacement generated
      }
    }

    return NextResponse.json({ success: true, experiment: data, xpAwarded, newExperiment })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Failed to update experiment', details: msg }, { status: 500 })
  }
}
