"use client";

import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import { User, UserRole } from '../types';
import { PREDEFINED_USERS, MOCK_USER_DB_KEY } from '../constants'; // For simulated users

interface AuthContextType {
  currentUser: User | null;
  isLoading: boolean;
  login: (email: string, passwordAttempt: string) => Promise<User | null>;
  register: (email: string, passwordAttempt: string, role?: UserRole, isStoreOwner?: boolean) => Promise<User | null>;
  logout: () => void;
  updateCurrentUserData: (updates: Partial<User>) => void;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to simulate password hashing (DO NOT USE IN PRODUCTION)
const mockHashPassword = (password: string): string => `hashed_${password}`;
// Helper function to simulate password verification (DO NOT USE IN PRODUCTION)
const mockVerifyPassword = (passwordAttempt: string, storedHash: string): boolean => mockHashPassword(passwordAttempt) === storedHash;

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true); // Start with loading true to check localStorage
  const [error, setError] = useState<string | null>(null);

  const getSimulatedUserDB = useCallback((): User[] => {
    try {
      const dbString = localStorage.getItem(MOCK_USER_DB_KEY);
      if (dbString) {
        return JSON.parse(dbString) as User[];
      }
    } catch (e) {
      console.error("Failed to parse user DB from localStorage", e);
    }
    const initialUsers: User[] = PREDEFINED_USERS.map(u => ({
      id: u.id,
      email: u.email,
      role: u.role,
      passwordHash: mockHashPassword(u.password),
      ownedStoreId: u.role === 'store_owner' ? undefined : undefined, // Initially, no predefined owner has a store linked this way
    }));
    localStorage.setItem(MOCK_USER_DB_KEY, JSON.stringify(initialUsers));
    return initialUsers;
  }, []);
  
  const saveSimulatedUserDB = useCallback((db: User[]) => {
    try {
      localStorage.setItem(MOCK_USER_DB_KEY, JSON.stringify(db));
    } catch (e) {
      console.error("Failed to save user DB to localStorage", e);
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    try {
      const storedUserString = sessionStorage.getItem('currentUser');
      if (storedUserString) {
        const userFromSession = JSON.parse(storedUserString) as User;
        const usersDB = getSimulatedUserDB();
        const dbUser = usersDB.find(u => u.id === userFromSession.id);
        if (dbUser) {
          // Ensure the user from DB (which might have more up-to-date role/ownedStoreId from other sessions/logic) is used
          // And merge session data like ownedStoreId if it was updated more recently in this session
           const mergedUser = { ...dbUser, ownedStoreId: userFromSession.ownedStoreId || dbUser.ownedStoreId };
           const { passwordHash, ...userToStore } = mergedUser;
          setCurrentUser(userToStore);
        } else {
          sessionStorage.removeItem('currentUser'); 
        }
      }
    } catch (e) {
      console.error("Failed to load current user from session storage", e);
      sessionStorage.removeItem('currentUser');
    }
    setIsLoading(false);
  }, [getSimulatedUserDB]);

  const login = useCallback(async (email: string, passwordAttempt: string): Promise<User | null> => {
    setIsLoading(true);
    setError(null);
    await new Promise(resolve => setTimeout(resolve, 500)); 

    const usersDB = getSimulatedUserDB();
    const user = usersDB.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (user && user.passwordHash && mockVerifyPassword(passwordAttempt, user.passwordHash)) {
      const { passwordHash, ...userToStore } = user; 
      setCurrentUser(userToStore);
      sessionStorage.setItem('currentUser', JSON.stringify(userToStore));
      setIsLoading(false);
      return userToStore;
    }
    setError('Invalid email or password.');
    setIsLoading(false);
    return null;
  }, [getSimulatedUserDB]);

  const register = useCallback(async (email: string, passwordAttempt: string, roleParam?: UserRole, isStoreOwner?: boolean): Promise<User | null> => {
    setIsLoading(true);
    setError(null);
    await new Promise(resolve => setTimeout(resolve, 500));

    const usersDB = getSimulatedUserDB();
    if (usersDB.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      setError('Email already exists.');
      setIsLoading(false);
      return null;
    }

    const determinedRole: UserRole = isStoreOwner ? 'store_owner' : (roleParam || 'user');

    const newUser: User = {
      id: `user-${Date.now().toString()}`,
      email: email.toLowerCase(),
      role: determinedRole,
      passwordHash: mockHashPassword(passwordAttempt),
    };
    
    usersDB.push(newUser);
    saveSimulatedUserDB(usersDB);

    const { passwordHash, ...userToStore } = newUser;
    setCurrentUser(userToStore);
    sessionStorage.setItem('currentUser', JSON.stringify(userToStore));
    setIsLoading(false);
    return userToStore;
  }, [getSimulatedUserDB, saveSimulatedUserDB]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    sessionStorage.removeItem('currentUser');
    setError(null);
  }, []);

  const updateCurrentUserData = useCallback((updates: Partial<User>) => {
    setCurrentUser(prevUser => {
      if (!prevUser) return null;
      const updatedUser = { ...prevUser, ...updates };
      // Ensure passwordHash is not part of the updates meant for client-side state or session storage.
      // If passwordHash needs update, it should be handled differently (e.g. by a specific password change function).
      const { passwordHash, ...userToStore } = updatedUser;
      sessionStorage.setItem('currentUser', JSON.stringify(userToStore));
      
      // Also update the "DB" if persistent fields like role or ownedStoreId changed
      const usersDB = getSimulatedUserDB();
      const userIndex = usersDB.findIndex(u => u.id === updatedUser.id);
      if (userIndex !== -1) {
        // Only update relevant fields in the mock DB
        usersDB[userIndex] = { ...usersDB[userIndex], ...updates };
        saveSimulatedUserDB(usersDB);
      }
      return userToStore;
    });
  }, [getSimulatedUserDB, saveSimulatedUserDB]);

  return (
    <AuthContext.Provider value={{ currentUser, isLoading, login, register, logout, error, updateCurrentUserData }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};