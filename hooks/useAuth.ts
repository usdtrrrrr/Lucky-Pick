"use client";

import { useCallback, useEffect, useState } from "react";
import { getAuthProvider } from "@/lib/auth";
import type { AuthCredentials, AuthSession, AuthState } from "@/types";

export interface UseAuthResult extends AuthState {
  isLoading: boolean;
  signIn: (credentials: AuthCredentials) => Promise<AuthSession>;
  signOut: () => Promise<void>;
}

const INITIAL_AUTH_STATE: AuthState = {
  status: "unauthenticated",
  user: null,
  session: null,
};

export function useAuth(): UseAuthResult {
  const [state, setState] = useState<AuthState>(INITIAL_AUTH_STATE);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const provider = getAuthProvider();
    const unsubscribe = provider.onAuthStateChange((nextState) => {
      setState(nextState);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const signIn = useCallback(async (credentials: AuthCredentials) => {
    const provider = getAuthProvider();
    return provider.signIn(credentials);
  }, []);

  const signOut = useCallback(async () => {
    const provider = getAuthProvider();
    await provider.signOut();
  }, []);

  return {
    ...state,
    isLoading,
    signIn,
    signOut,
  };
}
