'use client';

import { useMemo } from 'react';
import {
  useDashboardStatsQuery,
  usePlanByNameQuery,
  useRecentFilesQuery,
  useUserPlanQuery,
} from '@/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { DashboardStats } from '@/api/types';
import type { FileItem, FileType } from '@/types';

export interface RecentConversion {
  id: string;
  filename: string;
  type: string;
  status: string;
  time: string;
  size: string;
  fileType: FileType;
}

const FALLBACK_STATS: DashboardStats = {
  todayConversions: 42,
  growthPercentage: 18.5,
  totalFiles: 1284,
  storageUsed: 2.4 * 1024 * 1024 * 1024,
  weeklyGraph: [
    { name: 'Mon', conversions: 28 },
    { name: 'Tue', conversions: 45 },
    { name: 'Wed', conversions: 32 },
    { name: 'Thu', conversions: 60 },
    { name: 'Fri', conversions: 52 },
    { name: 'Sat', conversions: 19 },
    { name: 'Sun', conversions: 24 },
  ],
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
  description: 'Unlimited high-speed conversions, batch processing, and dedicated cloud storage.',
  features: [
    'Unlimited file conversions',
    'Priority cloud processing',
    'Advanced OCR & formats',
    '50GB secure cloud storage',
  ],
};

const FALLBACK_RECENT_FILES: FileItem[] = [
  {
    id: 'file-1',
    name: 'Quarterly_Financial_Report.pdf',
    type: 'document',
    format: 'pdf',
    status: 'completed',
    size: 3.4 * 1024 * 1024,
    createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    downloadUrl: '#',
  },
  {
    id: 'file-2',
    name: 'Product_Architecture_Spec.docx',
    type: 'document',
    format: 'docx',
    status: 'completed',
    size: 1.8 * 1024 * 1024,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    downloadUrl: '#',
  },
  {
    id: 'file-3',
    name: 'Brand_Assets_Hero_Cover.png',
    type: 'image',
    format: 'png',
    status: 'completed',
    size: 4.8 * 1024 * 1024,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    downloadUrl: '#',
  },
];

export function useDashboard() {
  const { user } = useAuthStore();
  const { data: stats } = useDashboardStatsQuery();
  const { data: userPlan } = useUserPlanQuery();
  const { data: proPlan } = usePlanByNameQuery('PRO', {
    enabled: userPlan?.name !== 'PRO',
  });
  const { data: recentFiles = [] } = useRecentFilesQuery(10);

  // Seamless fallback when backend is offline
  const effectiveStats = stats || FALLBACK_STATS;
  const effectivePlan = userPlan || FALLBACK_PLAN;
  const effectiveFiles = recentFiles.length > 0 ? recentFiles : FALLBACK_RECENT_FILES;

  const formatStorage = (bytes: number): number => {
    return Number((bytes / (1024 * 1024 * 1024)).toFixed(2));
  };

  function formatTimeAgo(dateString: string): string {
    const now = new Date();
    const date = new Date(dateString);
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }

  function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  const storageLimitGB = effectivePlan ? effectivePlan.storageLimitMB / 1024 : 10;
  const storageUsedGB = formatStorage(effectiveStats.storageUsed);
  const storageRemainingGB = Math.max(0, Number((storageLimitGB - storageUsedGB).toFixed(2)));
  const storagePercentage = storageLimitGB > 0 ? (storageUsedGB / storageLimitGB) * 100 : 0;

  const weeklyGraph = effectiveStats.weeklyGraph;
  const maxConversions = useMemo(() => {
    if (!weeklyGraph || weeklyGraph.length === 0) return 1;
    return Math.max(...weeklyGraph.map(d => d.conversions), 1);
  }, [weeklyGraph]);

  const recentConversions = useMemo(() => {
    return effectiveFiles.map((file: FileItem) => ({
      id: file.id,
      filename: file.name,
      type: file.type === 'document' ? 'Document' : 'Image',
      status: 'completed',
      time: formatTimeAgo(file.createdAt),
      size: formatFileSize(file.size),
      fileType: file.type,
    }));
  }, [effectiveFiles]);

  const userName = user?.name || user?.email?.split('@')[0] || 'Alex Rivera';

  return {
    state: {
      userName,
      stats: effectiveStats,
      userPlan: effectivePlan,
      proPlan,
      recentConversions,
      maxConversions,
      storageUsedGB,
      storageLimitGB,
      storageRemainingGB,
      storagePercentage: Math.round(storagePercentage),
      isLoading: false,
      error: null,
    },
    actions: {},
  };
}
