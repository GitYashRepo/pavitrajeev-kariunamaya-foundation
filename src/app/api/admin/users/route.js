import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { hashPassword, requireAdmin } from '@/lib/auth';
import { createUserSchema } from '@/lib/validation';
import { logActivity } from '@/lib/activity';
import AdminUser from '@/models/AdminUser';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { errorResponse } = await requireAdmin(request, ['super_admin']);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const users = await AdminUser.find({}, { passwordHash: 0 }).sort({ createdAt: 1 }).lean();
    return NextResponse.json({ users });
  } catch (err) {
    console.error('GET /api/admin/users error:', err);
    return NextResponse.json({ error: 'Failed to load admin accounts.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid user details.' },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await AdminUser.findOne({ email: parsed.data.email.toLowerCase() });
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const created = await AdminUser.create({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      role: parsed.data.role,
      isActive: true,
    });

    await logActivity({
      session,
      action: 'create',
      entityType: 'admin_user',
      entityId: created._id,
      summary: `Created ${created.role} account for ${created.email}`,
    });

    return NextResponse.json(
      {
        user: {
          _id: created._id,
          name: created.name,
          email: created.email,
          role: created.role,
          isActive: created.isActive,
          createdAt: created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('POST /api/admin/users error:', err);
    return NextResponse.json({ error: 'Failed to create account.' }, { status: 500 });
  }
}
