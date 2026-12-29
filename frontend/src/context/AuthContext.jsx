import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("rankup_token"));
  const [loading, setLoading] = useState(true);

  // We define getMe inline or import it dynamically to avoid circular dependencies with api.js
  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const BASE_URL = import.meta.env.VITE_API_URL || "/api";
        const response = await fetch(`${BASE_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!response.ok) {
          throw new Error("Failed to fetch user");
        }
        const data = await response.json();
        setUser(data.user);
      } catch (err) {
        console.error("Fetch profile failed:", err.message);
        localStorage.removeItem("rankup_token");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [token]);

  const authenticate = async (endpoint, body, fallbackError) => {
    const BASE_URL = import.meta.env.VITE_API_URL || "/api";
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || fallbackError);
    }
    localStorage.setItem("rankup_token", data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const login = (email, password) =>
    authenticate("/auth/login", { email, password }, "Login failed");

  const register = (name, email, password) =>
    authenticate("/auth/register", { name, email, password }, "Registration failed");

  const googleLogin = (credential) =>
    authenticate("/auth/google", { credential }, "Google login failed");

  const logout = () => {
    localStorage.removeItem("rankup_token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, googleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
