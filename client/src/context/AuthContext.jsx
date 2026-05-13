import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, getAuthToken, setAuthToken } from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getAuthToken()));

  useEffect(() => {
    async function loadUser() {
      if (!getAuthToken()) {
        setLoading(false);
        return;
      }

      try {
        const data = await api("/auth/me");
        setUser(data.user);
      } catch {
        setAuthToken("");
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  async function handleAuth(path, payload) {
    const data = await api(path, { method: "POST", body: payload });
    setAuthToken(data.token);
    setUser(data.user);
    return data;
  }

  const value = useMemo(
    () => ({
      user,
      loading,
      isAdmin: user?.role === "admin",
      isCustomer: user?.role === "customer",
      login: (payload) => handleAuth("/auth/login", payload),
      adminLogin: (payload) => handleAuth("/auth/admin/login", payload),
      register: (payload) => handleAuth("/auth/register", payload),
      logout: () => {
        setAuthToken("");
        setUser(null);
      },
      updateProfile: async (payload) => {
        const data = await api("/auth/profile", { method: "PUT", body: payload });
        setUser(data.user);
        return data;
      }
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
