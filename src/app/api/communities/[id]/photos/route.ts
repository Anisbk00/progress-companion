import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/supabase/server';
import { checkRateLimit, createRateLimitKey } from '@/lib/rate-limit';
import { CommunityService } from '@/lib/community/service';
import { createAdminClient } from '@/lib/supabase/server';

interface RouteContext {
  params: Promise<{ id: string }>;
}

const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_PHOTOS_PER_USER = 2;

/**
 * GET /api/communities/[id]/photos — Get current user's community photos
 * Auth required (member). Returns up to 2 photos for this community.
 */
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id: communityId } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-photos-get'), { maxRequests: 60, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    // Verify membership
    await CommunityService['verifyMembership'](user.id, communityId);

    const supabase = createAdminClient();

    const { data: files, error } = await supabase
      .from('user_files')
      .select('id, path, filename, mime_type, created_at')
      .eq('user_id', user.id)
      .eq('entity_type', 'community_member')
      .eq('entity_id', communityId)
      .eq('category', 'community_photo')
      .order('created_at', { ascending: true })
      .limit(MAX_PHOTOS_PER_USER);

    if (error) {
      return NextResponse.json({ photos: [] });
    }

    if (!files || files.length === 0) {
      return NextResponse.json({ photos: [] });
    }

    // Resolve image URLs
    const photos = await Promise.all(
      files.map(async (file) => {
        let imageUrl: string | null = null;
        if (file.path) {
          if (file.path.startsWith('data:') || file.path.startsWith('http')) {
            imageUrl = file.path;
          } else {
            try {
              const bucketInfo = await supabase.storage.getBucket('progress-photos').then(r => r.data).catch(() => null);
              if (bucketInfo?.public) {
                const { data } = supabase.storage.from('progress-photos').getPublicUrl(file.path);
                imageUrl = data?.publicUrl ?? null;
              } else {
                const { data: signedData } = await supabase.storage
                  .from('progress-photos')
                  .createSignedUrl(file.path, 3600);
                imageUrl = signedData?.signedUrl ?? null;
              }
            } catch {
              // URL resolution failed
            }
          }
        }
        return {
          id: file.id,
          imageUrl,
          mimeType: file.mime_type,
          createdAt: file.created_at,
        };
      })
    );

    return NextResponse.json({ photos });
  } catch (error: any) {
    if (error?.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error?.status === 403) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    if (error?.status === 404) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * POST /api/communities/[id]/photos — Upload a community member photo
 * Auth required (member). Max 2 photos per user per community.
 */
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id: communityId } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-photo-upload'), { maxRequests: 10, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    // Verify membership
    await CommunityService['verifyMembership'](user.id, communityId);

    const body = await request.json().catch(() => ({}));
    const { image } = body;

    if (!image || typeof image !== 'string') {
      return NextResponse.json({ error: 'Missing image data' }, { status: 400 });
    }

    // Extract and validate MIME type from data URI
    let mimeType = 'image/png';
    let base64Data = image;

    if (image.startsWith('data:')) {
      const mimeMatch = image.match(/^data:(image\/[^;]+);base64,/);
      if (!mimeMatch) {
        return NextResponse.json({
          error: 'Invalid image format',
          message: 'Image must be a valid data URI with base64 encoding',
        }, { status: 400 });
      }
      mimeType = mimeMatch[1];
      base64Data = image.replace(/^data:image\/[^;]+;base64,/, '');
    }

    if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
      return NextResponse.json({
        error: 'Invalid image type',
        message: `Allowed types: ${ALLOWED_MIME_TYPES.join(', ')}`,
      }, { status: 400 });
    }

    // Convert base64 to buffer
    const buffer = Buffer.from(base64Data, 'base64');

    if (buffer.length > MAX_FILE_SIZE) {
      return NextResponse.json({
        error: 'File too large',
        message: `Maximum file size is ${MAX_FILE_SIZE / 1024 / 1024}MB`,
      }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Check current photo count
    const { data: existingPhotos, error: countError } = await supabase
      .from('user_files')
      .select('id')
      .eq('user_id', user.id)
      .eq('entity_type', 'community_member')
      .eq('entity_id', communityId)
      .eq('category', 'community_photo');

    const currentCount = existingPhotos?.length ?? 0;
    if (currentCount >= MAX_PHOTOS_PER_USER) {
      return NextResponse.json({
        error: 'Photo limit reached',
        message: `You can upload up to ${MAX_PHOTOS_PER_USER} photos per community`,
      }, { status: 400 });
    }

    // Determine file extension
    const extMap: Record<string, string> = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/webp': 'webp',
      'image/gif': 'gif',
    };
    const ext = extMap[mimeType] || 'png';

    // Upload to Supabase Storage
    const filename = `community-photos/${communityId}/${user.id}/${Date.now()}.${ext}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('progress-photos')
      .upload(filename, buffer, {
        contentType: mimeType,
        upsert: true,
      });

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`);
    }

    // Generate URL
    let imageUrl: string | null = null;
    const { data: bucketInfo } = await supabase.storage.getBucket('progress-photos');
    if (bucketInfo?.public) {
      const { data } = supabase.storage.from('progress-photos').getPublicUrl(uploadData.path);
      imageUrl = data?.publicUrl ?? null;
    }
    if (!imageUrl) {
      const { data: signedData } = await supabase.storage
        .from('progress-photos')
        .createSignedUrl(uploadData.path, 3600);
      imageUrl = signedData?.signedUrl ?? null;
    }
    if (!imageUrl) {
      imageUrl = uploadData.path;
    }

    // Save record in user_files
    const { data: fileRecord, error: dbError } = await supabase
      .from('user_files')
      .insert({
        user_id: user.id,
        bucket: 'progress-photos',
        path: uploadData.path,
        filename: `${Date.now()}.${ext}`,
        mime_type: mimeType,
        size_bytes: buffer.length,
        category: 'community_photo',
        entity_type: 'community_member',
        entity_id: communityId,
      })
      .select('id, path, mime_type, created_at')
      .single();

    if (dbError) {
      try {
        await supabase.storage.from('progress-photos').remove([uploadData.path]);
      } catch {
        // Best effort cleanup
      }
      throw new Error('Failed to save photo record');
    }

    return NextResponse.json({
      photo: {
        id: fileRecord.id,
        imageUrl,
        createdAt: fileRecord.created_at,
      },
    });
  } catch (error: any) {
    if (error?.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error?.status === 403) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    if (error?.status === 404) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * DELETE /api/communities/[id]/photos — Delete a community member photo
 * Auth required (member, own photos only).
 */
export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id: communityId } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-photo-delete'), { maxRequests: 30, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

    // Verify membership
    await CommunityService['verifyMembership'](user.id, communityId);

    const body = await request.json().catch(() => ({}));
    const { photoId } = body;

    if (!photoId || typeof photoId !== 'string') {
      return NextResponse.json({ error: 'photoId is required' }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Fetch the file record (verify ownership)
    const { data: fileRecord, error: fetchError } = await supabase
      .from('user_files')
      .select('id, path, user_id')
      .eq('id', photoId)
      .eq('user_id', user.id)
      .eq('entity_type', 'community_member')
      .eq('entity_id', communityId)
      .eq('category', 'community_photo')
      .maybeSingle();

    if (fetchError || !fileRecord) {
      return NextResponse.json({ error: 'Photo not found' }, { status: 404 });
    }

    // Delete from storage (best effort)
    if (fileRecord.path) {
      try {
        await supabase.storage.from('progress-photos').remove([fileRecord.path]);
      } catch {
        // Continue with DB deletion even if storage fails
      }
    }

    // Delete from user_files
    const { error: deleteError } = await supabase
      .from('user_files')
      .delete()
      .eq('id', photoId);

    if (deleteError) {
      throw new Error(`Failed to delete photo: ${deleteError.message}`);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error?.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error?.status === 403) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
