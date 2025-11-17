"use client";

import { Link } from "react-router-dom";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { DollarSign, BarChart3, ShoppingCart } from "lucide-react";
import { RevenueBarChart } from "@/components/RevenueBarChart";

const navLinks = [
  { name: "Bank Deposits", href: "/bank-deposits" },
  { name: "Company Expenses", href: "/company-expenses" },
  { name: "Customer Ledger", href: "/customer-ledger" },
  { name: "Customers", href: "/customers" },
  { name: "Expenses", href: "/expenses" },
  { name: "Inventory", href: "/inventory" },
  { name: "Payment Methods", href: "/payment-methods" },
  { name: "Payroll", href: "/payroll" },
  { name: "Reports", href: "/reports" },
  { name: "Sales", href: "/sales" },
  { name: "Staff Sales", href: "/staff-sales" },
  { name: "Stock Adjustment", href: "/stock-adjustment" },
  { name: "Stock Movement", href: "/stock-movement" },
  { name: "Supplier Ledger", href: "/supplier-ledger" },
  { name: "Suppliers", href: "/suppliers" },
];

export function AdminDashboard() {
  const { totalRevenue, totalProducts, totalSales, recentActivities, loading } =
    useDashboardStats();

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
      </div>

      {/* Navigation Links */}
      <nav className="flex flex-wrap gap-4">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            to={link.href} // React Router uses 'to'
            className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200 transition"
          >
            {link.name}
          </Link>
        ))}
      </nav>

      {/* Dashboard Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="bg-linear-to-r from-violet-500 to-violet-600 text-white">
          <CardHeader className="flex flex-row justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-5 w-5 opacity-80" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              ৳{totalRevenue.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-linear-to-r from-blue-500 to-blue-600 text-white">
          <CardHeader className="flex flex-row justify-between pb-2">
            <CardTitle className="text-sm font-medium">Stock Items</CardTitle>
            <BarChart3 className="h-5 w-5 opacity-80" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalProducts}</div>
          </CardContent>
        </Card>

        <Card className="bg-linear-to-r from-green-500 to-green-600 text-white">
          <CardHeader className="flex flex-row justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <ShoppingCart className="h-5 w-5 opacity-80" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalSales}</div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Chart */}
      <RevenueBarChart />

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
          <CardDescription>Overview of stock and sales activities</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {recentActivities.map((act, i) => (
            <div
              key={i}
              className="flex items-center gap-4 border rounded-md p-4 hover:bg-muted transition"
            >
              <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                {i + 1}
              </div>
              <div className="flex-1 text-sm">{act}</div>
              <div className="text-xs text-muted-foreground whitespace-nowrap">
                {new Date().toLocaleDateString()}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
