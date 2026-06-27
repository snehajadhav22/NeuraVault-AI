import React, { createContext, useState, useEffect, useContext } from "react";
import api from "../utils/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("neuravault_token"));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load user profile if token is present on startup
  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const response = await api.get("/api/auth/me");
          setUser(response.data);
        } catch (err) {
          console.error("Failed to load user with current token", err);
          logout();
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    setError(null);
    try {
      const response = await api.post("/api/auth/login", { email, password });
      const { access_token } = response.data;
      localStorage.setItem("neuravault_token", access_token);
      setToken(access_token);
      
      // Fetch user profile immediately
      const userResponse = await api.get("/api/auth/me");
      setUser(userResponse.data);
      return true;
    } catch (err) {
      const errMsg = err.response?.data?.detail || "Invalid email or password";
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const register = async (email, password, name) => {
    setError(null);
    try {
      await api.post("/api/auth/register", { email, password, name });
      // Login immediately after registration
      return await login(email, password);
    } catch (err) {
      const errMsg = err.response?.data?.detail || "Registration failed. Try a different email.";
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const logout = () => {
    localStorage.removeItem("neuravault_token");
    setToken(null);
    setUser(null);
    setError(null);
  };

  const updateProfile = async (profileData) => {
    setError(null);
    try {
      const response = await api.put("/api/profile/", profileData);
      setUser(response.data);
      return response.data;
    } catch (err) {
      const errMsg = err.response?.data?.detail || "Failed to update profile";
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const value = {
    user,
    token,
    loading,
    error,
    login,
    register,
    logout,
    updateProfile,
    isAdmin: user?.is_admin || false,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
