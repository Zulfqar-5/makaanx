"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import apiClient from "./api-client";

export interface AuthUser {
  id: string | number;
  username: string;
  email: string;
  user_type: "tenant" | "landlord" | "admin";
  trust_score: number;
  verified: boolean;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  avatar_url?: string;
  created_at?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (
    username: string,
    email: string,
    password: string,
    userType: string,
    metadata?: {
      firstName?: string;
      lastName?: string;
      phoneNumber?: string;
      trustScore?: number;
      verified?: boolean;
    }
  ) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<AuthUser>) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const savedUser = localStorage.getItem("authUser");

        if (token && savedUser) {
          setUser(JSON.parse(savedUser));
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error("Failed to initialize auth:", error);
        localStorage.removeItem("authToken");
        localStorage.removeItem("authUser");
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth token changes (from signup or other sources)
    const handleAuthTokenChange = () => {
      const token = localStorage.getItem("authToken");
      const savedUser = localStorage.getItem("authUser");

      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          setIsAuthenticated(true);
        } catch (error) {
          console.error("Failed to parse user data:", error);
        }
      }
    };

    window.addEventListener("authToken", handleAuthTokenChange);
    return () => window.removeEventListener("authToken", handleAuthTokenChange);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await apiClient.login(email, password);

      if (response.user && response.accessToken) {
        setUser(response.user);
        setIsAuthenticated(true);
        localStorage.setItem("authToken", response.accessToken);
        localStorage.setItem("authUser", JSON.stringify(response.user));
      }
    } catch (error) {
      setIsAuthenticated(false);
      setUser(null);
      localStorage.removeItem("authToken");
      localStorage.removeItem("authUser");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (
    username: string,
    email: string,
    password: string,
    userType: string,
    metadata?: {
      firstName?: string;
      lastName?: string;
      phoneNumber?: string;
      trustScore?: number;
      verified?: boolean;
    }
  ) => {
    setIsLoading(true);
    try {
      const response = await apiClient.register({
        username,
        email,
        password,
        userType,
        firstName: metadata?.firstName,
        lastName: metadata?.lastName,
        phoneNumber: metadata?.phoneNumber,
        trustScore: metadata?.trustScore,
        verified: metadata?.verified,
      });

      if (response.user && response.accessToken) {
        setUser(response.user);
        setIsAuthenticated(true);
        localStorage.setItem("authToken", response.accessToken);
        localStorage.setItem("authUser", JSON.stringify(response.user));
      }
    } catch (error) {
      setIsAuthenticated(false);
      setUser(null);
      localStorage.removeItem("authToken");
      localStorage.removeItem("authUser");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await apiClient.logout();
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem("authToken");
      localStorage.removeItem("authUser");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = (userData: Partial<AuthUser>) => {
    setUser((prev) => (prev ? { ...prev, ...userData } : null));
    if (user) {
      localStorage.setItem("authUser", JSON.stringify({ ...user, ...userData }));
    }
  };

  const refreshUser = async () => {
    if (!user?.id) return;

    try {
      const updatedUser = await apiClient.getCurrentUser(user.id.toString());
      setUser(updatedUser);
      localStorage.setItem("authUser", JSON.stringify(updatedUser));
    } catch (error) {
      console.error("Failed to refresh user:", error);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    signup,
    logout,
    updateUser,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
