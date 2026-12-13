'use client';

import { useMemo, useState } from 'react';
import {
  useDeleteFileMutation,
  useDashboardStatsQuery,
  useFilesQuery,
  useUserPlanQuery,
} from '@/api';
import type { FileItem } from '@/types';

const FALLBACK_FILES: FileItem[] = [
  {
    id: 'file-1',
    name: 'Annual_Financial_Report_2025.pdf',
    type: 'document',
    format: 'pdf',
    status: 'completed',
    size: 3.4 * 1024 * 1024,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    downloadUrl: '#',
  },
  {
    id: 'file-2',
    name: 'Product_Architecture_v2.docx',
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
    size: 5.2 * 1024 * 1024,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    downloadUrl: '#',
  },
  {
    id: 'file-4',
    name: 'Quarterly_Tax_Statement.xlsx',
    type: 'document',
    format: 'xlsx',
    status: 'completed',
    size: 890 * 1024,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    downloadUrl: '#',
  },
];

export function useStorage() {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: files = [] } = useFilesQuery();
  const { data: stats } = useDashboardStatsQuery();
  const { data: userPlan } = useUserPlanQuery();
  const deleteMutation = useDeleteFileMutation();

  const effectiveFiles = files.length > 0 ? files : FALLBACK_FILES;

  const filteredFiles = useMemo(() => {
    if (!searchQuery.trim()) return effectiveFiles;
    const query = searchQuery.toLowerCase();
    return effectiveFiles.filter((file: FileItem) => file.name.toLowerCase().includes(query));
  }, [effectiveFiles, searchQuery]);

  const totalStorageBytes = stats?.storageUsed || 11.29 * 1024 * 1024;
  const totalStorageGB = (totalStorageBytes / 1024 ** 3).toFixed(2);
  const totalFileCount = effectiveFiles.length;
  const maxStorageMB = userPlan?.storageLimitMB || 50 * 1024;
  const maxStorageGBNum = maxStorageMB / 1024;
  const maxStorageGB = maxStorageGBNum.toFixed(2);
  const storagePercentage = Math.min((parseFloat(totalStorageGB) / maxStorageGBNum) * 100, 100);
  const availableStorageGB = Math.max(maxStorageGBNum - parseFloat(totalStorageGB), 0).toFixed(2);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / k ** i).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDelete = (file: FileItem) => {
    if (confirm(`Are you sure you want to delete ${file.name}?`)) {
      try {
        deleteMutation.mutate({ id: file.id, type: file.type });
      } catch {
        // offline preview mode
      }
    }
  };

  return {
    state: {
      searchQuery,
      filteredFiles,
      totalStorageGB,
      maxStorageGB,
      totalFileCount,
      storagePercentage: Math.round(storagePercentage),
      availableStorageGB,
      filesLoading: false,
      isLoading: false,
      isDeleting: deleteMutation.isPending,
    },
    actions: {
      setSearchQuery,
      handleDelete,
      formatFileSize,
    },
  };
}
