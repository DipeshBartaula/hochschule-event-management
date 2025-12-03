import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../config/api";
import AuthContext from "./AuthContext.js";

const STORAGE_KEYS = {
  token: "authToken",
  tokenExpiry: "authTokenExpiry",
  user: "authUser",
};

const decodeTokenExpiry = (jwtToken) => {
  try {
    const [, payload] = jwtToken.split(".");

    if (!payload) {
      return null;
    }

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const { exp } = JSON.parse(atob(padded));

    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
};

const readStoredSession = () => {
  const storedToken = localStorage.getItem(STORAGE_KEYS.token);
  const storedExpiry = Number(localStorage.getItem(STORAGE_KEYS.tokenExpiry));

  if (!storedToken || !Number.isFinite(storedExpiry) || storedExpiry <= Date.now()) {
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.tokenExpiry);
    localStorage.removeItem(STORAGE_KEYS.user);

    return { token: null, expiry: null };
  }

  return { token: storedToken, expiry: storedExpiry };
};

const readStoredUser = () => {
  const storedUser = localStorage.getItem(STORAGE_KEYS.user);

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch {
    localStorage.removeItem(STORAGE_KEYS.user);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const sessionBootstrap = useMemo(() => readStoredSession(), []);
  const [session, setSession] = useState(sessionBootstrap);
  const [user, setUser] = useState(() => (sessionBootstrap.token ? readStoredUser() : null));
  const [loading, setLoading] = useState(false);
  const token = session.token;
  const tokenExpiry = session.expiry;

  const persistSession = useCallback((jwtToken, nextUser) => {
    if (jwtToken) {
      const expiry = decodeTokenExpiry(jwtToken);

      if (!expiry || expiry <= Date.now()) {
        localStorage.removeItem(STORAGE_KEYS.token);
        localStorage.removeItem(STORAGE_KEYS.tokenExpiry);
        setSession({ token: null, expiry: null });
      } else {
        localStorage.setItem(STORAGE_KEYS.token, jwtToken);
        localStorage.setItem(STORAGE_KEYS.tokenExpiry, String(expiry));
        setSession({ token: jwtToken, expiry });
      }
    } else {
      localStorage.removeItem(STORAGE_KEYS.token);
      localStorage.removeItem(STORAGE_KEYS.tokenExpiry);
      setSession({ token: null, expiry: null });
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

  useEffect(() => {
    if (!token) {
      return;
    }

    if (!tokenExpiry || tokenExpiry <= Date.now()) {
      logout();
      return;
    }

    const timeoutId = window.setTimeout(() => {
      logout();
    }, tokenExpiry - Date.now());

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [token, tokenExpiry, logout]);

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

