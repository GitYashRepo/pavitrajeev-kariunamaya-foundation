import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getRequestSession } from '@/lib/auth';
import AdminUser from '@/models/AdminUser';

export async function GET(request) {
  try {
    await connectDB();
    const adminCount = await AdminUser.countDocuments();
    const session = await getRequestSession(request);

    return NextResponse.json({
      authenticated: Boolean(session),
      user: session || null,
      needsSetup: adminCount === 0,
      setupRequiresKey: Boolean(process.env.ADMIN_SETUP_KEY),
    });
  } catch (err) {
    console.error('Session check error:', err);
    return NextResponse.json(
      { authenticated: false, user: null, needsSetup: false, dbError: 'Database connection unavailable.' },
      { status: 500 }
    );
  }
}
