'use client';

import { useClerk } from '@clerk/nextjs';
import { useCallback } from 'react';

/**
 * Sends a guest who tries something that needs an account straight to the sign-in page, which
 * brings them back to the page they were on afterwards (FR-AUTH-002).
 */
export function useSignIn(): () => void {
  const clerk = useClerk();
  return useCallback(() => {
    void clerk.redirectToSignIn({ redirectUrl: window.location.href });
  }, [clerk]);
}
