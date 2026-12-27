import { NextResponse } from 'next/server';
import { connectDB, getMongoErrorHint } from '@/lib/db';
import { hashPassword, setSessionCookie, signSessionToken } from '@/lib/auth';
import { setupAdminSchema } from '@/lib/validation';
import AdminUser from '@/models/AdminUser';
import { ensureBaseConfig } from '@/lib/siteData';
import { logActivity } from '@/lib/activity';

export async function POST(request) {
  try {
    await connectDB();

    const adminCount = await AdminUser.countDocuments();
    if (adminCount > 0) {
      return NextResponse.json(
        { error: 'Initial administrator setup has already been completed. Please sign in.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = setupAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid input.' },
        { status: 400 }
      );
    }

    const { name, email, password, setupKey } = parsed.data;
    if (process.env.ADMIN_SETUP_KEY && setupKey !== process.env.ADMIN_SETUP_KEY) {
      return NextResponse.json({ error: 'Invalid setup key.' }, { status: 403 });
    }

    await ensureBaseConfig();
    const passwordHash = await hashPassword(password);

    const user = await AdminUser.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'super_admin',
      isActive: true,
      lastLoginAt: new Date(),
    });

    const sessionPayload = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    };

    await logActivity({
      session: sessionPayload,
      action: 'setup',
      entityType: 'admin_user',
      entityId: user._id,
      summary: `Initial super administrator account created for ${user.email}`,
    });

    const token = await signSessionToken(sessionPayload);
    const response = NextResponse.json({ user: sessionPayload }, { status: 201 });
    return setSessionCookie(response, token);
  } catch (err) {
    console.error('Setup admin error:', err?.name, err?.code, err?.message);
    const error = String(err?.message || '').includes('JWT_SECRET')
      ? 'JWT_SECRET is missing or shorter than 16 characters in Vercel Environment Variables.'
      : getMongoErrorHint(err);
    return NextResponse.json({ error }, { status: 500 });
  }
}
