import { NextResponse } from 'next/server';
import { connectDB, isValidObjectId } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { logActivity } from '@/lib/activity';
import AdminUser from '@/models/AdminUser';

export async function PUT(request, context) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid user ID.' }, { status: 400 });
    }
    const body = await request.json();
    const update = {};
    if (['super_admin', 'admin', 'editor'].includes(body.role)) update.role = body.role;
    if (typeof body.isActive === 'boolean') update.isActive = body.isActive;
    if (typeof body.name === 'string' && body.name.trim().length >= 2) update.name = body.name.trim();

    if (String(id) === String(session.id) && update.isActive === false) {
      return NextResponse.json({ error: 'You cannot deactivate your own account.' }, { status: 400 });
    }

    await connectDB();
    const user = await AdminUser.findByIdAndUpdate(id, { $set: update }, { new: true, select: '-passwordHash' }).lean();
    if (!user) return NextResponse.json({ error: 'Account not found.' }, { status: 404 });

    await logActivity({
      session,
      action: 'update',
      entityType: 'admin_user',
      entityId: id,
      summary: `Updated account ${user.email}`,
    });

    return NextResponse.json({ user });
  } catch (err) {
    console.error('PUT /api/admin/users/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update account.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid user ID.' }, { status: 400 });
    }
    if (String(id) === String(session.id)) {
      return NextResponse.json({ error: 'You cannot delete your own active account.' }, { status: 400 });
    }

    await connectDB();
    const deleted = await AdminUser.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Account not found.' }, { status: 404 });

    await logActivity({
      session,
      action: 'delete',
      entityType: 'admin_user',
      entityId: id,
      summary: `Removed admin account ${deleted.email}`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/users/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete account.' }, { status: 500 });
  }
}
