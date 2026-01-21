'use client';

import { useState } from 'react';
import { GoogleButton } from '@/components/auth/google-button';
import { PhoneAuth } from '@/components/auth/phone-auth';
import { MagicLink } from '@/components/auth/magic-link';
import { EmailPassword } from '@/components/auth/email-password';
import { cn } from '@/lib/utils';
import { ChevronLeft, Phone, Mail, KeyRound, Plus } from 'lucide-react';

type AuthMethod = 'options' | 'phone' | 'magic-link' | 'email-password';

export default function LoginPage() {
  const [authMethod, setAuthMethod] = useState<AuthMethod>('options');

  const renderAuthMethod = () => {
    switch (authMethod) {
      case 'phone':
        return (
          <div className="space-y-4">
            <button
              onClick={() => setAuthMethod('options')}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="text-sm font-medium">Back</span>
            </button>
            <PhoneAuth />
          </div>
        );
      case 'magic-link':
        return (
          <div className="space-y-4">
            <button
              onClick={() => setAuthMethod('options')}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="text-sm font-medium">Back</span>
            </button>
            <MagicLink />
          </div>
        );
      case 'email-password':
        return (
          <div className="space-y-4">
            <button
              onClick={() => setAuthMethod('options')}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="text-sm font-medium">Back</span>
            </button>
            <EmailPassword />
          </div>
        );
      default:
        return (
          <div className="space-y-4">
            {/* Google OAuth */}
            <GoogleButton />

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-card px-3 text-muted-foreground">
                  or continue with
                </span>
              </div>
            </div>

            {/* Other auth options */}
            <div className="space-y-2.5">
              <button
                onClick={() => setAuthMethod('phone')}
                className={cn(
                  'w-full flex items-center justify-center gap-2.5 px-4 py-3',
                  'bg-background border border-border rounded-lg',
                  'text-sm font-medium text-foreground',
                  'transition-colors duration-150',
                  'hover:bg-muted hover:border-muted-foreground/30',
                  'focus:outline-none focus:ring-2 focus:ring-ring/50'
                )}
              >
                <Phone className="h-4 w-4 text-muted-foreground" />
                Phone Number
              </button>

              <button
                onClick={() => setAuthMethod('magic-link')}
                className={cn(
                  'w-full flex items-center justify-center gap-2.5 px-4 py-3',
                  'bg-background border border-border rounded-lg',
                  'text-sm font-medium text-foreground',
                  'transition-colors duration-150',
                  'hover:bg-muted hover:border-muted-foreground/30',
                  'focus:outline-none focus:ring-2 focus:ring-ring/50'
                )}
              >
                <Mail className="h-4 w-4 text-muted-foreground" />
                Email Magic Link
              </button>

              <button
                onClick={() => setAuthMethod('email-password')}
                className={cn(
                  'w-full flex items-center justify-center gap-2.5 px-4 py-3',
                  'bg-background border border-border rounded-lg',
                  'text-sm font-medium text-foreground',
                  'transition-colors duration-150',
                  'hover:bg-muted hover:border-muted-foreground/30',
                  'focus:outline-none focus:ring-2 focus:ring-ring/50'
                )}
              >
                <KeyRound className="h-4 w-4 text-muted-foreground" />
                Email &amp; Password
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Safe area */}
      <div className="h-[env(safe-area-inset-top)]" />

      <div className="relative flex-1 flex flex-col justify-center px-5 py-10">
        <div className="mx-auto w-full max-w-sm">
          {/* Logo and Branding */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-primary rounded-xl flex items-center justify-center">
              <Plus className="h-8 w-8 text-white" strokeWidth={2.5} />
            </div>
            <h1 className="font-display text-2xl font-semibold text-foreground mb-1">
              First Aid Fast
            </h1>
            <p className="text-muted-foreground text-sm">
              Professional emergency guidance
            </p>
          </div>

          {/* Main card */}
          <div className="bg-card rounded-lg p-5 shadow-sm border border-border">
            <h2 className="font-display text-base font-semibold text-foreground text-center mb-5">
              Get Started
            </h2>
            {renderAuthMethod()}
          </div>

          {/* Info message */}
          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground leading-relaxed max-w-[280px] mx-auto">
              Access emergency guidance anytime, anywhere — even offline.
            </p>
          </div>

          {/* Emergency call link */}
          <div className="mt-5 text-center">
            <a
              href="tel:911"
              className={cn(
                'inline-flex items-center gap-2 px-4 py-2 rounded-lg',
                'bg-[hsl(var(--critical))]/10 text-[hsl(var(--critical))] font-medium text-sm',
                'hover:bg-[hsl(var(--critical))]/15',
                'transition-colors'
              )}
            >
              <Phone className="h-4 w-4" />
              In an emergency? Call 911
            </a>
          </div>
        </div>
      </div>

      {/* Terms footer */}
      <div className="relative px-5 py-4">
        <div className="h-[env(safe-area-inset-bottom)]" />
        <p className="text-[10px] text-muted-foreground/70 text-center">
          By continuing, you agree to our{' '}
          <a href="/terms" className="underline hover:text-muted-foreground">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="/privacy" className="underline hover:text-muted-foreground">
            Privacy Policy
          </a>
        </p>
      </div>
    </div>
  );
}
