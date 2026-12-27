import mongoose from 'mongoose';

const TestimonialSchema = new mongoose.Schema(
  {
    authorName: { type: String, required: true, trim: true },
    role: { type: String, default: 'Supporter', trim: true },
    location: { type: String, default: '', trim: true },
    quote: { type: String, required: true, trim: true },
    photoUrl: { type: String, default: '', trim: true },
    isPublished: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Testimonial || mongoose.model('Testimonial', TestimonialSchema);
