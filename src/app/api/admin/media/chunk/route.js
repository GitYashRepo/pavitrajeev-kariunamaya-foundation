import crypto from 'crypto';
import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import {
  LOCAL_CHUNKS_DIR,
  LOCAL_UPLOADS_DIR,
  ensureDir,
  getExtensionFromMime,
  sanitizeFilename,
  validateMediaFile,
} from '@/lib/storage';
import { logActivity } from '@/lib/activity';
import { CACHE_TAGS, invalidatePublicCache } from '@/lib/cache';
import MediaItem from '@/models/MediaItem';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const { session, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const contentType = request.headers.get('content-type') || '';

    // Binary chunk upload
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const uploadId = String(formData.get('uploadId') || '').replace(/[^a-f0-9-]/gi, '');
      const chunkIndex = parseInt(String(formData.get('chunkIndex') || '-1'), 10);
      const chunk = formData.get('chunk');

      if (!uploadId || chunkIndex < 0 || !chunk || typeof chunk === 'string') {
        return NextResponse.json({ error: 'Invalid chunk upload payload.' }, { status: 400 });
      }

      const chunkDir = path.join(LOCAL_CHUNKS_DIR, uploadId);
      const metaPath = path.join(chunkDir, 'meta.json');
      const exists = await fsp.stat(metaPath).catch(() => null);
      if (!exists) {
        return NextResponse.json({ error: 'Upload session not found or expired.' }, { status: 404 });
      }

      const chunkBuf = Buffer.from(await chunk.arrayBuffer());
      await fsp.writeFile(path.join(chunkDir, `part-${String(chunkIndex).padStart(6, '0')}`), chunkBuf);

      return NextResponse.json({ ok: true, chunkIndex });
    }

    // JSON control actions: init | complete | abort
    const body = await request.json();
    const { action } = body;

    if (action === 'init') {
      const { filename, mimeType, fileSize, totalChunks } = body;
      const check = validateMediaFile({ mimeType, size: Number(fileSize || 0), expectedType: 'video' });
      if (!check.valid) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }

      const uploadId = crypto.randomUUID();
      const chunkDir = path.join(LOCAL_CHUNKS_DIR, uploadId);
      await ensureDir(chunkDir);
      await fsp.writeFile(
        path.join(chunkDir, 'meta.json'),
        JSON.stringify({
          filename,
          mimeType,
          fileSize: Number(fileSize),
          totalChunks: Number(totalChunks),
          createdAt: Date.now(),
        })
      );

      return NextResponse.json({ uploadId });
    }

    if (action === 'abort') {
      const uploadId = String(body.uploadId || '').replace(/[^a-f0-9-]/gi, '');
      if (uploadId) {
        await fsp.rm(path.join(LOCAL_CHUNKS_DIR, uploadId), { recursive: true, force: true }).catch(() => {});
      }
      return NextResponse.json({ ok: true });
    }

    if (action === 'complete') {
      const uploadId = String(body.uploadId || '').replace(/[^a-f0-9-]/gi, '');
      if (!uploadId) {
        return NextResponse.json({ error: 'Missing uploadId.' }, { status: 400 });
      }

      const chunkDir = path.join(LOCAL_CHUNKS_DIR, uploadId);
      const metaRaw = await fsp.readFile(path.join(chunkDir, 'meta.json'), 'utf8').catch(() => null);
      if (!metaRaw) {
        return NextResponse.json({ error: 'Upload session not found.' }, { status: 404 });
      }
      const meta = JSON.parse(metaRaw);

      const category = String(body.category || 'rescue-operations').toLowerCase().replace(/[^a-z0-9-_]/g, '') || 'general';
      const targetDir = path.join(LOCAL_UPLOADS_DIR, 'videos', category);
      await ensureDir(targetDir);

      let safeName = sanitizeFilename(meta.filename);
      if (!path.extname(safeName)) {
        safeName += getExtensionFromMime(meta.mimeType, meta.filename) || '.mp4';
      }
      const finalPath = path.join(targetDir, safeName);

      // Assemble chunks sequentially
      const writeStream = fs.createWriteStream(finalPath);
      for (let i = 0; i < meta.totalChunks; i += 1) {
        const partPath = path.join(chunkDir, `part-${String(i).padStart(6, '0')}`);
        const partData = await fsp.readFile(partPath);
        await new Promise((resolve, reject) => {
          writeStream.write(partData, (err) => (err ? reject(err) : resolve()));
        });
      }
      await new Promise((resolve, reject) => {
        writeStream.end((err) => (err ? reject(err) : resolve()));
      });

      const finalStat = await fsp.stat(finalPath);
      await fsp.rm(chunkDir, { recursive: true, force: true }).catch(() => {});

      const relativePath = `videos/${category}/${safeName}`;
      const publicUrl = `/api/uploads/${relativePath}`;

      await connectDB();
      const item = await MediaItem.create({
        title: String(body.title || meta.filename.replace(/\.[^.]+$/, '') || 'Uploaded Video').trim(),
        description: String(body.description || '').trim(),
        altText: String(body.title || 'Foundation video').trim(),
        mediaType: 'video',
        sourceType: 'upload',
        url: publicUrl,
        publicId: relativePath,
        storageProvider: 'local',
        thumbnailUrl: String(body.thumbnailUrl || '').trim(),
        category,
        websiteSection: String(body.websiteSection || 'video_gallery'),
        workPillarSlug: String(body.workPillarSlug || '').toLowerCase(),
        mimeType: meta.mimeType,
        fileSize: finalStat.size,
        isPublished: body.isPublished !== false,
        isFeatured: Boolean(body.isFeatured),
        uploadedBy: session.id,
      });

      await logActivity({
        session,
        action: 'upload',
        entityType: 'video',
        entityId: item._id,
        summary: `Uploaded video "${item.title}" via chunked upload`,
      });

      invalidatePublicCache([CACHE_TAGS.MEDIA]);
      return NextResponse.json({ item }, { status: 201 });
    }

    return NextResponse.json({ error: 'Unknown chunk action.' }, { status: 400 });
  } catch (err) {
    console.error('POST /api/admin/media/chunk error:', err);
    return NextResponse.json({ error: err?.message || 'Chunked upload failed.' }, { status: 500 });
  }
}
