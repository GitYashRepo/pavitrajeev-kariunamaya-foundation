import mongoose from 'mongoose';

const WorkPillarSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    shortDescription: { type: String, required: true, trim: true },
    fullDescription: { type: String, default: '', trim: true },
    iconKey: { type: String, default: 'Heart', trim: true },
    imageUrl: { type: String, default: '', trim: true },
    videoUrl: { type: String, default: '', trim: true },
    videoType: { type: String, enum: ['none', 'upload', 'youtube'], default: 'none' },
    highlights: { type: [String], default: [] },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

WorkPillarSchema.index({ isPublished: 1, order: 1 });

export default mongoose.models.WorkPillar || mongoose.model('WorkPillar', WorkPillarSchema);
