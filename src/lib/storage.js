import { v2 as cloudinary } from 'cloudinary';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
];

export const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/ogg',
  'video/x-m4v',
];

export const MAX_IMAGE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB
export const MAX_VIDEO_SIZE_BYTES = 250 * 1024 * 1024; // 250 MB

export const LOCAL_UPLOADS_DIR = path.join(process.cwd(), 'uploads');
export const LOCAL_CHUNKS_DIR = path.join(process.cwd(), '.tmp_chunks');

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}

export function sanitizeFilename(name) {
  const ext = path.extname(name || '').toLowerCase().replace(/[^a-z0-9.]/g, '');
  const base = path
    .basename(name || 'media', path.extname(name || ''))
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const stamp = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  return `${base || 'media'}-${stamp}${ext || ''}`;
}

export function getExtensionFromMime(mimeType, fallbackName = '') {
  const map = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/avif': '.avif',
    'image/gif': '.gif',
    'video/mp4': '.mp4',
    'video/webm': '.webm',
    'video/quicktime': '.mov',
    'video/ogg': '.ogv',
    'video/x-m4v': '.m4v',
  };
  if (map[mimeType]) return map[mimeType];
  const ext = path.extname(fallbackName || '').toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.mp4', '.webm', '.mov', '.ogv', '.m4v'].includes(ext)) {
    return ext;
  }
  return '';
}

export function validateMediaFile({ mimeType, size, expectedType }) {
  const isImg = ALLOWED_IMAGE_TYPES.includes(mimeType);
  const isVid = ALLOWED_VIDEO_TYPES.includes(mimeType);

  if (expectedType === 'image' && !isImg) {
    return { valid: false, error: 'Unsupported image format. Allowed: JPG, PNG, WebP, AVIF, GIF.' };
  }
  if (expectedType === 'video' && !isVid) {
    return { valid: false, error: 'Unsupported video format. Allowed: MP4, WebM, MOV, OGG.' };
  }
  if (!isImg && !isVid) {
    return { valid: false, error: 'Unsupported file type. Upload an allowed image or video.' };
  }
  if (isImg && size > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, error: 'Image size exceeds the 15 MB limit.' };
  }
  if (isVid && size > MAX_VIDEO_SIZE_BYTES) {
    return { valid: false, error: 'Video size exceeds the 250 MB limit.' };
  }
  return { valid: true, detectedType: isImg ? 'image' : 'video' };
}

export async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

export async function uploadBufferToStorage({ buffer, filename, mimeType, mediaType, subfolder = 'general' }) {
  const safeSubfolder = String(subfolder || 'general').replace(/[^a-z0-9-_]/gi, '').toLowerCase() || 'general';
  const folderPrefix = process.env.CLOUDINARY_FOLDER || 'pavitra-jeev-karunamaya';

  if (isCloudinaryConfigured()) {
    const cld = configureCloudinary();
    return new Promise((resolve, reject) => {
      const uploadStream = cld.uploader.upload_stream(
        {
          folder: `${folderPrefix}/${mediaType === 'video' ? 'videos' : 'images'}/${safeSubfolder}`,
          resource_type: mediaType === 'video' ? 'video' : 'image',
          quality: 'auto',
          fetch_format: mediaType === 'image' ? 'auto' : undefined,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            storageProvider: 'cloudinary',
            width: result.width || null,
            height: result.height || null,
            duration: result.duration || null,
            fileSize: result.bytes || buffer.length,
            thumbnailUrl:
              mediaType === 'video'
                ? cld.url(result.public_id, {
                    resource_type: 'video',
                    format: 'jpg',
                    transformation: [{ width: 800, crop: 'scale' }],
                  })
                : result.secure_url,
          });
        }
      );
      uploadStream.end(buffer);
    });
  }

  // Local persistent disk storage fallback
  const targetDir = path.join(LOCAL_UPLOADS_DIR, mediaType === 'video' ? 'videos' : 'images', safeSubfolder);
  await ensureDir(targetDir);

  let safeName = sanitizeFilename(filename);
  if (!path.extname(safeName)) {
    safeName += getExtensionFromMime(mimeType, filename);
  }

  const fullPath = path.join(targetDir, safeName);
  await fs.writeFile(fullPath, buffer);

  const relativePath = `${mediaType === 'video' ? 'videos' : 'images'}/${safeSubfolder}/${safeName}`;
  const publicUrl = `/api/uploads/${relativePath}`;

  return {
    url: publicUrl,
    publicId: relativePath,
    storageProvider: 'local',
    width: null,
    height: null,
    duration: null,
    fileSize: buffer.length,
    thumbnailUrl: mediaType === 'image' ? publicUrl : '',
  };
}

export async function createCloudinaryUploadSignature({ mediaType = 'video', subfolder = 'general' }) {
  if (!isCloudinaryConfigured()) {
    return null;
  }
  const cld = configureCloudinary();
  const folderPrefix = process.env.CLOUDINARY_FOLDER || 'pavitra-jeev-karunamaya';
  const safeSubfolder = String(subfolder || 'general').replace(/[^a-z0-9-_]/gi, '').toLowerCase() || 'general';
  const folder = `${folderPrefix}/${mediaType === 'video' ? 'videos' : 'images'}/${safeSubfolder}`;
  const timestamp = Math.round(Date.now() / 1000);

  const paramsToSign = { timestamp, folder };
  const signature = cld.utils.api_sign_request(paramsToSign, process.env.CLOUDINARY_API_SECRET);

  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    folder,
    timestamp,
    signature,
    resourceType: mediaType === 'video' ? 'video' : 'image',
    uploadUrl: `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/${mediaType === 'video' ? 'video' : 'image'}/upload`,
  };
}

export async function deleteFromStorage({ storageProvider, publicId, mediaType = 'image' }) {
  if (!publicId) return;

  try {
    if (storageProvider === 'cloudinary' && isCloudinaryConfigured()) {
      const cld = configureCloudinary();
      await cld.uploader.destroy(publicId, {
        resource_type: mediaType === 'video' ? 'video' : 'image',
      });
      return;
    }

    if (storageProvider === 'local') {
      const normalized = path.normalize(publicId).replace(/^(\.\.(\/|\\|$))+/, '');
      const fullPath = path.join(LOCAL_UPLOADS_DIR, normalized);
      if (fullPath.startsWith(LOCAL_UPLOADS_DIR)) {
        await fs.unlink(fullPath).catch(() => {});
      }
    }
  } catch (err) {
    console.warn('Storage delete warning:', err?.message || err);
  }
}

export function getMimeTypeFromPath(filePath) {
  const ext = path.extname(filePath || '').toLowerCase();
  const map = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.gif': 'image/gif',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mov': 'video/quicktime',
    '.ogv': 'video/ogg',
    '.m4v': 'video/x-m4v',
  };
  return map[ext] || 'application/octet-stream';
}
