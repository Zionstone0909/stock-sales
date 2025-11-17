// src/routes/routes.tsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "@/components/shared/Navbar"; // default import
import LoginPage from "@/pages/LoginPage";
import StaffDashboard from "@/pages/StaffDashboard";
import BankDepositsPage from "@/pages/BankDeposit";
import CompanyExpensesPage from "@/pages/CompanyExpenses";
import CustomerLedgerPage from "@/pages/CustomerLedger";
import CustomersPage from "@/pages/Customers";
import ExpensesPage from "@/pages/Expenses";
import InventoryPage from "@/pages/Inventory";
import PaymentMethodsPage from "@/pages/PaymentMethods";
import PayrollPage from "@/pages/Payroll";
import ReportsPage from "@/pages/Reports";
import SalesPage from "@/pages/Sales";
import StaffSalesPage from "@/pages/StaffSales";
import StockAdjustmentPage from "@/pages/StockAdjustment";
import StockMovementPage from "@/pages/StockMovement";
import SupplierLedgerPage from "@/pages/SupplierLedger";
import SuppliersPage from "@/pages/Supplier";

import ProtectedRoute from "./ProtectedRoute";

export default function AppRoutes() {
  return (
    <Router>
      <div className="min-h-screen">
        <Navbar />
        <main>
          <Routes>
            {/* Public Route */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <StaffDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/bank-deposits"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <BankDepositsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/company-expenses"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <CompanyExpensesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer-ledger"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <CustomerLedgerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <CustomersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/expenses"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <ExpensesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/inventory"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <InventoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payment-methods"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <PaymentMethodsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/payroll"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <PayrollPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/sales"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <SalesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff-sales"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <StaffSalesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/stock-adjustment"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <StockAdjustmentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/stock-movement"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <StockMovementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/supplier-ledger"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <SupplierLedgerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/suppliers"
              element={
                <ProtectedRoute allowedRoles={["admin", "staff"]}>
                  <SuppliersPage />
                </ProtectedRoute>
              }
            />

            {/* Unauthorized page */}
            <Route path="/unauthorized" element={<p className="p-8">Unauthorized Access</p>} />

            {/* Redirect all unknown routes to login */}
            <Route path="*" element={<LoginPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
