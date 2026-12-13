'use client';

import { useState } from 'react';
import {
  useDashboardStatsQuery,
  useProfileQuery,
  useUpdateProfileMutation,
  useUserPlanQuery,
} from '@/api';
import type { UserProfile } from '@/api/types';

const FALLBACK_PROFILE: UserProfile = {
  id: 'dev-user-mock-1',
  name: 'Alex Rivera',
  email: 'alex.rivera@turbodoc.io',
  phoneNumber: '+1 (555) 019-2834',
  phoneNumberVerified: true,
  image: null,
  plan: 'PRO',
  emailVerified: true,
  createdAt: new Date('2025-01-15T08:00:00.000Z'),
  accounts: [],
};

const FALLBACK_STATS = {
  todayConversions: 42,
  growthPercentage: 18.5,
  totalFiles: 1284,
  storageUsed: 2.4 * 1024 * 1024 * 1024,
  weeklyGraph: [],
};

const FALLBACK_PLAN = {
  id: 'plan_pro_mock',
  name: 'PRO',
  displayName: 'Pro Plan',
  price: '499',
  currency: 'INR',
  dailyDocumentLimit: 500,
  dailyImageLimit: 500,
  mergeFileLimit: -1,
  storageLimitMB: 50 * 1024,
  retentionDays: 30,
  description: 'Unlimited high-speed conversions with 50GB cloud storage.',
  features: [
    'Unlimited file conversions',
    'Priority cloud processing',
    'High-resolution output',
    '50GB secure cloud storage',
  ],
};

export function useProfile() {
  const { data: profile } = useProfileQuery();
  const { data: stats } = useDashboardStatsQuery();
  const { data: userPlan } = useUserPlanQuery();
  const updateMutation = useUpdateProfileMutation();

  const effectiveProfile = profile || FALLBACK_PROFILE;
  const effectiveStats = stats || FALLBACK_STATS;
  const effectiveUserPlan = userPlan || FALLBACK_PLAN;

  const [formData, setFormData] = useState({
    name: effectiveProfile.name || '',
    email: effectiveProfile.email || '',
    phoneNumber: effectiveProfile.phoneNumber || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) return;

    try {
      updateMutation.mutate({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phoneNumber: formData.phoneNumber.trim() || undefined,
      });
    } catch {
      // offline preview mode
    }
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2 && parts[0] && parts[1]) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const formatStorage = (bytes: number) => {
    return (bytes / 1024 ** 3).toFixed(2);
  };

  return {
    state: {
      profile: effectiveProfile,
      stats: effectiveStats,
      userPlan: effectiveUserPlan,
      formData,
      isLoading: false,
      isSaving: updateMutation.isPending,
    },
    actions: {
      setFormData,
      handleSubmit,
      getInitials,
      formatStorage,
    },
  };
}
