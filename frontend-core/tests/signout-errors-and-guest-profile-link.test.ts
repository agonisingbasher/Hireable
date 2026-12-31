import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { UserProfile } from '@/types';

const hoisted = vi.hoisted(() => ({
  replace: vi.fn(),
  refresh: vi.fn(),
  signOut: vi.fn(),
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
}));

vi.mock('next/navigation', () => {
  const router = { replace: hoisted.replace, refresh: hoisted.refresh, push: vi.fn() };
  return {
    useRouter: () => router,
    usePathname: () => '/dashboard',
    useSearchParams: () => new URLSearchParams(),
  };
});

vi.mock('sonner', () => ({
  toast: { error: hoisted.toastError, success: hoisted.toastSuccess, info: vi.fn() },
}));

vi.mock('@/lib/supabase-client', () => ({
  isSupabaseConfigured: true,
  supabase: { auth: { signOut: hoisted.signOut } },
}));

vi.mock('@/lib/client-cleanup', () => ({
  clearUserBrowserState: vi.fn().mockResolvedValue(undefined),
}));

import SignInPage from '@/app/signin/page';
import SignOutPage from '@/app/signout/page';
import { DashboardSidebar } from '@/components/dashboard/Sidebar';
import { useAuthStore } from '@/stores/auth-store';

const student: UserProfile = {
  id: 'student-1',
  email: 'student@example.com',
  displayName: 'Asha Student',
  role: 'student',
  createdAt: '2026-01-01T00:00:00.000Z',
  targetLocations: [],
  skills: [],
  projects: [],
  isPremium: false,
};

function renderSidebar() {
  return render(React.createElement(DashboardSidebar, { collapsed: false, onToggle: vi.fn() }));
}

beforeEach(() => {
  vi.clearAllMocks();
  hoisted.signOut.mockResolvedValue({ error: null });
  useAuthStore.setState({ user: null, error: null, isLoading: false });
});

afterEach(cleanup);

describe('/signout', () => {
  it('confirms a clean sign-out and goes to /signin', async () => {
    render(React.createElement(SignOutPage));

    await waitFor(() => expect(hoisted.replace).toHaveBeenCalledWith('/signin'));
    expect(hoisted.toastSuccess).toHaveBeenCalledWith('Signed out successfully');
    expect(hoisted.toastError).not.toHaveBeenCalled();
  });

  it('shows the error when Supabase returns one', async () => {
    hoisted.signOut.mockResolvedValue({ error: { message: 'Session service is down' } });
    render(React.createElement(SignOutPage));

    await waitFor(() => expect(hoisted.toastError).toHaveBeenCalledWith('Session service is down'));
    expect(hoisted.toastSuccess).not.toHaveBeenCalled();
    expect(hoisted.replace).toHaveBeenCalledWith('/signin');
  });

  it('shows the error when signing out throws', async () => {
    hoisted.signOut.mockRejectedValue(new Error('Supabase is not configured.'));
    render(React.createElement(SignOutPage));

    await waitFor(() => expect(hoisted.toastError).toHaveBeenCalledWith('Supabase is not configured.'));
    expect(hoisted.toastSuccess).not.toHaveBeenCalled();
  });

  it('signs out once under StrictMode, so a failure is not followed by a success message', async () => {
    // The first attempt removes the local session, so a second one would report success.
    hoisted.signOut
      .mockResolvedValueOnce({ error: { message: 'Session service is down' } })
      .mockResolvedValue({ error: null });
    render(React.createElement(React.StrictMode, null, React.createElement(SignOutPage)));

    await waitFor(() => expect(hoisted.replace).toHaveBeenCalledWith('/signin'));
    expect(hoisted.signOut).toHaveBeenCalledTimes(1);
    expect(hoisted.toastError).toHaveBeenCalledTimes(1);
    expect(hoisted.toastSuccess).not.toHaveBeenCalled();
  });
});

describe('/signin', () => {
  it('drops an error left over from another screen', async () => {
    useAuthStore.setState({ error: 'Supabase is not configured.' });
    render(React.createElement(SignInPage));

    await waitFor(() => expect(useAuthStore.getState().error).toBeNull());
    expect(screen.queryByText('Supabase is not configured.')).not.toBeInTheDocument();
  });
});

describe('dashboard sidebar', () => {
  it('links guests straight to the profile preview and keeps Sign In on /auth', () => {
    renderSidebar();

    expect(screen.getByTitle('View Profile Settings')).toHaveAttribute('href', '/dashboard/profile');
    expect(screen.getByLabelText('Sign In')).toHaveAttribute('href', '/auth?mode=login');
  });

  it('reports a failed sign-out, since /signin clears the stored error', async () => {
    useAuthStore.setState({ user: student });
    hoisted.signOut.mockResolvedValue({ error: { message: 'Session service is down' } });
    renderSidebar();

    fireEvent.click(screen.getByLabelText('Sign out'));

    await waitFor(() => expect(hoisted.toastError).toHaveBeenCalledWith('Session service is down'));
    expect(hoisted.replace).toHaveBeenCalledWith('/signin');
  });
});
