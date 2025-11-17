// src/pages/LoginPage.tsx
"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, Role } from "../contexts/AuthContext";

interface UserCredential {
  role: "Admin" | "Staff";
  email: string;
  password: string;
}

const defaultUsers: UserCredential[] = [
  { role: "Admin", email: "hannahakanni7@gmail.com", password: "123456" },
  { role: "Staff", email: "staff@example.com", password: "123456" },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState(defaultUsers[0].email);
  const [password, setPassword] = useState(defaultUsers[0].password);
  const [role, setRole] = useState<"Admin" | "Staff">(defaultUsers[0].role);

  const handlePrefill = (user: UserCredential) => {
    setEmail(user.email);
    setPassword(user.password);
    setRole(user.role);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const roleMap: Record<"Admin" | "Staff", Role> = {
      Admin: "admin",
      Staff: "staff",
    };

    const loggedInUser = {
      id: role === "Admin" ? "1" : "2",
      email,
      role: roleMap[role],
    };

    login(loggedInUser);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background animate-fade-in">
      <div className="w-full max-w-md p-8 rounded-xl shadow-lg bg-card text-card-foreground">
        <h2 className="text-2xl font-semibold text-center mb-6">Staff Login</h2>

        {/* Role Selection */}
        <div className="flex justify-center gap-4 mb-6">
          {defaultUsers.map((user) => (
            <button
              key={user.role}
              onClick={() => handlePrefill(user)}
              className={`px-4 py-2 rounded-full font-medium transition-colors duration-200 ${
                role === user.role
                  ? "bg-primary text-primary-foreground shadow-lg"
                  : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              {user.role}
            </button>
          ))}
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="p-2 rounded-md border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div className="flex flex-col">
            <label className="mb-1 text-sm font-medium">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="p-2 rounded-md border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
