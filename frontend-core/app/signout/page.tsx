'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth-store';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function SignOutPage() {
  const router = useRouter();
  const signOut = useAuthStore((s) => s.signOut);
  const started = useRef(false);

  useEffect(() => {
    // StrictMode runs effects twice in development. A second sign-out would find no session
    // and report success even when the first one failed.
    if (started.current) return;
    started.current = true;

    (async () => {
      await signOut();
      const authError = useAuthStore.getState().error;
      if (authError) toast.error(authError);
      else toast.success('Signed out successfully');
      router.replace('/signin');
    })();
  }, [signOut, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#1a1310]">
      <Loader2 className="h-6 w-6 animate-spin text-red-400" />
      <p className="text-sm text-stone-400">Signing you out...</p>
    </div>
  );
}
