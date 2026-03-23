'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { BadgeProps } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { apiClient } from '@/lib/api-client';
import { useUIStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { Megaphone, Plus, Send, Clock, CheckCircle, AlertCircle, Loader2, type LucideIcon } from 'lucide-react';
import { m } from 'framer-motion';
import { MotionCard, MotionEmptyState } from '@/components/ui/motion';

interface Campaign {
  id: number;
  name: string;
  type: string;
  template: string;
  status: string;
  createdAt: string;
  sentCount: number;
  failedCount: number;
  remainingCount: number;
  totalCount: number;
  progressPercent: number;
}

const statusConfig: Record<string, { label: string; variant: BadgeProps['variant']; icon: LucideIcon }> = {
  draft: { label: 'Draft', variant: 'secondary', icon: Clock },
  pending: { label: 'Pending', variant: 'warning', icon: Clock },
  running: { label: 'Running', variant: 'default', icon: Send },
  completed: { label: 'Completed', variant: 'success', icon: CheckCircle },
  failed: { label: 'Failed', variant: 'destructive', icon: AlertCircle },
};

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sendingId, setSendingId] = useState<number | null>(null);
  const router = useRouter();
  const addToast = useUIStore((state) => state.addToast);

  const getErrorMessage = (error: unknown) =>
    error instanceof Error ? error.message : 'Failed to send campaign';

  useEffect(() => {
    const fetchCampaigns = async () => {
      setError(null);
      try {
        const res = await apiClient.get<Campaign[]>('/campaigns');
        setCampaigns(res.data ?? []);
      } catch (error) {
        const message = getErrorMessage(error);
        setError(message);
        addToast('error', message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCampaigns();
  }, [addToast]);

  const hasLiveCampaign = useMemo(
    () => campaigns.some((campaign) => ['pending', 'running'].includes(campaign.status)),
    [campaigns],
  );

  useEffect(() => {
    if (!hasLiveCampaign) {
      return;
    }

    const interval = setInterval(async () => {
      try {
        const res = await apiClient.get<Campaign[]>('/campaigns');
        setCampaigns(res.data ?? []);
      } catch {
        // Keep existing state on transient polling failures.
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [hasLiveCampaign]);

  const handleSend = async (id: number) => {
    setSendingId(id);
    try {
      await apiClient.post(`/campaigns/${id}/send`, {});
      addToast('success', 'Campaign queued for sending!');
      // Refresh
      const res = await apiClient.get<Campaign[]>('/campaigns');
      setCampaigns(res.data ?? []);
    } catch (error: unknown) {
      addToast('error', getErrorMessage(error));
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Campaigns</h1>
          <p className="text-gray-500 mt-1">{campaigns.length} campaigns created</p>
        </div>
        <Button
          onClick={() => router.push('/campaigns/new')}
          className="bg-green-600 hover:bg-green-700 gap-2"
        >
          <Plus className="h-4 w-4" />
          Create Campaign
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-6">
          <div className="flex items-start gap-3 text-red-700">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <h3 className="text-base font-semibold">Could not load campaigns</h3>
              <p className="mt-1 text-sm text-red-600">{error}</p>
            </div>
          </div>
        </div>
      ) : campaigns.length === 0 ? (
        <MotionEmptyState>
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Megaphone className="h-16 w-16 text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold text-gray-700">No campaigns yet</h3>
            <p className="text-gray-400 mt-2 max-w-sm">
              Launch your first campaign and watch delivery analytics light up.
            </p>
            <Button
              onClick={() => router.push('/campaigns/new')}
              className="mt-6 bg-green-600 hover:bg-green-700 gap-2"
            >
              <Plus className="h-4 w-4" />
              Create your first campaign 🚀
            </Button>
          </div>
        </MotionEmptyState>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campaigns.map((campaign, index) => {
            const status = statusConfig[campaign.status] || statusConfig.draft;
            const StatusIcon = status.icon;
            const isSending = sendingId === campaign.id;

            return (
              <MotionCard
                key={campaign.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.03, ease: 'easeOut' }}
              >
                <m.div whileTap={{ scale: 0.998 }}>
                  <Card className="border-0 shadow-sm hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base font-semibold leading-tight">
                      {campaign.name}
                    </CardTitle>
                    <Badge variant={status.variant} className="shrink-0 ml-2 flex items-center gap-1">
                      <StatusIcon className="h-3 w-3" />
                      {status.label}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs capitalize">{campaign.type}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-500 line-clamp-2 mb-4">{campaign.template}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">
                      {new Date(campaign.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-2">
                      {campaign.totalCount > 0 && (
                        <span className="text-xs text-gray-400">
                          {campaign.sentCount}/{campaign.totalCount} sent
                        </span>
                      )}
                      {(['draft', 'pending', 'running', 'completed'].includes(campaign.status) || campaign.failedCount > 0) && (
                        <Button
                          size="sm"
                          onClick={() => handleSend(campaign.id)}
                          disabled={isSending}
                          className="bg-green-600 hover:bg-green-700 gap-1"
                        >
                          {isSending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                          {isSending ? 'Sending...' : campaign.failedCount > 0 ? 'Retry' : 'Send'}
                        </Button>
                      )}
                    </div>
                  </div>
                  {campaign.totalCount > 0 && (
                    <div className="mt-4 space-y-2">
                      <Progress value={campaign.progressPercent} className="h-2" />
                      <div className="flex items-center justify-between text-[11px] text-gray-400">
                        <span>{campaign.progressPercent}% complete</span>
                        <span>{campaign.remainingCount} remaining</span>
                        <span>{campaign.failedCount} failed</span>
                      </div>
                    </div>
                  )}
                </CardContent>
                  </Card>
                </m.div>
              </MotionCard>
            );
          })}
        </div>
      )}
    </div>
  );
}