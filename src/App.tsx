// src/App.tsx
import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Navbar from "./components/shared/Navbar";

// Pages
import Homepage from "./pages/homepage/Homepage";
import DashboardPage from "./pages/BankDeposit"; // adjust if dashboard page is different
import BankDepositsPage from "./pages/BankDeposit";
import CompanyExpensesPage from "./pages/CompanyExpenses";
import CustomerLedgerPage from "./pages/CustomerLedger";
import CustomersPage from "./pages/Customers";
import ExpensesPage from "./pages/Expenses";
import InventoryPage from "./pages/Inventory";
import PaymentMethodsPage from "./pages/PaymentMethods";
import PayrollPage from "./pages/Payroll";
import ReportsPage from "./pages/Reports";
import SalesPage from "./pages/Sales";
import StaffSalesPage from "./pages/StaffSales";
import StockAdjustmentPage from "./pages/StockAdjustment";
import StockMovementPage from "./pages/StockMovement";
import SupplierLedgerPage from "./pages/SupplierLedger";
// Make sure this path exists, adjust if needed
import SuppliersPage from "./pages/Supplier";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Homepage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/bank-deposits" element={<BankDepositsPage />} />
              <Route path="/company-expenses" element={<CompanyExpensesPage />} />
              <Route path="/customer-ledger" element={<CustomerLedgerPage />} />
              <Route path="/customers" element={<CustomersPage />} />
              <Route path="/expenses" element={<ExpensesPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/payment-methods" element={<PaymentMethodsPage />} />
              <Route path="/payroll" element={<PayrollPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/sales" element={<SalesPage />} />
              <Route path="/staff-sales" element={<StaffSalesPage />} />
              <Route path="/stock-adjustment" element={<StockAdjustmentPage />} />
              <Route path="/stock-movement" element={<StockMovementPage />} />
              <Route path="/supplier-ledger" element={<SupplierLedgerPage />} />
              <Route path="/suppliers" element={<SuppliersPage />} />
            </Routes>
          </main>
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
