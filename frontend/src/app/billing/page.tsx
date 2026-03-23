'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient } from '@/lib/api-client';
import { useUIStore } from '@/lib/store';
import { CreditCard, CheckCircle, Zap, Crown, Loader2 } from 'lucide-react';

interface BillingStatusResponse {
  plan: string;
  subscription: {
    status: string;
  } | null;
}

interface SubscribeResponse {
  status: string;
}

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: '₹999',
    period: '/month',
    description: 'Perfect for small businesses',
    icon: Zap,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    features: ['1,000 messages/month', '500 contacts', '5 campaigns', 'Basic analytics'],
  },
  {
    id: 'growth',
    name: 'Growth',
    price: '₹2,999',
    period: '/month',
    description: 'For growing businesses',
    icon: Crown,
    color: 'text-purple-600',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    features: ['10,000 messages/month', '5,000 contacts', 'Unlimited campaigns', 'Advanced analytics', 'Priority support'],
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For large organizations',
    icon: Crown,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    features: ['Unlimited messages', 'Unlimited contacts', 'Dedicated support', 'Custom integrations', 'SLA guarantee'],
  },
];

export default function BillingPage() {
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);
  const [subscriptionStatus, setSubscriptionStatus] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const addToast = useUIStore((state) => state.addToast);

  const getErrorMessage = (error: unknown) =>
    error instanceof Error ? error.message : 'Failed to upgrade plan. Please try again.';

  useEffect(() => {
    const fetchBilling = async () => {
      try {
        const res = await apiClient.get<BillingStatusResponse>('/billing/status');
        setCurrentPlan(res.data?.plan ?? 'starter');
        setSubscriptionStatus(res.data?.subscription?.status ?? 'inactive');
      } catch {
        setCurrentPlan('starter');
        setSubscriptionStatus('inactive');
      } finally {
        setIsLoading(false);
      }
    };
    fetchBilling();
  }, []);

  const handleUpgrade = async (planId: string) => {
    if (planId === currentPlan) return;
    setUpgrading(planId);
    try {
      const response = await apiClient.post<SubscribeResponse>('/billing/subscribe', { planId });
      setCurrentPlan(planId);
      setSubscriptionStatus(response.data?.status ?? 'created');
      addToast('success', `Successfully upgraded to ${planId} plan!`);
    } catch (error: unknown) {
      addToast('error', getErrorMessage(error));
    } finally {
      setUpgrading(null);
    }
  };

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Billing & Plans</h1>
        <p className="text-gray-500 mt-1">Manage your subscription and usage</p>
      </div>

      {/* Current plan */}
      <Card className="mb-8 border-white/60 bg-white/90 shadow-lg backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-3">
            <CreditCard className="h-5 w-5 text-gray-600" />
            <CardTitle className="text-lg">Current Plan</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-8 w-32" />
          ) : (
            <div className="flex items-center gap-3">
              <Badge variant="success" className="text-sm px-3 py-1 capitalize">
                {currentPlan}
              </Badge>
              <span className="text-gray-500 text-sm capitalize">Subscription: {subscriptionStatus}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Plan cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan) => {
          const isCurrent = currentPlan === plan.id;
          const isUpgrading = upgrading === plan.id;
          const PlanIcon = plan.icon;

          return (
            <Card
              key={plan.id}
              className={`border-2 bg-white/90 shadow-lg backdrop-blur-sm ${isCurrent ? plan.border + ' shadow-2xl' : 'border-gray-100'} ${plan.popular ? 'relative' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge variant="default" className="bg-purple-600 text-white px-3">
                    Most Popular
                  </Badge>
                </div>
              )}
              <CardHeader>
                <div className={`${plan.bg} rounded-lg p-2 w-fit mb-2`}>
                  <PlanIcon className={`h-5 w-5 ${plan.color}`} />
                </div>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-2">
                  <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-500 text-sm">{plan.period}</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={isCurrent || isUpgrading || upgrading !== null}
                  className={`w-full ${isCurrent ? 'bg-gray-100 text-gray-500 cursor-default' : plan.popular ? 'bg-purple-600 hover:bg-purple-700' : 'bg-green-600 hover:bg-green-700'}`}
                >
                  {isCurrent ? (
                    'Current Plan'
                  ) : isUpgrading ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing...
                    </span>
                  ) : plan.price === 'Custom' ? (
                    'Contact Sales'
                  ) : (
                    'Upgrade'
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
