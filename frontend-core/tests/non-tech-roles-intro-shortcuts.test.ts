import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const routerPush = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: routerPush, replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('next/image', () => ({
  default: () => null,
}));

vi.mock('framer-motion', async () => {
  const React = await import('react');
  const motion = new Proxy(
    {},
    {
      get: (_target, prop) =>
        React.forwardRef(function MotionMock(props: Record<string, unknown>, ref: unknown) {
          const { children, ...rest } = props as { children?: React.ReactNode };
          const domProps = Object.fromEntries(
            Object.entries(rest).filter(
              ([key]) =>
                !['initial', 'animate', 'exit', 'transition', 'variants', 'whileHover', 'whileTap', 'layout'].includes(key),
            ),
          );
          return React.createElement(String(prop), { ...domProps, ref }, children);
        }),
    },
  );
  return {
    motion,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    useReducedMotion: () => true,
    useMotionValue: (initial: number) => ({ get: () => initial, set: vi.fn() }),
    useSpring: (value: unknown) => value,
  };
});

vi.mock('@/components/brand/hireable-logo', () => ({
  HireableLogo: () => null,
}));

vi.mock('@/lib/supabase-client', () => ({
  isSupabaseConfigured: false,
  supabase: {
    auth: {
      getUser: vi.fn(async () => ({ data: { user: null } })),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    },
  },
}));

vi.mock('@/stores/auth-store', () => ({
  useAuthStore: Object.assign(
    (selector?: (state: { user: null; setUser: ReturnType<typeof vi.fn> }) => unknown) => {
      const state = { user: null, setUser: vi.fn() };
      return selector ? selector(state) : state;
    },
    { setState: vi.fn() },
  ),
}));

vi.mock('@/lib/tour-storage', () => ({
  setTourCompleted: vi.fn(async () => undefined),
}));

vi.mock('@/lib/signup-draft', () => ({
  loadPendingSignupDraft: () => null,
  loadPendingSignupDocuments: async () => null,
  savePendingSignupDraft: vi.fn(),
  savePendingSignupDocuments: vi.fn(async () => undefined),
  clearPendingSignup: vi.fn(async () => undefined),
}));

import { COMMON_ROLES } from '../components/auth/SignUpWizard';
import {
  IntroSequence,
  isEditableEventTarget,
  TARGET_ROLE_OPTIONS,
} from '../components/onboarding/IntroSequence';
import { filterRoles, STANDARD_ROLES } from '../lib/roles';

const NON_TECH_ROLES = [
  'Accounts / Finance Intern',
  'HR Coordinator / Trainee',
  'Operations / Business Analyst',
  'Content / Documentation Associate',
  'Marketing / Sales Trainee',
];

afterEach(() => {
  cleanup();
  routerPush.mockClear();
});

describe('non-tech role tracks (issue #26)', () => {
  it('includes every non-tech role in all role lists', () => {
    const targetTitles = TARGET_ROLE_OPTIONS.map((option) => option.title);
    for (const role of NON_TECH_ROLES) {
      expect(STANDARD_ROLES).toContain(role);
      expect(COMMON_ROLES).toContain(role);
      expect(targetTitles).toContain(role);
    }
  });

  it('finds non-tech roles through filterRoles()', () => {
    expect(filterRoles('finance')).toContain('Accounts / Finance Intern');
    expect(filterRoles('hr')).toContain('HR Coordinator / Trainee');
    expect(filterRoles('operations')).toContain('Operations / Business Analyst');
    expect(filterRoles('documentation')).toContain('Content / Documentation Associate');
    expect(filterRoles('marketing')).toContain('Marketing / Sales Trainee');
  });
});

describe('isEditableEventTarget (issue #26)', () => {
  it('treats text-entry controls as editable', () => {
    expect(isEditableEventTarget(document.createElement('input'))).toBe(true);
    expect(isEditableEventTarget(document.createElement('textarea'))).toBe(true);
    expect(isEditableEventTarget(document.createElement('select'))).toBe(true);

    const editable = document.createElement('div');
    editable.contentEditable = 'true';
    expect(isEditableEventTarget(editable)).toBe(true);

    const editableAttr = document.createElement('div');
    editableAttr.setAttribute('contenteditable', 'true');
    expect(isEditableEventTarget(editableAttr)).toBe(true);

    const combobox = document.createElement('div');
    combobox.setAttribute('role', 'combobox');
    const inner = document.createElement('span');
    combobox.appendChild(inner);
    expect(isEditableEventTarget(inner)).toBe(true);
  });

  it('does not treat buttons, plain elements or null as editable', () => {
    expect(isEditableEventTarget(document.createElement('button'))).toBe(false);
    expect(isEditableEventTarget(document.createElement('div'))).toBe(false);
    expect(isEditableEventTarget(null)).toBe(false);
  });
});

describe('IntroSequence keyboard guards (issue #26)', () => {
  it('ignores ArrowLeft, ArrowRight, and Enter inside inputs, selects, and buttons while Escape dismisses', () => {
    const onClose = vi.fn();
    render(React.createElement(IntroSequence, { open: true, onClose }));

    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'Step 2 of 5');

    const roleSelect = screen.getByLabelText(/Select Technical Discipline/i);
    fireEvent.keyDown(roleSelect, { key: 'ArrowRight' });
    fireEvent.keyDown(roleSelect, { key: 'ArrowLeft' });
    fireEvent.keyDown(roleSelect, { key: 'Enter' });
    expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'Step 2 of 5');

    fireEvent.change(roleSelect, { target: { value: 'custom' } });
    const customInput = screen.getByPlaceholderText(/Enter custom target role/i);
    fireEvent.keyDown(customInput, { key: 'ArrowRight' });
    fireEvent.keyDown(customInput, { key: 'ArrowLeft' });
    fireEvent.keyDown(customInput, { key: 'Enter' });
    expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'Step 2 of 5');

    const backButton = screen.getByRole('button', { name: /Back/i });
    fireEvent.keyDown(backButton, { key: 'ArrowRight' });
    fireEvent.keyDown(backButton, { key: 'Enter' });
    expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'Step 2 of 5');

    fireEvent.keyDown(customInput, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(routerPush).toHaveBeenCalledWith('/dashboard');
  });
});
