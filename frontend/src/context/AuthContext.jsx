import React, { createContext, useContext, useState } from "react";
import { authApi } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("edupulse_user");
      const token = localStorage.getItem("edupulse_token");
      if (savedUser && token) {
        return JSON.parse(savedUser);
      }
      return null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "info") => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const login = async (username, password) => {
    setLoading(true);
    try {
      const data = await authApi.login(username.trim(), password);
      // Backend returns: { token, username, role }
      const role = (data.role || "FACULTY").toUpperCase();
      const userData = {
        username: data.username || username.trim(),
        role: role,
        token: data.token,
      };

      setUser(userData);
      localStorage.setItem("edupulse_user", JSON.stringify(userData));
      localStorage.setItem("edupulse_token", data.token);

      showToast(
        `Welcome back, ${userData.username}! Logged in as ${userData.role}`,
        "success",
      );
      return userData;
    } catch (err) {
      showToast(
        err.message || "Login failed. Please check credentials.",
        "error",
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (username, password, role) => {
    setLoading(true);
    try {
      const res = await authApi.register(username.trim(), password, role);
      showToast(
        res.message || "Account registered successfully! You can now log in.",
        "success",
      );
      return res;
    } catch (err) {
      showToast(err.message || "Registration failed.", "error");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("edupulse_user");
    localStorage.removeItem("edupulse_token");
    showToast("Signed out of EduPulse", "info");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        toast,
        login,
        register,
        logout,
        showToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
