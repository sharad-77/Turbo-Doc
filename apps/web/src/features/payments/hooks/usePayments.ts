'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { env } from '@/config/env';
import {
  useCreatePlanOrderMutation,
  usePlansQuery,
  useUserPlanQuery,
  useVerifyPaymentMutation,
} from '@/api';

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const FALLBACK_PLANS = [
  {
    id: 'plan_free',
    name: 'FREE',
    displayName: 'Starter',
    price: '0',
    currency: 'INR',
    dailyDocumentLimit: 5,
    dailyImageLimit: 5,
    mergeFileLimit: 3,
    storageLimitMB: 500,
    retentionDays: 7,
    description: 'Basic document conversion for casual everyday needs.',
    features: [
      '5 conversions per day',
      'Standard processing queue',
      '500MB storage',
      '7-day retention',
    ],
  },
  {
    id: 'plan_pro',
    name: 'PRO',
    displayName: 'Professional',
    price: '499',
    currency: 'INR',
    dailyDocumentLimit: 500,
    dailyImageLimit: 500,
    mergeFileLimit: -1,
    storageLimitMB: 50 * 1024,
    retentionDays: 30,
    description:
      'Power user tier with unlimited high-resolution conversion and 50GB cloud storage.',
    features: [
      '500 conversions per day',
      'Priority edge worker queue',
      '50GB cloud storage',
      '30-day retention',
      'Direct download API',
    ],
  },
];

export function usePayments() {
  const router = useRouter();
  const [selectedPlanId, setSelectedPlanId] = useState<string>('plan_pro');
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: plans = [] } = usePlansQuery();
  const { data: userPlan } = useUserPlanQuery();

  const effectivePlans = plans.length > 0 ? plans : FALLBACK_PLANS;
  const effectiveUserPlan = userPlan || effectivePlans[0];

  const createOrderMutation = useCreatePlanOrderMutation();
  const verifyPaymentMutation = useVerifyPaymentMutation();

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const handleRazorpayPayment = async (planId: string) => {
    const plan = effectivePlans.find(p => p.id === planId);
    if (!plan) return;

    if (plan.name === 'FREE') {
      toast.error('Free plan does not require payment');
      router.push('/signup');
      return;
    }

    setIsProcessing(true);

    try {
      const order = await createOrderMutation.mutateAsync(planId);

      const options = {
        key: env.razorpayKeyId,
        amount: order.amount,
        currency: order.currency,
        name: 'Turbo-Doc',
        description: `${plan.displayName} Subscription`,
        order_id: order.id,
        handler: async function (response: RazorpayResponse) {
          try {
            const result = await verifyPaymentMutation.mutateAsync({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (result.status === 'SUCCESS') {
              window.location.reload();
            }
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: '',
          email: '',
        },
        theme: {
          color: '#3b82f6',
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
            toast.info('Payment cancelled');
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch {
      setIsProcessing(false);
    }
  };

  return {
    state: {
      plans: effectivePlans,
      userPlan: effectiveUserPlan,
      selectedPlanId,
      isLoading: false,
      isProcessing:
        isProcessing || createOrderMutation.isPending || verifyPaymentMutation.isPending,
    },
    actions: {
      setSelectedPlanId,
      handleRazorpayPayment,
    },
  };
}
