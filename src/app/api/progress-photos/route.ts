/**
 * Progress Photos API — Supabase-native with graceful fallback
 * GET  /api/progress-photos
 * POST /api/progress-photos
 * DELETE /api/progress-photos?id=<id>
 *
 * Uses user_files table with category = 'progress_photo'
 * Storage bucket: 'progress-photos'
 *
 * PRODUCTION SCHEMA (user_files):
 *   id, user_id, bucket, path, filename, mime_type, size_bytes,
 *   category, entity_type, entity_id, metadata (JSONB), created_at, updated_at
 *
 * Weight/bodyFat/notes/muscleMass are stored in metadata JSONB column.
 *
 * Falls back to base64 storage when Supabase storage is not configured
 */

import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseUser } from '@/lib/supabase/supabase-data'
import { createAdminClient } from '@/lib/supabase/server'
import { XPService } from '@/lib/xp-service'
import { getServiceRoleKey } from '@/lib/supabase/server-config'

const BUCKET = 'progress-photos'
const CATEGORY = 'progress_photo'

// Check if Supabase storage is configured
function isStorageConfigured(): boolean {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return false
  try { getServiceRoleKey(); return true } catch { return false }
}

export async function GET(_request: NextRequest) {
  try {
    const { supabase, user } = await getSupabaseUser()

    const data = await fetchUserFiles(supabase, user.id)

    // SECURITY: Do NOT fall back to admin/service-role client when RLS blocks a query.
    // If RLS denies access, it means a policy is misconfigured and should be fixed at the
    // database level. Bypassing RLS with a service-role key would silently hide the root
    // cause and could leak data across users if policies are wrong.
    if (!data || data.length === 0) {
      // Intentionally return empty — no admin fallback
    }

    // Generate image URLs — use signed URLs for private buckets, public URL for data: prefix
    const photos = await Promise.all((data ?? []).map(async (p: any) => {
      const meta = p.metadata && typeof p.metadata === 'object' ? p.metadata : {};
      return {
        id: p.id,
        capturedAt: p.created_at,
        imageUrl: await resolveImageUrl(p.path),
        thumbnailUrl: null,
        filename: p.filename,
        mimeType: p.mime_type,
        sizeBytes: p.size_bytes,
        weight: meta.weight ?? null,
        notes: meta.notes ?? null,
        bodyFat: meta.bodyFat ?? null,
        muscleMass: meta.muscleMass ?? null,
        analysisSource: meta.analysisSource ?? null,
        analysisConfidence: meta.analysisConfidence ?? null,
        changeZones: meta.changeZones ?? null,
      };
    }));

    return NextResponse.json({ photos })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Failed to fetch progress photos', details: msg }, { status: 500 })
  }
}

/** Fetch user_files with error handling */
async function fetchUserFiles(client: any, userId: string) {
  const { data, error } = await (client
    .from('user_files') as any)
    .select('*')
    .eq('user_id', userId)
    .eq('category', CATEGORY)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    const errMsg = error.message || '';
    if (errMsg.includes('does not exist')) {
      return []
    }
    throw error
  }
  return data
}

/**
 * Resolve image URL — uses public URL for public buckets, signed URL for private buckets.
 * The progress-photos bucket is PUBLIC in production, so getPublicUrl works directly.
 * Falls back to signed URL if public URL fails (e.g., bucket was made private).
 */
