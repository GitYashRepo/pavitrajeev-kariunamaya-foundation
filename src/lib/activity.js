import ActivityLog from '@/models/ActivityLog';

export async function logActivity({ session, action, entityType = 'system', entityId = '', summary }) {
  try {
    await ActivityLog.create({
      actorId: session?.id || null,
      actorName: session?.name || 'Admin',
      action,
      entityType,
      entityId: String(entityId || ''),
      summary,
    });
  } catch (err) {
    console.warn('Failed to write activity log:', err?.message || err);
  }
}
