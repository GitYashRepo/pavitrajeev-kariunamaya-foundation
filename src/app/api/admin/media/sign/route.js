import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { createCloudinaryUploadSignature } from '@/lib/storage';

export async function POST(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const mediaType = body.mediaType === 'image' ? 'image' : 'video';
    const subfolder = body.category || 'general';
    const signatureData = await createCloudinaryUploadSignature({ mediaType, subfolder });

    if (!signatureData) {
      return NextResponse.json({ provider: 'local', signature: null });
    }

    return NextResponse.json({ provider: 'cloudinary', ...signatureData });
  } catch (err) {
    console.error('POST /api/admin/media/sign error:', err);
    return NextResponse.json({ error: 'Unable to prepare upload signature.' }, { status: 500 });
  }
}
