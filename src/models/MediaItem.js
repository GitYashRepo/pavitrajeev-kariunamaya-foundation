import mongoose from 'mongoose';

const MediaItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    altText: { type: String, default: '', trim: true },
    mediaType: { type: String, enum: ['image', 'video'], required: true },
    sourceType: { type: String, enum: ['upload', 'youtube'], default: 'upload' },
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: '' },
    storageProvider: {
      type: String,
      enum: ['cloudinary', 'local', 'external'],
      default: 'local',
    },
    thumbnailUrl: { type: String, default: '', trim: true },
    category: { type: String, default: 'general', trim: true, lowercase: true },
    websiteSection: {
      type: String,
      default: 'photo_gallery',
      trim: true,
    },
    workPillarSlug: { type: String, default: '', trim: true, lowercase: true },
    mimeType: { type: String, default: '' },
    fileSize: { type: Number, default: 0 },
    duration: { type: Number, default: null },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    isPublished: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', default: null },
  },
  { timestamps: true }
);

MediaItemSchema.index({ mediaType: 1, isPublished: 1, websiteSection: 1, category: 1 });
MediaItemSchema.index({ createdAt: -1 });

export default mongoose.models.MediaItem || mongoose.model('MediaItem', MediaItemSchema);
