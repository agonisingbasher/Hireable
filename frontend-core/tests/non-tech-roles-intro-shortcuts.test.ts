import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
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
  };
});

vi.mock('@/components/brand/hireable-logo', () => ({
  HireableLogo: () => null,
}));

vi.mock('@/lib/supabase-client', () => ({
  supabase: {
    auth: {
      getUser: vi.fn(async () => ({ data: { user: null } })),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    },
  },
}));

vi.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({ user: null, setUser: vi.fn() }),
}));

vi.mock('@/lib/tour-storage', () => ({
  hasSeenIntro: () => false,
  markIntroSeen: vi.fn(),
}));

vi.mock('@/lib/signup-draft', () => ({
  loadSignupDraft: () => null,
  saveSignupDraft: vi.fn(),
  clearSignupDraft: vi.fn(),
}));

import { COMMON_ROLES } from '../components/auth/SignUpWizard';
import {
  isEditableEventTarget,
  TARGET_ROLE_OPTIONS,
} from '../components/onboarding/IntroSequence';
import { STANDARD_ROLES } from '../lib/roles';

const NON_TECH_ROLES = [
  'Accounts / Finance Intern',
  'HR Coordinator / Trainee',
  'Operations / Business Analyst',
  'Content / Documentation Associate',
  'Marketing / Sales Trainee',
];

describe('non-tech role tracks (issue #26)', () => {
  it('includes every non-tech role in all role lists', () => {
    const targetTitles = TARGET_ROLE_OPTIONS.map((option) => option.title);
    for (const role of NON_TECH_ROLES) {
      expect(STANDARD_ROLES).toContain(role);
      expect(COMMON_ROLES).toContain(role);
      expect(targetTitles).toContain(role);
    }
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
