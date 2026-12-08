"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { AuthContext } from "../context/auth.context";
import { LoginValues, User, AuthProviderProps } from "../types/auth.types";
import { AuthController } from "@/shared/services/auth/AuthController";

export function AuthProvider({ children }: AuthProviderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { push, refresh } = useRouter();

  const [user, setUser] = useState<User | null>(() => {
    if (typeof window === "undefined") return null;

    try {
      const storedUser = localStorage.getItem("user");
      return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
      console.error("Error parsing user from localStorage", error);
      return null;
    }
  });

  const login = async ({ email, password }: LoginValues) => {
    setIsLoading(true);
    try {
      const authController = new AuthController();
      const auth = await authController.loginWithNextApi(email, password);
      if (auth.requiresBusinessRegistration === true) {
        setUser(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        window.location.replace("/complete-register");
        return;
      }

      const { token, user } = auth;
      setUser(user);
      //TODO: Delete localstorage for security
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", token);
      push("/");
      refresh();
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    const authController = new AuthController();
    const isOuted = await authController.logoutUser();
    if (isOuted) {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      try {
        sessionStorage.clear();
      } catch {
        
      }
      setUser(null);
      push("/");
      refresh();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role,
        login,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
