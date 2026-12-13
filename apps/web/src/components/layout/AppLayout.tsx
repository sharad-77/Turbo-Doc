'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

import { AppSidebar, MobileHeader } from '@/components/AppSidebar';
import { Footer } from '@/components/Footer';
import { Navigation } from '@/components/Navigation';

import { useAuthStore } from '@/store/useAuthStore';

import { SidebarInset, SidebarProvider } from '@repo/ui/components/ui/sidebar';

// Public marketing and legal pages that use top navigation & footer
const PUBLIC_MARKETING_ROUTES = [
  '/',
  '/signin',
  '/signup',
  '/privacy-policy',
  '/refund-policy',
  '/cancellation-policy',
  '/contact',
  '/not-found',
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { checkAuth } = useAuthStore();

  // Try checking auth in background without blocking UI
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  /*
   * Route protection is bypassed in frontend preview mode so you can
   * freely inspect and test all portal pages without a running backend.
   *
   * To restore strict auth redirects when backend is connected, re-enable:
   * const isGuestOnlyRoute = ['/signin', '/signup'].includes(pathname);
   * if (!isLoading && isAuthenticated && isGuestOnlyRoute) router.replace('/dashboard');
   * if (!isLoading && !isAuthenticated && !isPublicRoute) router.replace('/signin');
   */

  const isPublicMarketingPage = PUBLIC_MARKETING_ROUTES.includes(pathname);

  // Render Public Marketing Layout (Landing, Legal, Auth pages)
  if (isPublicMarketingPage) {
    const isHome = pathname === '/';
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Navigation />

        <main className={isHome ? 'flex-1' : 'flex-1 pt-24 px-4 sm:px-6 lg:px-8 pb-16'}>
          {children}
        </main>

        <Footer />
      </div>
    );
  }

  // Render Portal Dashboard Layout (Dashboard, Convert, Storage, Payments, Settings, Profile, etc.)
  return (
    <SidebarProvider defaultOpen>
      <div className="flex h-screen overflow-hidden w-full">
        <AppSidebar />

        <SidebarInset className="flex h-full flex-col">
          <MobileHeader />

          <main className="flex-1 overflow-y-auto p-4 pt-16 md:p-6 md:pt-6 lg:p-8">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
