'use client';

import { Badge } from '@repo/ui/components/ui/badge';
import { Button } from '@repo/ui/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/ui/card';
import { Progress } from '@repo/ui/components/ui/progress';
import { Skeleton } from '@repo/ui/components/ui/skeleton';
import {
  Calendar,
  Clock,
  Crown,
  Download,
  FileImage,
  FileText,
  Inbox,
  Plus,
  TrendingDown,
  TrendingUp,
  Upload,
} from 'lucide-react';
import Link from 'next/link';
import { useDashboard, type RecentConversion } from './hooks/useDashboard';

export function DashboardView() {
  const { state } = useDashboard();
  const {
    userName,
    stats,
    userPlan,
    proPlan,
    recentConversions,
    maxConversions,
    storageUsedGB,
    storageRemainingGB,
    storagePercentage,
    isLoading,
    error,
  } = state;

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-4 w-32" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-20 mb-2" />
                <Skeleton className="h-3 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-space-grotesk font-bold tracking-tight">
            Welcome back, {userName}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Here&apos;s an overview of your documents and processing activity.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="sm" asChild>
            <Link href="/image-resolution" className="gap-2">
              <Upload className="w-4 h-4" />
              <span>Image Tools</span>
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/convert" className="gap-2">
              <Plus className="w-4 h-4" />
              <span>New Conversion</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="rounded-2xl border-border/70 shadow-xs hover:border-primary/30 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Today&apos;s Conversions
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Upload className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold tracking-tight">{stats.todayConversions}</div>
            <div className="flex items-center text-xs">
              {stats.growthPercentage >= 0 ? (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="w-3.5 h-3.5" />+{stats.growthPercentage.toFixed(1)}% vs
                  yesterday
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400">
                  <TrendingDown className="w-3.5 h-3.5" />
                  {stats.growthPercentage.toFixed(1)}% vs yesterday
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 shadow-xs hover:border-primary/30 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Total Files
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <FileText className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold tracking-tight">
              {stats.totalFiles.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Lifetime processed documents</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 shadow-xs hover:border-primary/30 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Storage Used
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Download className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold tracking-tight">{storageUsedGB} GB</span>
              <span className="text-xs text-muted-foreground font-medium">
                {storagePercentage}%
              </span>
            </div>
            <Progress value={storagePercentage} className="h-2 rounded-full" />
            <p className="text-xs text-muted-foreground">{storageRemainingGB} GB remaining</p>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 shadow-xs hover:border-primary/30 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Growth Rate
            </CardTitle>
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Calendar className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="space-y-1">
            <div className="text-2xl font-bold tracking-tight">
              {stats.growthPercentage >= 0 ? '+' : ''}
              {stats.growthPercentage.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">Daily conversion trend</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Usage Chart */}
        <Card
          className={`rounded-2xl border-border/70 shadow-xs ${
            userPlan?.name === 'PRO' ? 'lg:col-span-3' : 'lg:col-span-2'
          }`}
        >
          <CardHeader>
            <CardTitle className="text-base sm:text-lg font-space-grotesk font-semibold">
              Weekly Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.weeklyGraph.map((data, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-12 text-xs font-medium text-muted-foreground">{data.name}</div>
                  <div className="flex-1">
                    <div className="h-4 bg-muted/60 rounded-full relative overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-primary/80 rounded-full transition-all duration-300 ease-out"
                        style={{
                          width: `${Math.max(4, (data.conversions / maxConversions) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="w-10 text-xs font-semibold text-right">{data.conversions}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upgrade CTA - Only show for non-PRO users */}
        {userPlan?.name !== 'PRO' && (
          <Card className="rounded-2xl border-primary/20 bg-gradient-to-br from-primary/5 via-card to-card shadow-xs">
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <Crown className="w-4 h-4 text-primary" />
                </div>
                <CardTitle className="text-base font-space-grotesk font-semibold">
                  Upgrade to Pro
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                {proPlan?.description ||
                  'Unlock unlimited high-speed conversions, batch processing, and dedicated storage.'}
              </p>

              <div className="space-y-2.5 pt-1">
                {(proPlan?.features && proPlan.features.length > 0
                  ? proPlan.features.slice(0, 4)
                  : [
                      'Unlimited file conversions',
                      'Priority cloud processing',
                      'High-resolution output',
                      'Extended cloud storage',
                    ]
                ).map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    <span className="text-muted-foreground">{feature}</span>
                  </div>
                ))}
              </div>

              <Button className="w-full mt-2" size="sm" asChild>
                <Link href="/pricing">Upgrade to Pro</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Conversions */}
      <Card className="rounded-2xl border-border/70 shadow-xs">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base sm:text-lg font-space-grotesk font-semibold">
              Recent Conversions
            </CardTitle>
            <Button variant="outline" size="sm" asChild>
              <Link href="/convert">
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                New File
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2.5">
            {recentConversions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                  <Inbox className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-base font-semibold mb-1">No recent conversions</h3>
                <p className="text-xs text-muted-foreground mb-5 max-w-xs">
                  Your converted files will appear here for fast access and download.
                </p>
                <div className="flex gap-2.5">
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/convert">
                      <FileText className="w-3.5 h-3.5 mr-1.5" />
                      Convert Document
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/image-resolution">
                      <Upload className="w-3.5 h-3.5 mr-1.5" />
                      Process Image
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              recentConversions.map((conversion: RecentConversion) => (
                <div
                  key={conversion.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-border/50 bg-card hover:bg-muted/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      {conversion.fileType === 'image' ? (
                        <FileImage className="w-4 h-4 text-primary" />
                      ) : (
                        <FileText className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-medium text-sm truncate">{conversion.filename}</h4>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                        <span>{conversion.type}</span>
                        <span>•</span>
                        <span>{conversion.size}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <Badge
                        variant={conversion.status === 'completed' ? 'default' : 'secondary'}
                        className="text-[10px] px-2 py-0.5"
                      >
                        {conversion.status}
                      </Badge>
                      <div className="text-[11px] text-muted-foreground flex items-center gap-1 justify-end mt-1">
                        <Clock className="w-3 h-3" />
                        {conversion.time}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
