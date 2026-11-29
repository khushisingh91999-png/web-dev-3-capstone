import React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sms_user")) || null; }
    catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("sms_token");
    if (!token) { setLoading(false); return; }
    api.get("/auth/me")
      .then(res => {
        const current = res.data.data.user;
        setUser(current);
        localStorage.setItem("sms_user", JSON.stringify(current));
      })
      .catch(() => {
        localStorage.removeItem("sms_token");
        localStorage.removeItem("sms_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    localStorage.setItem("sms_token", res.data.data.token);
    localStorage.setItem("sms_user", JSON.stringify(res.data.data.user));
    setUser(res.data.data.user);
  };

  const register = async (payload) => {
    const res = await api.post("/auth/register", payload);
    localStorage.setItem("sms_token", res.data.data.token);
    localStorage.setItem("sms_user", JSON.stringify(res.data.data.user));
    setUser(res.data.data.user);
  };

  const logout = () => {
    localStorage.removeItem("sms_token");
    localStorage.removeItem("sms_user");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
