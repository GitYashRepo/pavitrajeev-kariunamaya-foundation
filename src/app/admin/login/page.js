'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { useToast } from '@/components/ui/ToastProvider';

export default function AdminLoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loadingState, setLoadingState] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [requiresKey, setRequiresKey] = useState(false);
  const [dbError, setDbError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    setupKey: '',
  });

  useEffect(() => {
    let active = true;
    async function check() {
      try {
        const res = await fetch('/api/auth/session', { cache: 'no-store' });
        const data = await res.json();
        if (!active) return;
        if (data.authenticated) {
          router.replace('/admin/dashboard');
          return;
        }
        setNeedsSetup(Boolean(data.needsSetup));
        setRequiresKey(Boolean(data.setupRequiresKey));
        if (data.dbError) setDbError(data.dbError);
      } catch {
        if (active) setDbError('Could not reach the server. Please check that MongoDB is running.');
      } finally {
        if (active) setLoadingState(false);
      }
    }
    check();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/auth/setup' : '/api/auth/login';
      const payload = needsSetup
        ? form
        : { email: form.email, password: form.password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Authentication failed.', 'error');
        return;
      }
      toast(
        needsSetup
          ? 'Super administrator account created!'
          : `Welcome back, ${data.user?.name || 'Admin'}.`
      );
      router.replace('/admin/dashboard');
    } catch {
      toast('Network error. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-cream-100">
      {/* Left editorial panel */}
      <div className="relative hidden w-1/2 overflow-hidden bg-forest-900 p-12 text-cream-50 lg:flex lg:flex-col lg:justify-between">
        <img
          src="/images/mission-sanctuary.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900 via-forest-900/75 to-forest-900/60" />

        <div className="relative z-10">
          <Logo light />
        </div>

        <div className="relative z-10 max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta-300">
            Foundation Control Center
          </p>
          <h2 className="mt-4 font-display text-4xl font-medium leading-tight text-cream-50">
            Manage stories, media, and enquiries with clarity.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-cream-200/80">
            Upload rescue videos, publish real recovery journeys, update impact stats, manage gallery categories, and respond to volunteers—all without writing code.
          </p>
        </div>

        <p className="relative z-10 text-xs text-cream-300/60">
          Protected with bcrypt password hashing &amp; encrypted HTTP-only sessions.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-forest-700 hover:text-terracotta-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Website
          </Link>

          <div className="mb-8 lg:hidden">
            <Logo />
          </div>

          <div className="rounded-[2rem] border border-cream-400 bg-cream-50 p-8 shadow-editorial sm:p-10">
            {loadingState ? (
              <div className="flex flex-col items-center justify-center py-12 text-charcoal-500">
                <Loader2 className="h-6 w-6 animate-spin text-terracotta-500" />
                <p className="mt-3 text-sm">Checking workspace status...</p>
              </div>
            ) : (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-700 text-cream-50">
                  {needsSetup ? <ShieldCheck className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                </div>
                <h1 className="mt-5 font-display text-3xl font-medium text-forest-900">
                  {needsSetup ? 'First-Time Setup' : 'Admin Sign In'}
                </h1>
                <p className="mt-2 text-sm text-charcoal-500">
                  {needsSetup
                    ? 'Create the primary Super Administrator account for Pavitra Jeev Karunamaya Foundation. This setup locks automatically afterward.'
                    : 'Sign in with your administrator credentials to manage website content and media.'}
                </p>

                {dbError && (
                  <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                    {dbError}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                  {needsSetup && (
                    <div>
                      <label className="label-editorial">Full Name</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Administrator Name"
                        className="input-editorial"
                      />
                    </div>
                  )}

                  <div>
                    <label className="label-editorial">Email Address</label>
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="admin@pavitrajeev.org"
                      className="input-editorial"
                    />
                  </div>

                  <div>
                    <label className="label-editorial">Password</label>
                    <input
                      type="password"
                      required
                      autoComplete={needsSetup ? 'new-password' : 'current-password'}
                      minLength={needsSetup ? 8 : 1}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder={needsSetup ? 'At least 8 characters' : '••••••••'}
                      className="input-editorial"
                    />
                  </div>

                  {needsSetup && requiresKey && (
                    <div>
                      <label className="label-editorial">Setup Key</label>
                      <input
                        type="password"
                        required
                        value={form.setupKey}
                        onChange={(e) => setForm({ ...form, setupKey: e.target.value })}
                        placeholder="Enter ADMIN_SETUP_KEY"
                        className="input-editorial"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary mt-2 w-full justify-center py-3.5"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {needsSetup ? 'Creating Account...' : 'Signing In...'}
                      </>
                    ) : needsSetup ? (
                      'Create Admin Account'
                    ) : (
                      'Sign In to Dashboard'
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
