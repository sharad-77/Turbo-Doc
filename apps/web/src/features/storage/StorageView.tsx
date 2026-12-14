'use client';

import { Badge } from '@repo/ui/components/ui/badge';
import { Button } from '@repo/ui/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/ui/card';
import { Input } from '@repo/ui/components/ui/input';
import { Progress } from '@repo/ui/components/ui/progress';
import { format } from 'date-fns';
import {
  Clock,
  FileText,
  Filter,
  HardDrive,
  Image as ImageIcon,
  Loader2,
  Search,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useStorage } from './hooks/useStorage';
import type { FileItem } from '@/types';

export function StorageView() {
  const { state, actions } = useStorage();

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-space-grotesk font-bold tracking-tight mb-1.5">
          Storage Management
        </h1>
        <p className="text-sm text-muted-foreground">
          View, organize, and manage your converted documents and storage quota.
        </p>
      </div>

      {/* Storage Stats */}
      <Card className="rounded-2xl border-border/70 shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-space-grotesk font-semibold flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-primary" />
            Storage Allocation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-sm font-semibold">
                {state.totalStorageGB} GB{' '}
                <span className="text-xs text-muted-foreground font-normal">
                  of {state.maxStorageGB} GB used
                </span>
              </span>
              <span className="text-xs text-muted-foreground font-medium">
                {state.totalFileCount} files stored
              </span>
            </div>
            <Progress value={state.storagePercentage} className="h-2.5 rounded-full" />
          </div>
          <div className="flex items-center justify-between pt-1">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{state.availableStorageGB} GB</span>{' '}
              available space
            </p>
            <Link href="/pricing">
              <Button variant="outline" size="sm">
                Upgrade Storage
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Files List */}
      <Card className="rounded-2xl border-border/70 shadow-xs">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="text-base font-space-grotesk font-semibold">
              Your Stored Files
            </CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search files..."
                  value={state.searchQuery}
                  onChange={e => actions.setSearchQuery(e.target.value)}
                  className="pl-9 h-9 text-xs rounded-lg"
                />
              </div>
              <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs">
                <Filter className="w-3.5 h-3.5" />
                Filter
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {state.isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : state.filteredFiles.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 rounded-xl bg-muted/60 flex items-center justify-center mx-auto mb-3 text-muted-foreground">
                <FileText className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium">
                {state.searchQuery ? 'No files match your query' : 'No stored files yet'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {state.searchQuery
                  ? 'Try clearing your search terms.'
                  : 'Files you convert will be saved here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {state.filteredFiles.map((file: FileItem) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-border/50 bg-card hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      {file.type === 'document' ? (
                        <FileText className="w-4 h-4 text-primary" />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-medium text-sm truncate">{file.name}</h4>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                        <span>{actions.formatFileSize(file.size)}</span>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{format(new Date(file.createdAt), 'MMM dd, yyyy')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="secondary" className="text-[10px] uppercase font-semibold">
                      {file.format}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => actions.handleDelete(file)}
                      disabled={state.isDeleting}
                      aria-label={`Delete ${file.name}`}
                      className="text-muted-foreground hover:text-rose-600"
                    >
                      {state.isDeleting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
