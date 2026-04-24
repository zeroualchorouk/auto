'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User } from './types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isManager: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Simplified AuthProvider for the public dashboard version
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user] = useState<User | null>({
    id: 'admin',
    email: 'admin@automaster.dz',
    name: 'المشرف',
    role: 'manager'
  });

  const login = async () => true;
  const logout = async () => {};

  return (
    <AuthContext.Provider value={{
      user,
      isLoading: false,
      login,
      logout,
      isManager: true, // Always true as logic is removed as per user request
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
