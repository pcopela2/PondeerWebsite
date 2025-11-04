'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { CurrentUser } from '@/types';

interface AuthContextType {
  currentUser: CurrentUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, firstName?: string, lastName?: string, role?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCurrentUser = async () => {
    try {
      console.log('[AuthContext] Checking authentication...');
      const res = await fetch('/api/auth/me');
      console.log('[AuthContext] Auth check response:', res.status);
      if (res.ok) {
        const data = await res.json();
        console.log('[AuthContext] User data:', data.data?.user);
        setCurrentUser(data.data.user);
      } else {
        console.log('[AuthContext] No authenticated user');
        setCurrentUser(null);
      }
    } catch (error) {
      console.error('[AuthContext] Auth check failed:', error);
      setCurrentUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      
      if (res.ok) {
        // Login successful - set the user data from the response
        console.log('[AuthContext] Login successful, setting user:', data.data.user);
        setCurrentUser(data.data.user);
        setIsLoading(false); // Make sure loading is false
        return true;
      } else {
        // Login failed - log the error for debugging
        console.error('Login failed:', data.error || 'Unknown error');
        return false;
      }
    } catch (error) {
      // Network or other error occurred
      console.error('Login request failed:', error);
      return false;
    }
  };

  const register = async (
    email: string,
    password: string,
    firstName?: string,
    lastName?: string,
    role?: string
  ): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, firstName, lastName, role: role || 'USER' }),
      });

      const data = await res.json();
      
      if (res.ok) {
        // Registration successful - set the user data from the response
        setCurrentUser(data.data.user);
        return true;
      } else {
        // Registration failed - log the error for debugging
        console.error('Registration failed:', data.error || 'Unknown error');
        return false;
      }
    } catch (error) {
      // Network or other error occurred
      console.error('Registration request failed:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setCurrentUser(null);
    } catch {
      setCurrentUser(null);
    }
  };

  const refreshUser = async () => {
    await fetchCurrentUser();
  };

  return (
    <AuthContext.Provider value={{ currentUser, isLoading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
