import { useCallback, useMemo, useState } from "react";
import api from "../config/api";
import AuthContext from "./AuthContext.js";

const STORAGE_KEYS = {
  token: "authToken",
  user: "authUser",
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEYS.token));
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem(STORAGE_KEYS.user);
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(false);

  const persistSession = useCallback((nextToken, nextUser) => {
    if (nextToken) {
      localStorage.setItem(STORAGE_KEYS.token, nextToken);
      setToken(nextToken);
    } else {
      localStorage.removeItem(STORAGE_KEYS.token);
      setToken(null);
    }

    if (nextUser) {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(nextUser));
      setUser(nextUser);
    } else {
      localStorage.removeItem(STORAGE_KEYS.user);
      setUser(null);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    setLoading(true);

    try {
      const response = await fetch(`${api.API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message ?? "Unable to log in with provided credentials.");
      }

      persistSession(data.accessToken, data.user);
      return data.user;
    } finally {
      setLoading(false);
    }
  }, [persistSession]);

  const logout = useCallback(() => {
    persistSession(null, null);
  }, [persistSession]);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      login,
      logout,
      authHeader: token ? { Authorization: `Bearer ${token}` } : {},
    }),
    [token, user, loading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

