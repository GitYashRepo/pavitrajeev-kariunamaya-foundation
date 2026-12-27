import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import Enquiry from '@/models/Enquiry';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const status = searchParams.get('status');
    const q = (searchParams.get('q') || '').trim();

    const query = {};
    if (type && type !== 'all') query.type = type;
    if (status && status !== 'all') query.status = status;
    if (q) {
      const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ name: regex }, { email: regex }, { phone: regex }, { subject: regex }, { message: regex }];
    }

    const enquiries = await Enquiry.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ enquiries });
  } catch (err) {
    console.error('GET /api/admin/enquiries error:', err);
    return NextResponse.json({ error: 'Failed to load enquiries.' }, { status: 500 });
  }
}
