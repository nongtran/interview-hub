import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  fetchAuthMe,
  getOAuthLoginUrl,
  logoutCloud,
  type CloudUser,
} from "../services/cloudClient";

interface AuthNotice {
  ok: boolean;
  message: string;
}

interface AuthContextValue {
  user: CloudUser | null;
  loading: boolean;
  backendAvailable: boolean;
  providers: {
    github: boolean;
    google: boolean;
  };
  limits: {
    guestPerHour: number;
    userPerHour: number;
  };
  authNotice: AuthNotice | null;
  clearAuthNotice: () => void;
  loginWith: (provider: "github" | "google") => void;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function formatAuthError(code: string): string {
  switch (code) {
    case "github_not_configured":
      return "GitHub OAuth is not configured on this deployment yet.";
    case "google_not_configured":
      return "Google OAuth is not configured on this deployment yet.";
    case "invalid_or_expired_state":
      return "Sign-in session expired. Please try signing in again.";
    case "access_denied":
      return "Sign-in was cancelled.";
    default:
      return "Sign-in could not be completed. Please try again.";
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CloudUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [backendAvailable, setBackendAvailable] = useState(false);
  const [providers, setProviders] = useState({ github: false, google: false });
  const [limits, setLimits] = useState({ guestPerHour: 15, userPerHour: 60 });
  const [authNotice, setAuthNotice] = useState<AuthNotice | null>(null);

  const refreshAuth = useCallback(async () => {
    setLoading(true);
    const info = await fetchAuthMe();
    setBackendAvailable(info.backendAvailable);
    setUser(info.authenticated ? info.user : null);
    setProviders(info.providers);
    setLimits(info.limits);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      const authStatus = url.searchParams.get("auth");
      const authError = url.searchParams.get("auth_error");
      if (authStatus === "success") {
        setAuthNotice({
          ok: true,
          message: "Signed in! Your study progress is syncing with Cloudflare D1.",
        });
        url.searchParams.delete("auth");
        window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      } else if (authError) {
        setAuthNotice({
          ok: false,
          message: formatAuthError(authError),
        });
        url.searchParams.delete("auth_error");
        window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      }
    }
    void refreshAuth();
  }, [refreshAuth]);

  const loginWith = useCallback((provider: "github" | "google") => {
    if (typeof window === "undefined") return;
    window.location.assign(getOAuthLoginUrl(provider));
  }, []);

  const logout = useCallback(async () => {
    await logoutCloud();
    setUser(null);
    setAuthNotice({
      ok: true,
      message: "Signed out. Your progress remains safely saved on this device.",
    });
  }, []);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      backendAvailable,
      providers,
      limits,
      authNotice,
      clearAuthNotice,
      loginWith,
      logout,
      refreshAuth,
    }),
    [
      user,
      loading,
      backendAvailable,
      providers,
      limits,
      authNotice,
      clearAuthNotice,
      loginWith,
      logout,
      refreshAuth,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
