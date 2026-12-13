'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@repo/ui/components/ui/avatar';
import { Badge } from '@repo/ui/components/ui/badge';
import { Button } from '@repo/ui/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/ui/card';
import { Input } from '@repo/ui/components/ui/input';
import { Label } from '@repo/ui/components/ui/label';
import { format } from 'date-fns';
import { Calendar, Check, Crown, Loader2, Save, Upload, User } from 'lucide-react';
import Link from 'next/link';
import { useProfile } from './hooks/useProfile';

export function ProfileView() {
  const { state, actions } = useProfile();
  const { profile, stats, userPlan, formData, isLoading, isSaving } = state;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-5xl mx-auto py-12 text-center">
        <p className="text-muted-foreground">Failed to load profile details</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-space-grotesk font-bold tracking-tight mb-1.5">
          Account Profile
        </h1>
        <p className="text-sm text-muted-foreground">Manage your identity, personal details, and plan status.</p>
      </div>

      {/* Profile Card */}
      <Card className="rounded-2xl border-border/70 shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-space-grotesk font-semibold flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={actions.handleSubmit} className="space-y-6">
            {/* Avatar Section */}
            <div className="flex items-center gap-5">
              <Avatar className="w-20 h-20 rounded-2xl border border-border/80">
                <AvatarImage src={profile.image || ''} />
                <AvatarFallback className="text-xl font-semibold bg-primary/10 text-primary">
                  {actions.getInitials(profile.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <Button type="button" variant="outline" size="sm" disabled className="h-9">
                  <Upload className="w-3.5 h-3.5 mr-1.5" />
                  Upload Photo
                </Button>
                <p className="text-xs text-muted-foreground mt-1.5">
                  JPG, PNG or WEBP. Max 2MB.
                </p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <Label htmlFor="name" className="text-xs font-medium text-muted-foreground">Full Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={e =>
                    actions.setFormData({ ...formData, name: e.target.value })
                  }
                  className="mt-1.5 h-10 rounded-xl"
                  placeholder="Enter your name"
                  required
                />
              </div>
              <div>
                <Label htmlFor="phoneNumber" className="text-xs font-medium text-muted-foreground">Phone Number</Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={e =>
                    actions.setFormData({ ...formData, phoneNumber: e.target.value })
                  }
                  className="mt-1.5 h-10 rounded-xl"
                  placeholder="Enter your phone number"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="email" className="text-xs font-medium text-muted-foreground">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={e =>
                    actions.setFormData({ ...formData, email: e.target.value })
                  }
                  className="mt-1.5 h-10 rounded-xl"
                  placeholder="Enter your email"
                  required
                />
                {!profile.emailVerified && (
                  <p className="text-xs text-amber-500 mt-1.5">Email address is unverified</p>
                )}
              </div>
            </div>

            <Button
              type="submit"
              className="w-full md:w-auto h-10"
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Subscription Card */}
      <Card className="rounded-2xl border-border/70 shadow-xs">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-space-grotesk font-semibold flex items-center gap-2">
            <Crown className="w-4 h-4 text-primary" />
            Current Subscription
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl border border-border/60 bg-muted/20">
            <div>
              <h3 className="font-semibold text-sm">
                {userPlan?.displayName || profile.plan}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Full access to cloud conversions and tools
              </p>
            </div>
            <Badge variant={userPlan?.name === 'PRO' ? 'default' : 'outline'} className="text-xs">
              {userPlan?.name || profile.plan}
            </Badge>
          </div>

          {/* Plan Features */}
          {userPlan?.features && userPlan.features.length > 0 && (
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Included Features
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {userPlan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="text-muted-foreground">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-muted-foreground pt-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>Member since {format(new Date(profile.createdAt), 'MMMM yyyy')}</span>
          </div>

          {userPlan?.name !== 'PRO' && (
            <Link href="/pricing" className="block w-full pt-1">
              <Button className="w-full h-10">
                Upgrade to Pro
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>

      {/* Account Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <Card className="rounded-2xl border-border/70 shadow-xs">
          <CardContent className="p-5 text-center">
            <div className="text-2xl font-bold tracking-tight mb-1">{stats?.totalFiles || 0}</div>
            <p className="text-xs text-muted-foreground">Total Files</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/70 shadow-xs">
          <CardContent className="p-5 text-center">
            <div className="text-2xl font-bold tracking-tight mb-1">{stats?.todayConversions || 0}</div>
            <p className="text-xs text-muted-foreground">Today&apos;s Conversions</p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border/70 shadow-xs">
          <CardContent className="p-5 text-center">
            <div className="text-2xl font-bold tracking-tight mb-1">
              {actions.formatStorage(stats?.storageUsed || 0)} GB
            </div>
            <p className="text-xs text-muted-foreground">Storage Used</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
