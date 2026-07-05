import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  type AuthSessionResponse,
  type AuthStateResponse,
  clearAuthSession,
  fetchCurrentUser,
  loadAuthSession,
  saveAuthSession,
} from '@/lib/auth';

type AuthSessionContextValue = {
  isHydrated: boolean;
  accessToken: string | null;
  authState: AuthStateResponse | null;
  setAuthenticatedSession: (session: AuthSessionResponse) => Promise<void>;
  updateAuthState: (state: AuthStateResponse) => void;
  signOut: () => Promise<void>;
  refreshAuthState: () => Promise<AuthStateResponse | null>;
  isProSimulated: boolean;
  toggleProSimulation: (enabled: boolean) => Promise<void>;
};

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

/**
 * Expone la sesion autenticada e hidrata el estado del usuario al arrancar la app.
 */
export function AuthSessionProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [rawAuthState, setRawAuthState] = useState<AuthStateResponse | null>(null);
  const [isProSimulated, setIsProSimulated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const hydrateAuthSession = async () => {
      try {
        const storedSession = await loadAuthSession();
        const storedSimulated = await AsyncStorage.getItem('emprendex:is_pro_simulated');
        
        if (storedSimulated === 'true' && !cancelled) {
          setIsProSimulated(true);
        }

        if (!storedSession) {
          return;
        }

        const nextAuthState = await fetchCurrentUser(storedSession.accessToken);

        if (cancelled) {
          return;
        }

        setAccessToken(storedSession.accessToken);
        setRawAuthState(nextAuthState);
      } catch {
        await clearAuthSession();

        if (!cancelled) {
          setAccessToken(null);
          setRawAuthState(null);
        }
      } finally {
        if (!cancelled) {
          setIsHydrated(true);
        }
      }
    };

    void hydrateAuthSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const authState = useMemo<AuthStateResponse | null>(() => {
    if (!rawAuthState) return null;
    if (!isProSimulated) return rawAuthState;

    return {
      ...rawAuthState,
      user: {
        ...rawAuthState.user,
        enabledModuleIds: Array.from(
          new Set([...rawAuthState.user.enabledModuleIds, 'calendario', 'reportes', 'alertas-pro'])
        ),
        activeSubscription: {
          id: 'simulated-pro-sub',
          planName: 'Pro Simulado',
          period: 'Mensual',
          price: '39.00',
          endsAt: new Date(Date.now() + 86400000 * 365).toISOString(),
          isActive: true,
          isPremium: true,
        },
      },
    };
  }, [rawAuthState, isProSimulated]);

  const value = useMemo<AuthSessionContextValue>(() => {
    return {
      isHydrated,
      accessToken,
      authState,
      isProSimulated,
      setAuthenticatedSession: async (session) => {
        await saveAuthSession(session);
        setAccessToken(session.accessToken);
        setRawAuthState({
          requiresOnboarding: session.requiresOnboarding,
          user: session.user,
        });
      },
      updateAuthState: (state) => {
        setRawAuthState(state);
      },
      signOut: async () => {
        await clearAuthSession();
        await AsyncStorage.removeItem('emprendex:is_pro_simulated');
        setAccessToken(null);
        setRawAuthState(null);
        setIsProSimulated(false);
      },
      refreshAuthState: async () => {
        if (!accessToken) {
          return null;
        }

        try {
          const nextAuthState = await fetchCurrentUser(accessToken);
          setRawAuthState(nextAuthState);
          return nextAuthState;
        } catch {
          await clearAuthSession();
          setAccessToken(null);
          setRawAuthState(null);
          return null;
        }
      },
      toggleProSimulation: async (enabled) => {
        setIsProSimulated(enabled);
        await AsyncStorage.setItem('emprendex:is_pro_simulated', enabled ? 'true' : 'false');
      },
    };
  }, [accessToken, authState, isHydrated, isProSimulated]);

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

/**
 * Hook de acceso unico al contexto de autenticacion de la aplicacion.
 */
export function useAuthSession() {
  const context = useContext(AuthSessionContext);

  if (!context) {
    throw new Error('useAuthSession must be used within AuthSessionProvider');
  }

  return context;
}
