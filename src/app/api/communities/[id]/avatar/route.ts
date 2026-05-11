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

/**
 * POST /api/communities/[id]/avatar — Upload community avatar
 * Auth required (admin or owner). Accepts base64 image data.
 * Uploads to Supabase Storage and updates community.avatar_url.
 */
export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireAuth(request);
    const { id: communityId } = await context.params;

    const rl = checkRateLimit(createRateLimitKey(user.id, 'community-avatar-upload'), { maxRequests: 10, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429, headers: { 'X-RateLimit-Remaining': String(rl.remaining) } }
      );
    }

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
        received: mimeType,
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

    // Verify admin role
    await CommunityService['verifyAdmin'](user.id, communityId);

    // Determine file extension
    const extMap: Record<string, string> = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/webp': 'webp',
      'image/gif': 'gif',
    };
    const ext = extMap[mimeType] || 'png';

    // Upload to Supabase Storage
    const filename = `communities/${communityId}/${Date.now()}.${ext}`;
    const adminClient = createAdminClient();

    const { data: uploadData, error: uploadError } = await adminClient.storage
      .from('progress-photos')
      .upload(filename, buffer, {
        contentType: mimeType,
        upsert: true,
      });

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`);
    }

    // Generate URL for the uploaded file
    let avatarUrl: string | null = null;
    const { data: bucketInfo } = await adminClient.storage.getBucket('progress-photos');
    if (bucketInfo?.public) {
      const { data } = adminClient.storage.from('progress-photos').getPublicUrl(uploadData.path);
      avatarUrl = data?.publicUrl ?? null;
    }
    if (!avatarUrl) {
      const { data: signedData, error: signedError } = await adminClient.storage
        .from('progress-photos')
        .createSignedUrl(uploadData.path, 3600 * 24 * 365); // 1 year signed URL
      if (signedData?.signedUrl) avatarUrl = signedData.signedUrl;
    }

    // Fallback: use the storage path
    if (!avatarUrl) {
      avatarUrl = uploadData.path;
    }

    // Update community avatar_url
    await CommunityService.updateCommunity(user.id, communityId, {
      avatarUrl,
    });

    return NextResponse.json({ success: true, avatarUrl });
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
