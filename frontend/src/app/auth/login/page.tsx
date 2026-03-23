'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore, useUIStore } from '@/lib/store';
import { apiClient } from '@/lib/api-client';
import Link from 'next/link';

interface LoginResponse {
  access_token: string;
  user: {
    id: number;
    email: string;
    organizationId: number;
    role: string;
  };
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuthStore();
  const { addToast } = useUIStore();

  const getErrorMessage = (error: unknown) =>
    error instanceof Error ? error.message : 'Login failed. Please try again.';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      addToast('error', 'Please enter both email and password');
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiClient.post<LoginResponse>('/auth/login', {
        email,
        password,
      });

      if (response.success && response.data) {
        const { access_token, user } = response.data;
        login(access_token, user);
        addToast('success', 'Login successful! Welcome back.');
        router.replace('/dashboard');
      }
    } catch (error: unknown) {
      addToast('error', getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-[1.2fr_0.9fr]">
        <div className="hidden rounded-[2rem] bg-[linear-gradient(135deg,#143c2c,#1d8f5a_60%,#d8f0df)] p-10 text-white shadow-2xl lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="mb-4 inline-flex rounded-full border border-white/20 px-3 py-1 text-xs uppercase tracking-[0.24em] text-white/75">
              Premium Messaging Operations
            </p>
            <h1 className="max-w-md text-5xl font-semibold leading-tight">
              Run WhatsApp campaigns, inbox, billing, and analytics from one cockpit.
            </h1>
          </div>
          <div className="grid gap-4 text-sm text-white/85">
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">Real-time inbox with organization rooms and delivery-aware queues.</div>
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">Campaign progress, contact imports, and plan-aware sending limits.</div>
          </div>
        </div>

        <Card className="w-full border-white/70 bg-white/90 shadow-2xl backdrop-blur">
        <CardHeader>
          <CardTitle className="text-3xl">Welcome Back</CardTitle>
          <CardDescription>Sign in to your WhatsApp SaaS workspace</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
              {isLoading ? 'Logging in...' : 'Login'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            <span className="text-gray-600">Don&apos;t have an account? </span>
            <Link href="/auth/register" className="text-indigo-600 hover:text-indigo-700 font-medium">
              Register here
            </Link>
          </div>
        </CardContent>
        </Card>
      </div>
    </div>
  );
}