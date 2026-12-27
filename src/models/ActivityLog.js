import mongoose from 'mongoose';

const ActivityLogSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser', default: null },
    actorName: { type: String, default: 'Admin', trim: true },
    action: { type: String, required: true, trim: true },
    entityType: { type: String, default: 'system', trim: true },
    entityId: { type: String, default: '' },
    summary: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

ActivityLogSchema.index({ createdAt: -1 });

export default mongoose.models.ActivityLog || mongoose.model('ActivityLog', ActivityLogSchema);
