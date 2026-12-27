import mongoose from 'mongoose';

const EnquirySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['volunteer', 'contact', 'donation', 'rescue_request'],
      required: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, default: '', lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    subject: { type: String, default: '', trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['new', 'in_review', 'contacted', 'resolved', 'archived'],
      default: 'new',
    },
    adminNotes: { type: String, default: '', trim: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

EnquirySchema.index({ type: 1, status: 1, createdAt: -1 });

export default mongoose.models.Enquiry || mongoose.model('Enquiry', EnquirySchema);
