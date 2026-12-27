import mongoose from 'mongoose';

const StoryPhotoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    caption: { type: String, default: '', trim: true },
    publicId: { type: String, default: '' },
    storageProvider: { type: String, default: 'external' },
  },
  { _id: false }
);

const StoryVideoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    type: { type: String, enum: ['upload', 'youtube'], default: 'youtube' },
    title: { type: String, default: '', trim: true },
    thumbnailUrl: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const RescueStorySchema = new mongoose.Schema(
  {
    dogName: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    rescueDate: { type: Date, default: null },
    location: { type: String, default: '', trim: true },
    medicalCondition: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['Rescued', 'In Treatment', 'Recovering', 'Recovered', 'Adopted', 'In Sanctuary'],
      default: 'In Treatment',
    },
    shortSummary: { type: String, default: '', trim: true },
    rescueDescription: { type: String, required: true, trim: true },
    treatmentDetails: { type: String, default: '', trim: true },
    recoveryJourney: { type: String, default: '', trim: true },
    beforeImageUrl: { type: String, default: '', trim: true },
    afterImageUrl: { type: String, default: '', trim: true },
    photos: { type: [StoryPhotoSchema], default: [] },
    videos: { type: [StoryVideoSchema], default: [] },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

RescueStorySchema.index({ isPublished: 1, isFeatured: -1, createdAt: -1 });

export default mongoose.models.RescueStory || mongoose.model('RescueStory', RescueStorySchema);
