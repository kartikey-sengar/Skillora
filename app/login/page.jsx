'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Zap, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        const hasCustomCode =
          result.code &&
          result.code !== 'credentials' &&
          result.code !== 'CredentialsSignin';
        const msg = hasCustomCode
          ? result.code
          : result.error === 'CredentialsSignin' || result.error === 'Configuration'
          ? 'Invalid email or password, or your account is still pending admin approval.'
          : result.error;
        toast.error(msg);
      } else {
        // Fetch session to get role
        const res = await fetch('/api/auth/session');
        const session = await res.json();
        if (session?.user?.role === 'admin') {
          router.push('/admin/dashboard');
        } else {
          router.push('/student/dashboard');
        }
        router.refresh();
      }
    } catch (err) {
      toast.error('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-main flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-accent-primary flex items-center justify-center">
              <Zap className="w-5 h-5 text-bg-main" />
            </div>
            <span className="font-heading font-bold text-2xl text-text-main">SKILLORA</span>
          </Link>
          <h1 className="font-heading text-2xl font-bold text-text-main mb-2">Welcome back</h1>
          <p className="text-text-secondary text-sm">Sign in to your account to continue</p>
        </div>

        {/* Form */}
        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="label">Email address</label>
              <input
                {...register('email')}
                type="email"
                placeholder="you@institution.edu"
                className="input-field"
                autoComplete="email"
              />
              {errors.email && (
                <p className="text-danger text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className="input-field pr-10"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-main transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-danger text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-3 text-base"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-border text-center">
            <p className="text-text-secondary text-sm">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-accent-primary hover:text-accent-secondary font-medium">
                Register here
              </Link>
            </p>
          </div>
        </div>

        {/* Demo credentials hint */}
        <div className="mt-4 p-4 bg-bg-card-secondary border border-border rounded-xl">
          <p className="text-text-secondary text-xs font-medium mb-2 uppercase tracking-wider">Demo Credentials</p>
          <div className="space-y-1 text-xs text-text-secondary">
            <div className="flex justify-between">
              <span>Admin:</span>
              <span className="text-text-main font-mono">admin@skillora.edu / Admin@Skillora2024</span>
            </div>
            <div className="flex justify-between">
              <span>Student:</span>
              <span className="text-text-main font-mono">arjun@student.edu / Student@123</span>
            </div>
          </div>
          <p className="text-text-secondary/60 text-xs mt-2">Run npm run seed to create demo accounts</p>
        </div>
      </div>
    </div>
  );
}
