import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';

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
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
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
        const adminPath = `admins/${currentUser.uid}`;
        const snap = await getDoc(doc(db, 'admins', currentUser.uid));
        setIsAdmin(snap.exists() && currentUser.emailVerified === true);
        void adminPath;
      } catch (err) {
        // Non-admins reading their own missing admin doc may succeed (null) or fail if rules forbid
        if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
          setIsAdmin(false);
        } else {
          handleFirestoreError(err, OperationType.GET, `admins/${currentUser.uid}`);
        }
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async (): Promise<User | null> => {
    setSigningIn(true);
    setAuthError(null);
    try {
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
