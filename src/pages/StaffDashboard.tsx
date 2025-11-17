// src/pages/StaffDashboard.tsx
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";

type Sale = {
  description: string;
  date: string;
  amount?: number;
};

export default function StaffDashboard() {
  const { user, logout } = useAuth();
  const [sales, setSales] = useState<Sale[]>([]);

  // Mock sales data: replace with API fetch if needed
  useEffect(() => {
    const fetchSales = async () => {
      const data: Sale[] = [
        { description: "Sold item A", date: "2025-11-17", amount: 100 },
        { description: "Sold item B", date: "2025-11-16", amount: 200 },
      ];
      setSales(data);
    };

    fetchSales();
  }, []);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Staff Dashboard</h1>
      <p className="mb-4">
        Welcome, <strong>{user?.email}</strong> ({user?.role})
      </p>

      <button
        onClick={logout}
        className="mb-6 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400"
      >
        Logout
      </button>

      <h2 className="text-xl font-semibold mb-2">Sales Records</h2>

      {sales.length === 0 ? (
        <p>No sales yet.</p>
      ) : (
        <div className="space-y-4">
          {sales.map((sale, index) => (
            <div
              key={index}
              className="p-4 border rounded shadow bg-white"
            >
              <p>
                <strong>Description:</strong> {sale.description}
              </p>
              <p>
                <strong>Date:</strong> {sale.date}
              </p>
              {sale.amount && (
                <p>
                  <strong>Amount:</strong> ${sale.amount}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
