
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  userEmail: string | null;
  login: (email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'smart_timetable_scheduler_auth';
const EMAIL_STORAGE_KEY = 'smart_timetable_scheduler_user_email';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const storedAuth = window.localStorage.getItem(AUTH_STORAGE_KEY);
      return storedAuth ? JSON.parse(storedAuth) : false;
    } catch (error) {
      console.error("Failed to read auth state from localStorage", error);
      return false;
    }
  });

  const [userEmail, setUserEmail] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(EMAIL_STORAGE_KEY);
    } catch (error) {
      console.error("Failed to read email from localStorage", error);
      return null;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(isAuthenticated));
    } catch (error) {
      console.error("Failed to save auth state to localStorage", error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    try {
      if (userEmail) {
        window.localStorage.setItem(EMAIL_STORAGE_KEY, userEmail);
      } else {
        window.localStorage.removeItem(EMAIL_STORAGE_KEY);
      }
    } catch (error) {
      console.error("Failed to save email to localStorage", error);
    }
  }, [userEmail]);


  const login = (email: string) => {
    const sanitizedEmail = email.trim() || 'admin@university.edu';
    setUserEmail(sanitizedEmail);
    setIsAuthenticated(true);
  };
  const logout = () => {
    setIsAuthenticated(false);
    setUserEmail(null);
    // Do not clear the localStorage - keep the account data saved for next login!
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, userEmail, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};