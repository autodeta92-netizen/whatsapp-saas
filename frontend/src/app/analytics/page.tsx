'use client';

import { useCallback, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient } from '@/lib/api-client';
import { useUIStore } from '@/lib/store';
import { BarChart3, TrendingUp, AlertCircle } from 'lucide-react';
import dynamic from 'next/dynamic';

const ResponsiveContainer = dynamic(() => import('recharts').then((mod) => mod.ResponsiveContainer), { ssr: false });
const PieChart = dynamic(() => import('recharts').then((mod) => mod.PieChart), { ssr: false });
const Pie = dynamic(() => import('recharts').then((mod) => mod.Pie), { ssr: false });
const Cell = dynamic(() => import('recharts').then((mod) => mod.Cell), { ssr: false });
const Legend = dynamic(() => import('recharts').then((mod) => mod.Legend), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then((mod) => mod.Tooltip), { ssr: false });
const BarChart = dynamic(() => import('recharts').then((mod) => mod.BarChart), { ssr: false });
const Bar = dynamic(() => import('recharts').then((mod) => mod.Bar), { ssr: false });
const XAxis = dynamic(() => import('recharts').then((mod) => mod.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then((mod) => mod.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import('recharts').then((mod) => mod.CartesianGrid), { ssr: false });

interface MessageStats {
  total: number;
  sent: number;
  delivered: number;
  failed: number;
}

interface CampaignStat {
  id: number;
  name: string;
  sent: number;
  delivered: number;
  failed: number;
}

const COLORS = ['#22c55e', '#3b82f6', '#ef4444', '#f59e0b'];

export default function AnalyticsPage() {
  const [messageStats, setMessageStats] = useState<MessageStats | null>(null);
  const [campaignStats, setCampaignStats] = useState<CampaignStat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const addToast = useUIStore((state) => state.addToast);

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [msgRes, campRes] = await Promise.all([
        apiClient.get<MessageStats>('/analytics/messages'),
        apiClient.get<CampaignStat[]>('/analytics/campaigns'),
      ]);
      setMessageStats(msgRes.data ?? null);
      setCampaignStats(campRes.data ?? []);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load analytics';
      setError(message);
      addToast('error', message);
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const pieData = messageStats
    ? [
        { name: 'Sent', value: messageStats.sent },
        { name: 'Delivered', value: messageStats.delivered },
        { name: 'Failed', value: messageStats.failed },
      ].filter((d) => d.value > 0)
    : [];

  const successRate =
    messageStats && messageStats.total > 0
      ? Math.round(((messageStats.sent + messageStats.delivered) / messageStats.total) * 100)
      : 0;

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 mt-1">Track your messaging performance</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {isLoading
          ? [...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
          : [
              { label: 'Total Messages', value: messageStats?.total ?? 0, color: 'text-blue-600' },
              { label: 'Sent', value: messageStats?.sent ?? 0, color: 'text-green-600' },
              { label: 'Delivered', value: messageStats?.delivered ?? 0, color: 'text-purple-600' },
              { label: 'Failed', value: messageStats?.failed ?? 0, color: 'text-red-600' },
            ].map((item) => (
              <Card key={item.label} className="border-0 shadow-sm">
                <CardContent className="p-5">
                  <p className="text-xs text-gray-500 font-medium">{item.label}</p>
                  <p className={`text-3xl font-bold mt-1 ${item.color}`}>{item.value}</p>
                </CardContent>
              </Card>
            ))}
      </div>

      {!isLoading && error && (
        <Card className="mb-6 border-red-100 bg-red-50/70">
          <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-2 text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
            <button
              type="button"
              onClick={fetchAnalytics}
              className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm text-red-700"
            >
              Retry
            </button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Pie chart */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Message Distribution
            </CardTitle>
            <CardDescription>Success rate: {successRate}%</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-48 rounded-xl" />
            ) : pieData.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
                No message data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Campaign stats bar chart */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              Campaign Performance
            </CardTitle>
            <CardDescription>Messages per campaign</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-48 rounded-xl" />
            ) : campaignStats.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
                No campaign data yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={campaignStats} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                  />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="sent" name="Sent" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="delivered" name="Delivered" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="failed" name="Failed" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Campaign table */}
      {campaignStats.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Campaign Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 font-medium text-gray-500">Campaign</th>
                    <th className="pb-3 font-medium text-gray-500 text-right">Sent</th>
                    <th className="pb-3 font-medium text-gray-500 text-right">Delivered</th>
                    <th className="pb-3 font-medium text-gray-500 text-right">Failed</th>
                    <th className="pb-3 font-medium text-gray-500 text-right">Success Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {campaignStats.map((c) => {
                    const total = c.sent + c.delivered + c.failed;
                    const rate = total > 0 ? Math.round(((c.sent + c.delivered) / total) * 100) : 0;
                    return (
                      <tr key={c.id} className="border-b last:border-0">
                        <td className="py-3 font-medium">{c.name}</td>
                        <td className="py-3 text-right text-green-600">{c.sent}</td>
                        <td className="py-3 text-right text-blue-600">{c.delivered}</td>
                        <td className="py-3 text-right text-red-600">{c.failed}</td>
                        <td className="py-3 text-right">
                          <span className={`font-semibold ${rate >= 80 ? 'text-green-600' : rate >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                            {rate}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
