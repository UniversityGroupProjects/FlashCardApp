import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { fetchCurrentUser, loginUser, registerUser, type User } from "../api/auth";
import { AuthContext, type AuthState } from "./authContext";

const TOKEN_KEY = "recall_token";

function readSavedToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function saveToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Storage is not available (e.g. private mode); the user stays logged in until reload.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(readSavedToken);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(token !== null);

  // On page load, check that the saved token is still valid.
  useEffect(() => {
    if (token === null || user !== null) {
      return;
    }
    let cancelled = false;
    fetchCurrentUser(token)
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch(() => {
        if (!cancelled) {
          saveToken(null);
          setToken(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, user]);

  const startSession = useCallback((newToken: string, newUser: User) => {
    saveToken(newToken);
    setToken(newToken);
    setUser(newUser);
    setLoading(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await loginUser(email, password);
      startSession(result.access_token, result.user);
    },
    [startSession],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const result = await registerUser(name, email, password);
      startSession(result.access_token, result.user);
    },
    [startSession],
  );

  const logout = useCallback(() => {
    saveToken(null);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({ user, token, loading, login, register, logout }),
    [user, token, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
