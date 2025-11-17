// src/contexts/AuthContext.tsx
import { createContext, useContext, useState, ReactNode } from "react";

export type Role = "admin" | "staff" | "user";

export interface User {
  id: string;
  email: string;
  role: Role;
}

// Directly type the context value inline to avoid unused interface warning
const AuthContext = createContext<{
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
} | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = (userData: User) => setUser(userData);
  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
