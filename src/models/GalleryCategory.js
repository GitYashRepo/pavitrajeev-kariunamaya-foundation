import mongoose from 'mongoose';

const GalleryCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '', trim: true },
    mediaTypeScope: { type: String, enum: ['all', 'image', 'video'], default: 'all' },
    coverImageUrl: { type: String, default: '', trim: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.GalleryCategory ||
  mongoose.model('GalleryCategory', GalleryCategorySchema);
