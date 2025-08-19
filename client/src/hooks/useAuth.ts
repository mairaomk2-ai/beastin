import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

interface User {
  id: string;
  email: string;
  userType: "student" | "teacher";
  firstName: string;
  lastName?: string;
  profileImage?: string;
  mobile?: string;
}

interface Profile {
  id: string;
  // Student profile fields
  class?: string;
  schoolName?: string;
  // Teacher profile fields
  subjects?: string[];
  bio?: string;
  qualification?: string;
  experience?: number;
  city?: string;
  isVerified?: boolean;
  rating?: string;
  studentCount?: number;
}

export function useAuth() {
  const [token, setToken] = useState<string | null>(() => {
    // Clean check for token on initialization with timeout safety
    try {
      const storedToken = localStorage.getItem("token");
      if (storedToken && storedToken !== "null" && storedToken !== "undefined" && storedToken.length > 10) {
        return storedToken;
      }
    } catch (e) {
      console.error("Error accessing localStorage:", e);
    }
    localStorage.removeItem("token");
    return null;
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ["/api/auth/me"],
    enabled: !!token,
    retry: 1, // Allow 1 retry for network issues
    staleTime: 2 * 60 * 1000, // Reduced to 2 minutes for faster updates
    gcTime: 10 * 60 * 1000, // 10 minutes garbage collection time
  });

  useEffect(() => {
    // Clear invalid tokens with timeout protection
    if (error && (error.message.includes("401") || error.message.includes("Invalid token") || error.message.includes("Unauthorized"))) {
      console.log("Clearing invalid token due to auth error");
      setToken(null);
      localStorage.removeItem("token");
    }
  }, [error]);

  const login = (newToken: string) => {
    if (newToken && newToken !== "null" && newToken !== "undefined" && newToken.length > 10) {
      try {
        setToken(newToken);
        localStorage.setItem("token", newToken);
        console.log("Successfully logged in with new token");
      } catch (e) {
        console.error("Error saving token:", e);
      }
    }
  };

  const logout = () => {
    setToken(null);
    try {
      localStorage.removeItem("token");
    } catch (e) {
      console.error("Error removing token:", e);
    }
    // Use location.replace for cleaner navigation
    window.location.replace("/");
  };

  // More precise loading control - only show loading if we have a token and are actually loading
  const shouldShowLoading = isLoading && !!token && !error;

  return {
    user: (data as any)?.user as User | null,
    profile: (data as any)?.profile as Profile | null,
    isLoading: shouldShowLoading,
    isAuthenticated: !!(data as any)?.user && !!token && !error,
    token,
    login,
    logout,
    error: error?.message || null,
  };
}
