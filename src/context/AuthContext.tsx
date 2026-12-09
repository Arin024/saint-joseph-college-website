import type { User } from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const BOOTSTRAPPED_ADMIN_EMAIL = 'christianarinze024@gmail.com';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signingIn: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
  ensureAuthInitialized: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [initStarted, setInitStarted] = useState(false);

  const ensureAuthInitialized = useCallback(async () => {
    setInitStarted(true);
  }, []);

  // Defer Firebase Auth SDK initialization until browser is idle or user opens portal/admissions
  useEffect(() => {
    if (initStarted) return;
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => setInitStarted(true), { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(() => setInitStarted(true), 600);
    return () => clearTimeout(timer);
  }, [initStarted]);

  useEffect(() => {
    if (!initStarted) return;
    let unsub: (() => void) | undefined;
    let active = true;

    async function initAuthListener() {
      const [{ onAuthStateChanged }, { doc, getDoc }, fb] = await Promise.all([
        import('firebase/auth'),
        import('firebase/firestore'),
        import('../lib/firebase'),
      ]);
      if (!active) return;

      unsub = onAuthStateChanged(fb.auth, async (currentUser) => {
        if (!active) return;
        setUser(currentUser);
        if (!currentUser) {
          setIsAdmin(false);
          setAuthReady(true);
          return;
        }

        const isBootstrappedAdmin =
          currentUser.emailVerified === true &&
          currentUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;

        if (isBootstrappedAdmin) {
          setIsAdmin(true);
          setAuthReady(true);
          return;
        }

        try {
          const snap = await getDoc(doc(fb.db, 'admins', currentUser.uid));
          if (!active) return;
          setIsAdmin(snap.exists() && currentUser.emailVerified === true);
        } catch (err) {
          if (
            err instanceof Error &&
            err.message.includes('Missing or insufficient permissions')
          ) {
            setIsAdmin(false);
          } else {
            fb.handleFirestoreError(err, fb.OperationType.GET, `admins/${currentUser.uid}`);
          }
        } finally {
          if (active) setAuthReady(true);
        }
      });
    }

    void initAuthListener();
    return () => {
      active = false;
      if (unsub) unsub();
    };
  }, [initStarted]);

  const signInWithGoogle = async (): Promise<User | null> => {
    setInitStarted(true);
    setSigningIn(true);
    setAuthError(null);
    try {
      const [{ signInWithPopup }, { auth, googleProvider }] = await Promise.all([
        import('firebase/auth'),
        import('../lib/firebase'),
      ]);
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to complete sign in. Please try again.';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError(message);
      }
      return null;
    } finally {
      setSigningIn(false);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    const [{ signOut }, { auth }] = await Promise.all([
      import('firebase/auth'),
      import('../lib/firebase'),
    ]);
    await signOut(auth);
  };

  const clearAuthError = () => setAuthError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        signingIn,
        authError,
        signInWithGoogle,
        signOutUser,
        clearAuthError,
        ensureAuthInitialized,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
