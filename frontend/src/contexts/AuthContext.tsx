import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthResponse, SignupData, SigninData } from '../types/auth';
import { apiService } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signup: (data: SignupData) => Promise<void>;
  signin: (data: SigninData) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('auth_token');
    const userData = localStorage.getItem('user_data');
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } catch (error) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
      }
    }
    setLoading(false);
  }, []);

  const saveAuthData = (authResponse: AuthResponse) => {
    localStorage.setItem('auth_token', authResponse.access_token);
    localStorage.setItem('user_data', JSON.stringify(authResponse.user));
    setUser(authResponse.user);
  };

  const clearAuthData = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    setUser(null);
  };

  const signup = async (data: SignupData): Promise<void> => {
    try {
      const response = await apiService.signup(data);
      saveAuthData(response);
    } catch (error) {
      throw error;
    }
  };

  const signin = async (data: SigninData): Promise<void> => {
    try {
      const response = await apiService.signin(data);
      saveAuthData(response);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    clearAuthData();
    // Optionally call the API logout endpoint
    apiService.logout().catch(() => {
      // Ignore errors on logout
    });
  };

  const value: AuthContextType = {
    user,
    loading,
    signup,
    signin,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};