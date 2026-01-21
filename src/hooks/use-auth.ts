'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { User, Session, AuthError } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  error: AuthError | null;
}

interface UseAuthReturn extends AuthState {
  signInWithGoogle: () => Promise<void>;
  signInWithPhone: (phone: string) => Promise<{ error: AuthError | null }>;
  verifyOtp: (phone: string, token: string) => Promise<{ error: AuthError | null }>;
  signInWithMagicLink: (email: string) => Promise<{ error: AuthError | null }>;
  signInWithPassword: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signUp: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    isLoading: true,
    error: null,
  });

  const supabase = createClient();

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          setState(prev => ({ ...prev, error, isLoading: false }));
          return;
        }

        setState({
          user: session?.user ?? null,
          session,
          isLoading: false,
          error: null,
        });
      } catch {
        setState(prev => ({ ...prev, isLoading: false }));
      }
    };

    initAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setState(prev => ({
          ...prev,
          user: session?.user ?? null,
          session,
          error: null,
        }));

        // Handle specific events
        if (event === 'SIGNED_OUT') {
          setState(prev => ({ ...prev, user: null, session: null }));
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase.auth]);

  const signInWithGoogle = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/callback?next=/emergency`,
      },
    });

    if (error) {
      setState(prev => ({ ...prev, error, isLoading: false }));
    }
  }, [supabase.auth]);

  const signInWithPhone = useCallback(async (phone: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    const { error } = await supabase.auth.signInWithOtp({
      phone,
    });

    setState(prev => ({ ...prev, isLoading: false, error }));
    return { error };
  }, [supabase.auth]);

  const verifyOtp = useCallback(async (phone: string, token: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    const { error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms',
    });

    setState(prev => ({ ...prev, isLoading: false, error }));
    return { error };
  }, [supabase.auth]);

  const signInWithMagicLink = useCallback(async (email: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/callback?next=/emergency`,
      },
    });

    setState(prev => ({ ...prev, isLoading: false, error }));
    return { error };
  }, [supabase.auth]);

  const signInWithPassword = useCallback(async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setState(prev => ({ ...prev, isLoading: false, error }));
    return { error };
  }, [supabase.auth]);

  const signUp = useCallback(async (email: string, password: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/callback?next=/emergency`,
      },
    });

    setState(prev => ({ ...prev, isLoading: false, error }));
    return { error };
  }, [supabase.auth]);

  const signOut = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    const { error } = await supabase.auth.signOut();

    if (error) {
      setState(prev => ({ ...prev, error, isLoading: false }));
    } else {
      setState({ user: null, session: null, isLoading: false, error: null });
      window.location.href = '/login';
    }
  }, [supabase.auth]);

  const refreshSession = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true }));

    const { data: { session }, error } = await supabase.auth.refreshSession();

    setState({
      user: session?.user ?? null,
      session,
      isLoading: false,
      error,
    });
  }, [supabase.auth]);

  return {
    ...state,
    signInWithGoogle,
    signInWithPhone,
    verifyOtp,
    signInWithMagicLink,
    signInWithPassword,
    signUp,
    signOut,
    refreshSession,
  };
}
