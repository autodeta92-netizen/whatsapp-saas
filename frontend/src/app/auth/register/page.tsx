'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore, useUIStore } from '@/lib/store';
import { apiClient } from '@/lib/api-client';
import Link from 'next/link';

interface RegisterResponse {
  access_token: string;
  user: {
    id: number;
    email: string;
    organizationId: number;
    role: string;
  };
}

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [orgName, setOrgName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuthStore();
  const { addToast } = useUIStore();

  const getErrorMessage = (error: unknown) =>
    error instanceof Error ? error.message : 'Registration failed. Please try again.';

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password || !orgName) {
      addToast('error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      addToast('error', 'Passwords do not match');
      return;
    }

    if (password.length < 8) {
      addToast('error', 'Password must be at least 8 characters');
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiClient.post<RegisterResponse>('/auth/register', {
        email,
        password,
        organizationName: orgName,
      });

      if (response.success && response.data) {
        const { access_token, user } = response.data;
        login(access_token, user);
        addToast('success', 'Registration successful! Welcome to WhatsApp SaaS.');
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
      <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div className="hidden rounded-[2rem] bg-[linear-gradient(135deg,#efe5cc,#fff7e8_45%,#dff4e9)] p-10 text-slate-900 shadow-2xl lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="mb-4 inline-flex rounded-full border border-slate-900/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-600">
              Launch Fast
            </p>
            <h1 className="max-w-md text-5xl font-semibold leading-tight">
              Stand up a polished WhatsApp SaaS workspace in minutes.
            </h1>
          </div>
          <div className="grid gap-4 text-sm text-slate-700">
            <div className="rounded-2xl bg-white/70 p-4">Register an organization, connect messaging credentials, and start operating campaigns immediately.</div>
            <div className="rounded-2xl bg-white/70 p-4">Built for multi-tenant control, reliable queues, and live conversation handling.</div>
          </div>
        </div>

        <Card className="w-full border-white/70 bg-white/90 shadow-2xl backdrop-blur">
        <CardHeader>
          <CardTitle className="text-3xl">Create Account</CardTitle>
          <CardDescription>Join WhatsApp SaaS today</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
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
              <label htmlFor="orgName" className="text-sm font-medium">
                Organization Name
              </label>
              <Input
                id="orgName"
                type="text"
                placeholder="Your Company"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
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
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium">
                Confirm Password
              </label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={isLoading}>
              {isLoading ? 'Creating account...' : 'Register'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            <span className="text-gray-600">Already have an account? </span>
            <Link href="/auth/login" className="text-indigo-600 hover:text-indigo-700 font-medium">
              Login here
            </Link>
          </div>
        </CardContent>
        </Card>
      </div>
    </div>
  );
}