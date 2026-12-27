import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { setSessionCookie, signSessionToken, verifyPassword } from '@/lib/auth';
import { loginSchema } from '@/lib/validation';
import AdminUser from '@/models/AdminUser';

// Lightweight in-memory brute-force throttle
const attempts = new Map();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60 * 1000;

function checkThrottle(key) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now - entry.firstAt > WINDOW_MS) {
    return { allowed: true };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return { allowed: false, retryAfter: Math.ceil((WINDOW_MS - (now - entry.firstAt)) / 1000) };
  }
  return { allowed: true };
}

function recordFailure(key) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now - entry.firstAt > WINDOW_MS) {
    attempts.set(key, { count: 1, firstAt: now });
  } else {
    entry.count += 1;
  }
}

export async function POST(request) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid credentials.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const throttleKey = `${ip}:${email}`;
    const throttle = checkThrottle(throttleKey);
    if (!throttle.allowed) {
      return NextResponse.json(
        { error: `Too many sign-in attempts. Please wait ${throttle.retryAfter} seconds.` },
        { status: 429 }
      );
    }

    await connectDB();
    const user = await AdminUser.findOne({ email });
    if (!user || !user.isActive) {
      recordFailure(throttleKey);
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const isValid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!isValid) {
      recordFailure(throttleKey);
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    attempts.delete(throttleKey);
    user.lastLoginAt = new Date();
    await user.save();

    const sessionPayload = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    };

    const token = await signSessionToken(sessionPayload);
    const response = NextResponse.json({ user: sessionPayload });
    return setSessionCookie(response, token);
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Unable to sign in right now. Check database connection.' }, { status: 500 });
  }
}
