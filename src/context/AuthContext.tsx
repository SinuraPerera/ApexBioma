import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  loadActiveLocalAccount,
  saveActiveAccountSnapshot,
  signInLocalAccount,
  signOutLocalAccount,
  signUpLocalAccount,
  type LocalAccount,
} from '../services/authService';
import { useAcademy } from './AcademyContext';
import { usePreferences } from './PreferencesContext';

interface AuthContextValue {
  account: LocalAccount | null;
  authModalOpen: boolean;
  authMode: 'signin' | 'signup';
  openAuthModal: (mode?: 'signin' | 'signup') => void;
  closeAuthModal: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { prefs, replacePreferences } = usePreferences();
  const { academy, replaceAcademyProgress } = useAcademy();
  const [account, setAccount] = useState<LocalAccount | null>(() => loadActiveLocalAccount());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  useEffect(() => {
    if (account) {
      saveActiveAccountSnapshot(account.id, prefs, academy);
    }
  }, [account?.id, prefs, academy]);

  const openAuthModal = useCallback((mode: 'signin' | 'signup' = 'signin') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const signIn = useCallback(async (email: string, password: string) => {
    const nextAccount = await signInLocalAccount({ email, password });
    replacePreferences(nextAccount.preferences);
    replaceAcademyProgress(nextAccount.academy);
    setAccount(nextAccount);
    setAuthModalOpen(false);
  }, [replaceAcademyProgress, replacePreferences]);

  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const nextAccount = await signUpLocalAccount({
      name,
      email,
      password,
      preferences: prefs,
      academy,
    });
    setAccount(nextAccount);
    setAuthModalOpen(false);
  }, [academy, prefs]);

  const signOut = useCallback(() => {
    signOutLocalAccount();
    setAccount(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        account,
        authModalOpen,
        authMode,
        openAuthModal,
        closeAuthModal,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
