'use client';

import React, { Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { AuthCanvas } from '@/components/auth/AuthCanvas';
import { safeInternalPath } from '@/lib/auth-routing';
import { useAuthStore } from '@/stores/auth-store';

function SignInPageContent() {
  const searchParams = useSearchParams();
  const clearError = useAuthStore((state) => state.clearError);
  const redirectTo = safeInternalPath(searchParams.get('redirectTo') || searchParams.get('redirect'));

  // Errors left over from sign-out or another screen do not belong on a fresh sign-in form.
  useEffect(() => {
    clearError();
  }, [clearError]);

  return <AuthCanvas initialMode="login" redirectTo={redirectTo} />;
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#1a1310]" />}>
      <SignInPageContent />
    </Suspense>
  );
}
