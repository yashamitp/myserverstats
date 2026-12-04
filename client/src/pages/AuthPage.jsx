import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SignIn, SignUp } from '@clerk/clerk-react';
import { dark } from '@clerk/themes';
import { useTheme } from '../contexts/ThemeContext';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const { resolvedTheme } = useTheme();
  const isRegister = searchParams.get('mode') === 'register';
  const isDark = resolvedTheme === 'dark';

  const clerkAppearance = useMemo(
    () => ({
      baseTheme: isDark ? dark : undefined,
      layout: {
        socialButtonsPlacement: 'bottom',
        socialButtonsVariant: 'blockButton',
        showOptionalFields: false,
      },
      variables: {
        colorPrimary: isDark ? '#FAFAFA' : '#18181B',
        colorPrimaryHover: isDark ? '#E4E4E7' : '#27272A',
        colorBackground: isDark ? '#111113' : '#FFFFFF',
        colorInputBackground: isDark ? '#09090B' : '#FAFAFA',
        colorInputText: isDark ? '#FAFAFA' : '#09090B',
        colorText: isDark ? '#FAFAFA' : '#09090B',
        colorTextSecondary: isDark ? '#A1A1AA' : '#52525B',
        colorNeutral: isDark ? '#FAFAFA' : '#09090B',
        colorBorder: isDark ? '#27272A' : '#E4E4E7',
        borderRadius: '0.5rem',
        fontSize: '0.875rem',
      },
      elements: {
        rootBox: 'w-full flex justify-center',
        card: 'bg-surface border border-line shadow-elevated rounded-lg w-full max-w-md p-6 sm:p-7',
        headerTitle: 'text-fg font-semibold text-lg tracking-tight text-center',
        headerSubtitle: 'text-fg-secondary text-xs text-center mt-1',
        socialButtonsBlockButton:
          'bg-subtle border border-line hover:bg-muted text-fg font-medium text-xs transition-colors py-2.5 rounded-md',
        socialButtonsBlockButtonText: 'text-fg font-medium text-xs',
        dividerLine: 'bg-line',
        dividerText: 'text-fg-muted text-[11px] font-medium uppercase tracking-wider px-2',
        formFieldLabel: 'text-fg font-medium text-xs mb-1.5',
        formFieldInput:
          'bg-canvas border border-line-strong text-fg placeholder-fg-muted rounded-md focus:border-signal focus:ring-1 focus:ring-signal text-sm px-3 py-2 transition-colors',
        formButtonPrimary:
          'bg-primary hover:opacity-90 text-primary-fg font-medium text-xs py-2.5 rounded-md transition-opacity mt-2',
        footerActionText: 'text-fg-secondary text-xs',
        footerActionLink: 'text-signal hover:opacity-80 font-semibold text-xs ml-1',
        identityPreviewText: 'text-fg text-xs font-medium',
        identityPreviewEditButton: 'text-signal text-xs font-medium',
        formFieldErrorText: 'text-rose-600 dark:text-rose-400 text-xs mt-1',
        alert:
          'bg-rose-500/10 border border-rose-500/25 text-rose-600 dark:text-rose-400 text-xs rounded-md p-3',
        otpCodeFieldInput:
          'bg-canvas border border-line-strong text-fg text-lg font-mono rounded-md focus:border-signal',
      },
    }),
    [isDark]
  );

  return (
    <div className="w-full flex justify-center">
      {isRegister ? (
        <SignUp
          routing="hash"
          signInUrl="/auth"
          fallbackRedirectUrl="/dashboard"
          appearance={clerkAppearance}
        />
      ) : (
        <SignIn
          routing="hash"
          signUpUrl="/auth?mode=register"
          fallbackRedirectUrl="/dashboard"
          appearance={clerkAppearance}
        />
      )}
    </div>
  );
}
