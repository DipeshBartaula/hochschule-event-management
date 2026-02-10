import React, { createContext, useContext, useEffect, useState } from "react";
import api, { setAuthToken } from "../lib/api";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      const u = localStorage.getItem("user");
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const res = await api.get("/auth/me");
        if (!mounted) return;
        const data = res.data.data || res.data;
        setUser(data);
        localStorage.setItem("user", JSON.stringify(data));
      } catch (err) {
        setAuthToken(null);
        setUser(null);
        localStorage.removeItem("user");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const login = async ({ email, password }) => {
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      const data = res.data.data || res.data;
      const { accessToken, user: u } = data;
      if (accessToken) setAuthToken(accessToken);
      if (u) {
        localStorage.setItem("user", JSON.stringify(u));
        setUser(u);
      }
      console.log("oakkkkkk", u)
      return { success: true, user: u };
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setAuthToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
    setUser(null);
    navigate("/login", { replace: true, state: null });
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
