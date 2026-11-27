"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { FileText, Loader2, Sparkles } from 'lucide-react';
import Link from 'next/link';

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, register, user } = useAuth();
  const toast = useToast();

  const mode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // If already logged in, redirect to home
    if (user) {
      router.push('/');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await login(email, password);
        if (res.success) {
          toast.success('Successfully logged in!');
          router.push('/');
        } else {
          setError(res.error || 'Invalid credentials.');
        }
      } else {
        const res = await register(email, password);
        if (res.success) {
          toast.success('Successfully registered account!');
          router.push('/');
        } else {
          setError(res.error || 'Failed to register account.');
        }
      }
    } catch (err) {
      setError('A network error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="w-full max-w-md rounded-2xl border border-white/5 bg-gradient-to-br from-card to-zinc-900 shadow-xl glass relative overflow-hidden"
      style={{ padding: '32px' }}
    >
      {/* Glow decorators */}
      <div className="absolute -top-12 -right-12 h-24 w-24 rounded-full bg-primary/20 blur-xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 h-24 w-24 rounded-full bg-accent/20 blur-xl pointer-events-none" />

      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-accent shadow-lg shadow-primary/10 mb-4">
          <FileText className="h-6 w-6 text-white" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-white">
          {mode === 'login' ? 'Welcome back' : 'Create an account'}
        </h2>
        <p className="text-sm text-muted-foreground mt-2">
          {mode === 'login' ? 'Sign in to access your PDF processing history' : 'Sign up to keep track of your processed files'}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-500/10 bg-rose-950/20 px-4 py-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-muted-foreground">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            disabled={submitting}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all"
            style={{ padding: '3px' }}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-muted-foreground">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            disabled={submitting}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all"
            style={{ padding: '3px' }}
          />
        </div>

        {mode === 'register' && (
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-muted-foreground">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              disabled={submitting}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20 transition-all"
              style={{ padding: '3px' }}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent py-3 text-sm font-bold text-white shadow-lg shadow-primary/10 hover:opacity-95 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-40 disabled:pointer-events-none transition-all mt-6"
          style={{ padding: '3px', marginTop: '10px' }}

        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Please wait...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>{mode === 'login' ? 'Sign In' : 'Sign Up'}</span>
            </>
          )}
        </button>
      </form>

      {/* Switch Mode Links */}
      <div className="text-center mt-6 text-xs text-muted-foreground">
        {mode === 'login' ? (
          <p style={{ padding: '3px', marginTop: '10px' }}>
            Don't have an account?{' '}
            <Link href="/auth?mode=register" className="font-bold text-primary hover:underline">
              Create one
            </Link>
          </p>
        ) : (
          <p style={{ padding: '3px', marginTop: '10px' }}>
            Already have an account?{' '}
            <Link href="/auth?mode=login" className="font-bold text-primary hover:underline">
              Sign in
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <div className="mx-auto min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 py-12">
      <Suspense fallback={
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground">Loading forms...</p>
        </div>
      }>
        <AuthForm />
      </Suspense>
    </div>
  );
}
