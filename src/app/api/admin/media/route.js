import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import {
  isCloudinaryConfigured,
  uploadBufferToStorage,
  validateMediaFile,
} from '@/lib/storage';
import { extractYouTubeId, getYouTubeThumbnailUrl, getYouTubeWatchUrl } from '@/lib/youtube';
import { youtubeMediaSchema } from '@/lib/validation';
import { logActivity } from '@/lib/activity';
import { CACHE_TAGS, invalidatePublicCache } from '@/lib/cache';
import MediaItem from '@/models/MediaItem';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const mediaType = searchParams.get('mediaType');
    const category = searchParams.get('category');
    const websiteSection = searchParams.get('websiteSection');

    const query = {};
    if (mediaType && mediaType !== 'all') query.mediaType = mediaType;
    if (category && category !== 'all') query.category = category;
    if (websiteSection && websiteSection !== 'all') query.websiteSection = websiteSection;

    const items = await MediaItem.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      items,
      storageProvider: isCloudinaryConfigured() ? 'cloudinary' : 'local',
    });
  } catch (err) {
    console.error('GET /api/admin/media error:', err);
    return NextResponse.json({ error: 'Failed to load media library.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { session, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const contentType = request.headers.get('content-type') || '';

    // Case 1: JSON body — YouTube video OR pre-uploaded direct Cloudinary metadata
    if (contentType.includes('application/json')) {
      const body = await request.json();

      if (body.sourceType === 'youtube') {
        const parsed = youtubeMediaSchema.safeParse(body);
        if (!parsed.success) {
          return NextResponse.json(
            { error: parsed.error.issues[0]?.message || 'Invalid YouTube video details.' },
            { status: 400 }
          );
        }
        const videoId = extractYouTubeId(parsed.data.youtubeUrl);
        if (!videoId) {
          return NextResponse.json(
            { error: 'Could not extract a valid YouTube video ID from that URL.' },
            { status: 400 }
          );
        }

        const item = await MediaItem.create({
          title: parsed.data.title,
          description: parsed.data.description,
          altText: parsed.data.title,
          mediaType: 'video',
          sourceType: 'youtube',
          url: getYouTubeWatchUrl(videoId),
          publicId: videoId,
          storageProvider: 'external',
          thumbnailUrl: parsed.data.thumbnailUrl || getYouTubeThumbnailUrl(videoId),
          category: parsed.data.category || 'rescue-operations',
          websiteSection: parsed.data.websiteSection || 'video_gallery',
          workPillarSlug: parsed.data.workPillarSlug || '',
          isPublished: parsed.data.isPublished !== false,
          isFeatured: Boolean(parsed.data.isFeatured),
          uploadedBy: session.id,
        });

        await logActivity({
          session,
          action: 'create',
          entityType: 'video',
          entityId: item._id,
          summary: `Added YouTube video "${item.title}"`,
        });

        invalidatePublicCache([CACHE_TAGS.MEDIA]);
        return NextResponse.json({ item }, { status: 201 });
      }

      // Direct Cloudinary upload completion record
      if (body.sourceType === 'cloudinary_direct' && body.url && body.publicId) {
        const item = await MediaItem.create({
          title: String(body.title || 'Uploaded Media').trim(),
          description: String(body.description || '').trim(),
          altText: String(body.altText || body.title || 'Foundation media').trim(),
          mediaType: body.mediaType === 'video' ? 'video' : 'image',
          sourceType: 'upload',
          url: body.url,
          publicId: body.publicId,
          storageProvider: 'cloudinary',
          thumbnailUrl: body.thumbnailUrl || (body.mediaType === 'image' ? body.url : ''),
          category: String(body.category || 'general').toLowerCase(),
          websiteSection: String(body.websiteSection || 'video_gallery'),
          workPillarSlug: String(body.workPillarSlug || '').toLowerCase(),
          mimeType: body.mimeType || '',
          fileSize: Number(body.fileSize || 0),
          duration: body.duration ? Number(body.duration) : null,
          width: body.width ? Number(body.width) : null,
          height: body.height ? Number(body.height) : null,
          isPublished: body.isPublished !== false,
          isFeatured: Boolean(body.isFeatured),
          uploadedBy: session.id,
        });

        await logActivity({
          session,
          action: 'upload',
          entityType: item.mediaType,
          entityId: item._id,
          summary: `Uploaded ${item.mediaType} "${item.title}" to Cloudinary`,
        });

        invalidatePublicCache([CACHE_TAGS.MEDIA]);
        return NextResponse.json({ item }, { status: 201 });
      }

      return NextResponse.json({ error: 'Invalid media payload.' }, { status: 400 });
    }

    // Case 2: multipart/form-data file upload
    const formData = await request.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'Please select a file to upload.' }, { status: 400 });
    }

    const expectedType = formData.get('expectedType') || undefined;
    const validation = validateMediaFile({
      mimeType: file.type,
      size: file.size,
      expectedType,
    });
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const mediaType = validation.detectedType;
    const category = String(formData.get('category') || 'general').toLowerCase().trim();
    const websiteSection = String(formData.get('websiteSection') || (mediaType === 'video' ? 'video_gallery' : 'photo_gallery')).trim();
    const workPillarSlug = String(formData.get('workPillarSlug') || '').toLowerCase().trim();
    const rawTitle = String(formData.get('title') || '').trim();
    const fallbackTitle = (file.name || 'media').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
    const title = rawTitle || fallbackTitle || 'Untitled Media';
    const description = String(formData.get('description') || '').trim();
    const altText = String(formData.get('altText') || title).trim();
    const isPublished = formData.get('isPublished') !== 'false';
    const isFeatured = formData.get('isFeatured') === 'true';
    const registerInLibrary = formData.get('registerInLibrary') !== 'false';

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const stored = await uploadBufferToStorage({
      buffer,
      filename: file.name,
      mimeType: file.type,
      mediaType,
      subfolder: category || 'general',
    });

    // Optional thumbnail upload for videos
    let thumbnailUrl = stored.thumbnailUrl || '';
    const customThumb = formData.get('thumbnail');
    if (customThumb && typeof customThumb !== 'string') {
      const thumbCheck = validateMediaFile({
        mimeType: customThumb.type,
        size: customThumb.size,
        expectedType: 'image',
      });
      if (thumbCheck.valid) {
        const thumbBuf = Buffer.from(await customThumb.arrayBuffer());
        const storedThumb = await uploadBufferToStorage({
          buffer: thumbBuf,
          filename: customThumb.name,
          mimeType: customThumb.type,
          mediaType: 'image',
          subfolder: 'thumbnails',
        });
        thumbnailUrl = storedThumb.url;
      }
    }

    if (!registerInLibrary) {
      return NextResponse.json({
        asset: {
          url: stored.url,
          publicId: stored.publicId,
          storageProvider: stored.storageProvider,
          thumbnailUrl,
          mediaType,
          fileSize: stored.fileSize,
          width: stored.width,
          height: stored.height,
        },
      });
    }

    const item = await MediaItem.create({
      title,
      description,
      altText,
      mediaType,
      sourceType: 'upload',
      url: stored.url,
      publicId: stored.publicId,
      storageProvider: stored.storageProvider,
      thumbnailUrl,
      category,
      websiteSection,
      workPillarSlug,
      mimeType: file.type,
      fileSize: stored.fileSize,
      duration: stored.duration,
      width: stored.width,
      height: stored.height,
      isPublished,
      isFeatured,
      uploadedBy: session.id,
    });

    await logActivity({
      session,
      action: 'upload',
      entityType: mediaType,
      entityId: item._id,
      summary: `Uploaded ${mediaType} "${item.title}" (${item.storageProvider})`,
    });

    invalidatePublicCache([CACHE_TAGS.MEDIA]);
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/media error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to upload media file.' },
      { status: 500 }
    );
  }
}
