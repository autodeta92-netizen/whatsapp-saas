'use client';

import { useCallback, useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { useAuthStore, useUIStore } from '@/lib/store';
import { Users, Megaphone, MessageSquare, TrendingUp, ArrowRight, AlertCircle } from 'lucide-react';
import { m } from 'framer-motion';
import { MotionCard } from '@/components/ui/motion';

interface CampaignSummary {
  status: string;
}

interface AnalyticsSummary {
  total: number;
  sent: number;
  delivered: number;
  failed: number;
}

interface ContactSummary {
  id: number;
}

interface DashboardStats {
  campaigns: number;
  contacts: number;
  messages: number;
  successRate: number;
  runningCampaigns: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const addToast = useUIStore((state) => state.addToast);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [campaignRes, messageRes, contactRes] = await Promise.all([
        apiClient.get<CampaignSummary[]>('/campaigns'),
        apiClient.get<AnalyticsSummary>('/analytics/messages'),
        apiClient.get<ContactSummary[]>('/contacts'),
      ]);

      const campaigns = campaignRes.data ?? [];
      const msgStats = messageRes.data ?? { total: 0, sent: 0, delivered: 0, failed: 0 };
      const contacts = contactRes.data ?? [];

      const runningCampaigns = campaigns.filter((campaign) => campaign.status === 'running').length;
      const successRate =
        msgStats.total > 0
          ? Math.round(((msgStats.sent + msgStats.delivered) / msgStats.total) * 100)
          : 0;

      setStats({
        campaigns: runningCampaigns,
        contacts: contacts.length,
        messages: msgStats.total,
        successRate,
        runningCampaigns,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load dashboard stats';
      setError(message);
      addToast('error', message);
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const statCards = [
    {
      title: 'Active Campaigns',
      value: stats?.campaigns ?? 0,
      description: 'Currently running campaigns',
      icon: Megaphone,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'Total Contacts',
      value: stats?.contacts ?? 0,
      description: 'Contacts in your organization',
      icon: Users,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      title: 'Messages Sent',
      value: stats?.messages ?? 0,
      description: 'Total messages sent',
      icon: MessageSquare,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
    {
      title: 'Success Rate',
      value: `${stats?.successRate ?? 0}%`,
      description: 'Message delivery rate',
      icon: TrendingUp,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
    },
  ];

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8 rounded-[2rem] bg-[linear-gradient(135deg,#133729,#1d8f5a_58%,#dff4e9)] p-8 text-white shadow-2xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 inline-flex rounded-full border border-white/20 px-3 py-1 text-xs uppercase tracking-[0.24em] text-white/75">
              Workspace Overview
            </p>
            <h1 className="text-4xl font-semibold">Dashboard</h1>
            <p className="mt-2 max-w-2xl text-sm text-white/80">
              Welcome back{user?.email ? `, ${user.email}` : ''}. Monitor campaign throughput, contact growth, and delivery health from one place.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl bg-white/12 px-4 py-3 backdrop-blur-sm">
              <div className="text-white/70">Running campaigns</div>
              <div className="mt-1 text-2xl font-semibold">{stats?.runningCampaigns ?? 0}</div>
            </div>
            <div className="rounded-2xl bg-white/12 px-4 py-3 backdrop-blur-sm">
              <div className="text-white/70">Delivery health</div>
              <div className="mt-1 text-2xl font-semibold">{stats?.successRate ?? 0}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {statCards.map((card, index) =>
          isLoading ? (
            <Skeleton key={card.title} className="h-36 rounded-xl" />
          ) : (
            <MotionCard
              key={card.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: index * 0.05, ease: 'easeOut' }}
            >
              <Card className="border-white/60 bg-white/90 shadow-lg backdrop-blur-sm hover:shadow-xl">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-gray-500">{card.title}</span>
                  <div className={`${card.bg} rounded-lg p-2`}>
                    <card.icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900">{card.value}</div>
                <p className="text-xs text-gray-400 mt-1">{card.description}</p>
              </CardContent>
              </Card>
            </MotionCard>
          ),
        )}
      </div>

      {!isLoading && error && (
        <Card className="mb-8 border-red-100 bg-red-50/70">
          <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3 text-red-700">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <div className="text-sm font-semibold">Unable to load some dashboard data</div>
                <p className="text-sm text-red-600">{error}</p>
              </div>
            </div>
            <Button variant="outline" onClick={fetchStats}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: 'Create Campaign',
            description: 'Send messages to your contacts',
            cta: 'New Campaign',
            href: '/campaigns/new',
            buttonClass: 'bg-emerald-600 hover:bg-emerald-700',
          },
          {
            title: 'Manage Contacts',
            description: 'Upload and manage your contacts',
            cta: 'View Contacts',
            href: '/contacts',
            buttonClass: '',
          },
          {
            title: 'Live Inbox',
            description: 'View real-time incoming messages',
            cta: 'Open Inbox',
            href: '/inbox',
            buttonClass: '',
          },
        ].map((action, index) => (
          <MotionCard
            key={action.href}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: index * 0.05, ease: 'easeOut' }}
          >
            <m.button
              type="button"
              onClick={() => router.push(action.href)}
              className="block w-full text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
              whileTap={{ scale: 0.995 }}
            >
              <Card className="cursor-pointer border-white/60 bg-white/90 shadow-lg hover:shadow-xl">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center justify-between">
                    {action.title}
                    <ArrowRight className="h-4 w-4 text-gray-400" />
                  </CardTitle>
                  <CardDescription>{action.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant={action.buttonClass ? 'default' : 'outline'} className={`w-full ${action.buttonClass}`}>
                    {action.cta}
                  </Button>
                </CardContent>
              </Card>
            </m.button>
          </MotionCard>
        ))}
      </div>
    </div>
  );
}