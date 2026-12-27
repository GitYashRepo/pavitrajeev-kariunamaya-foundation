import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { Readable } from 'stream';
import { NextResponse } from 'next/server';
import { LOCAL_UPLOADS_DIR, getMimeTypeFromPath } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET(request, context) {
  try {
    const { path: pathSegments } = await context.params;
    const segments = Array.isArray(pathSegments) ? pathSegments : [pathSegments];
    const requestedRel = segments.join('/');
    const safeRel = path.normalize(requestedRel).replace(/^(\.\.(\/|\\|$))+/, '');
    const fullPath = path.resolve(LOCAL_UPLOADS_DIR, safeRel);

    if (!fullPath.startsWith(path.resolve(LOCAL_UPLOADS_DIR))) {
      return NextResponse.json({ error: 'Invalid path' }, { status: 403 });
    }

    const stat = await fsp.stat(fullPath).catch(() => null);
    if (!stat || !stat.isFile()) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    const mimeType = getMimeTypeFromPath(fullPath);
    const totalSize = stat.size;
    const rangeHeader = request.headers.get('range');

    if (rangeHeader) {
      const match = rangeHeader.match(/bytes=(\d*)-(\d*)/);
      if (!match) {
        return new NextResponse(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${totalSize}` },
        });
      }
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(parseInt(match[2], 10), totalSize - 1) : totalSize - 1;

      if (start >= totalSize || start > end) {
        return new NextResponse(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${totalSize}` },
        });
      }

      const chunkSize = end - start + 1;
      const nodeStream = fs.createReadStream(fullPath, { start, end });
      const webStream = Readable.toWeb(nodeStream);

      return new NextResponse(webStream, {
        status: 206,
        headers: {
          'Content-Range': `bytes ${start}-${end}/${totalSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': String(chunkSize),
          'Content-Type': mimeType,
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    }

    const nodeStream = fs.createReadStream(fullPath);
    const webStream = Readable.toWeb(nodeStream);

    return new NextResponse(webStream, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Length': String(totalSize),
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (err) {
    console.error('Upload serve error:', err);
    return NextResponse.json({ error: 'Failed to serve media file.' }, { status: 500 });
  }
}
