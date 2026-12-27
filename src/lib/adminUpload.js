/* Client-side upload helpers supporting progress reporting, direct Cloudinary signed uploads,
 * and local chunked video uploads (2 MB slices) for reliable large file handling.
 */

const CHUNK_SIZE = 2 * 1024 * 1024; // 2 MB

export function uploadImageWithProgress({
  file,
  title = '',
  description = '',
  altText = '',
  category = 'general',
  websiteSection = 'photo_gallery',
  workPillarSlug = '',
  isPublished = true,
  isFeatured = false,
  registerInLibrary = true,
  onProgress = () => {},
}) {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('expectedType', 'image');
    formData.append('title', title);
    formData.append('description', description);
    formData.append('altText', altText || title);
    formData.append('category', category);
    formData.append('websiteSection', websiteSection);
    formData.append('workPillarSlug', workPillarSlug);
    formData.append('isPublished', String(isPublished));
    formData.append('isFeatured', String(isFeatured));
    formData.append('registerInLibrary', String(registerInLibrary));

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/media');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress(100);
          resolve(data);
        } else {
          reject(new Error(data.error || 'Image upload failed.'));
        }
      } catch {
        reject(new Error('Unexpected response while uploading image.'));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during image upload.'));
    xhr.send(formData);
  });
}

export async function uploadVideoSmart({
  file,
  title = '',
  description = '',
  category = 'rescue-operations',
  websiteSection = 'video_gallery',
  workPillarSlug = '',
  thumbnailUrl = '',
  isPublished = true,
  isFeatured = false,
  onProgress = () => {},
}) {
  // Check if Cloudinary direct signed upload is configured
  const signRes = await fetch('/api/admin/media/sign', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mediaType: 'video', category }),
  });

  if (signRes.ok) {
    const signData = await signRes.json();
    if (signData.provider === 'cloudinary' && signData.uploadUrl) {
      // Direct browser -> Cloudinary upload with progress
      const cldResult = await new Promise((resolve, reject) => {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('api_key', signData.apiKey);
        fd.append('timestamp', String(signData.timestamp));
        fd.append('signature', signData.signature);
        fd.append('folder', signData.folder);

        const xhr = new XMLHttpRequest();
        xhr.open('POST', signData.uploadUrl);
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) onProgress(Math.round((ev.loaded / ev.total) * 95));
        };
        xhr.onload = () => {
          try {
            const d = JSON.parse(xhr.responseText || '{}');
            if (xhr.status >= 200 && xhr.status < 300) resolve(d);
            else reject(new Error(d.error?.message || 'Cloudinary upload failed.'));
          } catch {
            reject(new Error('Failed parsing Cloudinary response.'));
          }
        };
        xhr.onerror = () => reject(new Error('Network error uploading video to Cloudinary.'));
        xhr.send(fd);
      });

      const recordRes = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceType: 'cloudinary_direct',
          mediaType: 'video',
          title: title || file.name.replace(/\.[^.]+$/, ''),
          description,
          category,
          websiteSection,
          workPillarSlug,
          thumbnailUrl: thumbnailUrl || '',
          url: cldResult.secure_url,
          publicId: cldResult.public_id,
          mimeType: file.type,
          fileSize: cldResult.bytes || file.size,
          duration: cldResult.duration || null,
          width: cldResult.width || null,
          height: cldResult.height || null,
          isPublished,
          isFeatured,
        }),
      });
      const rec = await recordRes.json();
      if (!recordRes.ok) throw new Error(rec.error || 'Failed to save video metadata.');
      onProgress(100);
      return rec;
    }
  }

  // Fallback: reliable chunked upload to server persistent disk
  const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE));
  const initRes = await fetch('/api/admin/media/chunk', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'init',
      filename: file.name,
      mimeType: file.type || 'video/mp4',
      fileSize: file.size,
      totalChunks,
    }),
  });
  const initData = await initRes.json();
  if (!initRes.ok) throw new Error(initData.error || 'Could not initialize video upload.');

  const { uploadId } = initData;

  try {
    for (let i = 0; i < totalChunks; i += 1) {
      const start = i * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, file.size);
      const blob = file.slice(start, end);

      const chunkForm = new FormData();
      chunkForm.append('uploadId', uploadId);
      chunkForm.append('chunkIndex', String(i));
      chunkForm.append('chunk', blob, `part-${i}`);

      const chunkRes = await fetch('/api/admin/media/chunk', {
        method: 'POST',
        body: chunkForm,
      });
      if (!chunkRes.ok) {
        const errData = await chunkRes.json().catch(() => ({}));
        throw new Error(errData.error || `Chunk ${i + 1} failed to upload.`);
      }
      onProgress(Math.round(((i + 1) / totalChunks) * 90));
    }

    const completeRes = await fetch('/api/admin/media/chunk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'complete',
        uploadId,
        title: title || file.name.replace(/\.[^.]+$/, ''),
        description,
        category,
        websiteSection,
        workPillarSlug,
        thumbnailUrl,
        isPublished,
        isFeatured,
      }),
    });
    const completeData = await completeRes.json();
    if (!completeRes.ok) throw new Error(completeData.error || 'Failed to finalize video.');
    onProgress(100);
    return completeData;
  } catch (err) {
    await fetch('/api/admin/media/chunk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'abort', uploadId }),
    }).catch(() => {});
    throw err;
  }
}
