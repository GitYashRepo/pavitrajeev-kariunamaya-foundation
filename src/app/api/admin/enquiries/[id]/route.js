import { NextResponse } from 'next/server';
import { connectDB, isValidObjectId } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { enquiryUpdateSchema } from '@/lib/validation';
import { logActivity } from '@/lib/activity';
import Enquiry from '@/models/Enquiry';

export async function PUT(request, context) {
  const { session, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid enquiry ID.' }, { status: 400 });
    }
    const body = await request.json();
    const parsed = enquiryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid update.' },
        { status: 400 }
      );
    }

    await connectDB();
    const enquiry = await Enquiry.findByIdAndUpdate(id, { $set: parsed.data }, { new: true }).lean();
    if (!enquiry) return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });

    await logActivity({
      session,
      action: 'update',
      entityType: 'enquiry',
      entityId: enquiry._id,
      summary: `Updated ${enquiry.type} enquiry from ${enquiry.name} to "${enquiry.status}"`,
    });

    return NextResponse.json({ enquiry });
  } catch (err) {
    console.error('PUT /api/admin/enquiries/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update enquiry.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid enquiry ID.' }, { status: 400 });
    }

    await connectDB();
    const deleted = await Enquiry.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });

    await logActivity({
      session,
      action: 'delete',
      entityType: 'enquiry',
      entityId: id,
      summary: `Deleted ${deleted.type} enquiry from ${deleted.name}`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/enquiries/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete enquiry.' }, { status: 500 });
  }
}
