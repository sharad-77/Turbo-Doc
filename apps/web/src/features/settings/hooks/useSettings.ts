'use client';

import { useState } from 'react';
import { useChangePasswordMutation, useProfileQuery, useUpdateEmailMutation } from '@/api';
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
  accounts: [{ accountId: 'acc_1', providerId: 'credential' }],
};

export function useSettings() {
  const { data: profile } = useProfileQuery();
  const updateEmailMutation = useUpdateEmailMutation();
  const changePasswordMutation = useChangePasswordMutation();

  const effectiveProfile = profile || FALLBACK_PROFILE;

  const [emailData, setEmailData] = useState({ newEmail: '' });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const hasCredentialAccount = effectiveProfile.accounts?.some(
    acc => acc.providerId === 'credential'
  );
  const isOAuthOnly = !hasCredentialAccount && (effectiveProfile.accounts?.length || 0) > 0;
  const oauthProvider = effectiveProfile.accounts?.find(
    acc => acc.providerId !== 'credential'
  )?.providerId;

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailData.newEmail.trim()) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailData.newEmail.trim())) return;

    try {
      updateEmailMutation.mutate(
        { email: emailData.newEmail.trim() },
        {
          onSuccess: () => {
            setEmailData({ newEmail: '' });
          },
        }
      );
    } catch {
      // offline preview mode
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      return;
    }

    if (passwordData.newPassword.length < 8) return;
    if (passwordData.newPassword !== passwordData.confirmPassword) return;

    try {
      changePasswordMutation.mutate(
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        },
        {
          onSuccess: () => {
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
          },
        }
      );
    } catch {
      // offline preview mode
    }
  };

  return {
    state: {
      profile: effectiveProfile,
      emailData,
      passwordData,
      isOAuthOnly,
      oauthProvider,
      isLoading: false,
      isUpdatingEmail: updateEmailMutation.isPending,
      isChangingPassword: changePasswordMutation.isPending,
    },
    actions: {
      setEmailData,
      setPasswordData,
      handleEmailSubmit,
      handlePasswordSubmit,
    },
  };
}