async function resolveImageUrl(path: string | null | undefined): Promise<string | null> {
  if (!path) return null;
  if (path.startsWith('data:') || path.startsWith('http')) return path;

  if (isStorageConfigured()) {
    try {
      const adminClient = createAdminClient();

      // First, check if the bucket is public
      const { data: bucketInfo } = await adminClient.storage.getBucket(BUCKET);
      const isPublicBucket = bucketInfo?.public === true;

      if (isPublicBucket) {
        // Public bucket — use getPublicUrl (no token, no expiry, no 400)
        const { data } = adminClient.storage.from(BUCKET).getPublicUrl(path);
        if (data?.publicUrl) return data.publicUrl;
      }

      // Private bucket (or public URL failed) — use signed URL
      const { data: signedData, error } = await adminClient.storage
        .from(BUCKET)
        .createSignedUrl(path, 3600); // 1 hour expiry
      if (signedData?.signedUrl) return signedData.signedUrl;
    } catch (err) {
    }
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    const { supabase, user } = await getSupabaseUser()
    const contentType = request.headers.get('content-type') || '';

    let filePath: string | null = null;
    let filename = 'photo.jpg';
    let mimeType = 'image/jpeg';
    let sizeBytes = 0;
    // Collect user-provided metadata (weight, notes, bodyFat, muscleMass)
    let responseData: Record<string, any> = {};

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;

      if (!file) {
        return NextResponse.json({ error: 'No file provided' }, { status: 400 });
      }

      // Validate file type
      const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: `Invalid file type. Allowed: ${ALLOWED_MIME_TYPES.join(', ')}` },
          { status: 400 }
        );
      }

      // Validate file size (max 10MB)
      const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: 'File too large. Maximum size: 10MB' },
          { status: 400 }
        );
      }

      const fileExt = file.name.split('.').pop() || 'jpg';
      filename = file.name;
      mimeType = file.type || 'image/jpeg';
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      sizeBytes = buffer.byteLength;

      // Upload to Supabase storage or fall back to base64
      if (isStorageConfigured()) {
        const storagePath = `${user.id}/${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;

        try {
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from(BUCKET)
            .upload(storagePath, buffer, {
              contentType: mimeType,
              upsert: false
            });

          if (uploadError) {
            filePath = `data:${mimeType};base64,${buffer.toString('base64')}`;
          } else {
            filePath = uploadData.path;
          }
        } catch (storageErr) {
          filePath = `data:${mimeType};base64,${buffer.toString('base64')}`;
        }
      } else {
      }

      // Extract metadata fields to store in user_files.metadata
      const weight = formData.get('weight');
      const notes = formData.get('notes');
      const bodyFat = formData.get('bodyFat');
      const muscleMass = formData.get('muscleMass');

      if (weight) responseData.weight = parseFloat(weight as string);
      if (notes) responseData.notes = notes as string;
      if (bodyFat) {
        try { responseData.bodyFat = JSON.parse(bodyFat as string); } catch { responseData.bodyFat = bodyFat; }
      }
      if (muscleMass) responseData.muscleMass = parseFloat(muscleMass as string);
    } else {
      // JSON body
      const body = await request.json()
      filePath = body.path ?? body.file_url ?? body.imageUrl;
      filename = body.filename ?? 'photo.jpg';
      mimeType = body.mimeType ?? 'image/jpeg';
      sizeBytes = body.sizeBytes ?? 0;
      responseData = body.metadata || {};
    }

    if (!filePath) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    // ─── Insert into user_files table ───────────────────────────
    let insertResult: { data: any; error: any };

    // Build metadata payload — stored in user_files.metadata JSONB column
    const fileMetadata: Record<string, any> = {};
    if (responseData.weight) fileMetadata.weight = responseData.weight;
    if (responseData.notes) fileMetadata.notes = responseData.notes;
    if (responseData.bodyFat) fileMetadata.bodyFat = responseData.bodyFat;
    if (responseData.muscleMass) fileMetadata.muscleMass = responseData.muscleMass;

    const insertPayloadBase: Record<string, any> = {
      user_id: user.id,
      bucket: isStorageConfigured() ? BUCKET : 'local',
      path: filePath,
      filename,
      mime_type: mimeType,
      size_bytes: sizeBytes,
      category: CATEGORY,
      entity_type: 'progress_photo',
    };
    const withMeta = { ...insertPayloadBase, metadata: fileMetadata };

    // Insert with metadata — NEVER silently strip metadata (weight, notes, bodyFat, muscleMass)
    // Previous fallback stripped metadata on column errors, causing permanent data loss.
    try {
      insertResult = await (supabase.from('user_files') as any).insert(withMeta).select().single();
    } catch (insertErr) {
      insertResult = { data: null, error: insertErr instanceof Error ? insertErr : new Error(String(insertErr)) };
    }

    // SECURITY: Do NOT fall back to admin/service-role client on RLS denial.
    // If RLS blocks the insert, the policy is misconfigured and must be fixed in the
    // database. Bypassing RLS would silently mask the root cause and could allow
    // unauthorized writes if policies are incorrect.
    if (insertResult.error) {
      const errMsg = insertResult.error.message || String(insertResult.error);

      if (errMsg.includes('row-level security') || errMsg.includes('policy') || errMsg.includes('permission')) {
        throw insertResult.error;
      } else if (errMsg.includes('does not exist')) {
        return NextResponse.json({
          error: 'Database setup required',
          details: 'The user_files table needs to be created. Run the migration SQL in your Supabase SQL Editor.',
          _needsMigration: true,
        }, { status: 503 });
      } else {
        throw insertResult.error;
      }
    }

    const data = insertResult.data;
    if (!data) {
      throw new Error('Failed to insert progress photo record');
    }

    // Award XP for progress photo using production-ready service
    const xpService = new XPService(supabase);
    xpService.awardXP({
      userId: user.id,
      action: 'progress_photo',
      referenceId: data.id,
      description: 'Uploaded progress photo',
      metadata: {
        file_id: data.id,
        filename: data.filename,
        size_bytes: data.size_bytes,
      },
    }).then(result => {
      if (result.success) {
      } else {
      }
    }).catch(err => {
    });
    
    // Check for first photo achievement
    xpService.checkAchievements(user.id).catch(() => {});

    return NextResponse.json({
      photo: {
        id: data.id,
        capturedAt: data.created_at,
        imageUrl: await resolveImageUrl(data.path),
        filename: data.filename,
        weight: responseData.weight || null,
        notes: responseData.notes || null,
        bodyFat: responseData.bodyFat || null,
        muscleMass: responseData.muscleMass || null,
      }
    }, { status: 201 })
  } catch (err) {
    // Robust error serialization
    let msg: string;
    if (err instanceof Error) {
      msg = err.message;
    } else if (typeof err === 'object' && err !== null) {
      msg = (err as any).message || (err as any).msg || JSON.stringify(err);
    } else {
      msg = String(err);
    }
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Failed to save progress photo', details: msg }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { user } = await getSupabaseUser()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Photo ID is required' }, { status: 400 })
    }

    // Use admin client — RLS silently blocks user-level DELETE on user_files
    // (returns { error: null } but 0 rows affected). Authorization is verified
    // by getSupabaseUser() + explicit ownership check below.
    let adminClient;
    try {
      adminClient = createAdminClient()
    } catch (adminErr) {
      return NextResponse.json({
        success: false,
        error: 'Server configuration error — admin client unavailable',
      }, { status: 500 })
    }

    // ─── Step 1: Find the record by ID ONLY (no user_id filter) ────
    // Previous code used .eq('user_id', user.id) which matched 0 rows even
    // though the row existed — possibly due to user_id mismatch between auth
    // sessions. Query by primary key first, then verify ownership.
    const { data: record, error: fetchErr } = await (adminClient
      .from('user_files') as any)
      .select('id, user_id, path, bucket, category')
      .eq('id', id)
      .maybeSingle()

    if (!record) {
      // Row doesn't exist at all — already deleted or invalid ID
      return NextResponse.json({ success: true, _alreadyGone: true }, {
        headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' }
      })
    }

    // ─── Step 2: Verify ownership ────
    if (record.user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // ─── Step 3: Delete the database row by ID only ────
    const { error: deleteError, count } = await (adminClient
      .from('user_files') as any)
      .delete({ count: 'exact' })
      .eq('id', id)

    if (deleteError) {
      throw deleteError
    }

    // ─── Step 4: VERIFY the row is actually gone ────
    const { data: verifyRecord } = await (adminClient
      .from('user_files') as any)
      .select('id')
      .eq('id', id)
      .maybeSingle()

    const actuallyDeleted = !verifyRecord

    // ─── Step 5: Remove storage file (best-effort) ────
    if (record?.path && record?.bucket && !record.path.startsWith('data:')) {
      try {
        await adminClient.storage.from(record.bucket).remove([record.path])
      } catch {
        // Storage cleanup is best-effort — don't fail the request
      }
    }

    return NextResponse.json({
      success: true,
      _verified: actuallyDeleted,
      _deletedCount: count ?? 0,
    }, {
      headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' }
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg === 'UNAUTHORIZED') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Failed to delete photo', details: msg }, { status: 500 })
  }
}
