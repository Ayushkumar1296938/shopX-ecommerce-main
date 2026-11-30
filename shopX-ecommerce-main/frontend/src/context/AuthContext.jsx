import { createContext, useContext, useEffect, useMemo, useState } from "react";
import API from "../api";

const AuthContext = createContext(null);

const normalizeUser = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const source = raw.user || raw.data?.user || raw;
  const id = source._id || source.id;
  if (!id && !source.email) return null;

  const roleValue = String(source.role || raw.role || "").toLowerCase();
  const isAdmin = Boolean(
    source.isAdmin === true ||
      source.isAdmin === "true" ||
      source.isAdmin === 1 ||
      raw.isAdmin === true ||
      raw.isAdmin === "true" ||
      raw.isAdmin === 1 ||
      roleValue === "admin",
  );

  return {
    _id: id,
    name: source.name || "",
    email: source.email || "",
    role: roleValue || (isAdmin ? "admin" : "user"),
    isAdmin,
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? normalizeUser(JSON.parse(savedUser)) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("token") || null;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);

    try {
      const response = await API.post("/auth/login", { email, password });
      const payload = response.data || {};
      const nextUser = normalizeUser(payload);
      const nextToken = payload.token || payload.data?.token || null;

      setUser(nextUser);
      setToken(nextToken);
      return payload;
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Login failed",
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    setError(null);

    try {
      const response = await API.post("/auth/register", {
        name,
        email,
        password,
      });
      const payload = response.data || {};
      const nextUser = normalizeUser(payload);
      const nextToken = payload.token || payload.data?.token || null;

      setUser(nextUser);
      setToken(nextToken);
      return payload;
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Registration failed",
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("cartItems");
    localStorage.removeItem("wishlist");
  };

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      error,
      login,
      register,
      logout,
      setUser,
    }),
    [user, token, loading, error],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};