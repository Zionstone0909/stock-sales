// src/components/shared/Navbar.tsx
"use client";

import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Search, ShoppingCart, Heart, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Dashboard", href: "/dashboard" },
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

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const location = useLocation();

  // Mock counts for cart/wishlist
  const cartItemsCount = 3;
  const wishlistItemsCount = 5;

  return (
    <nav className="bg-primary text-primary-foreground sticky top-0 z-50 shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-primary-foreground flex items-center justify-center">
              <span className="text-primary font-bold">MS</span>
            </div>
            <span className="font-bold text-lg sm:text-xl">MyShop</span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`px-3 py-2 rounded-md font-medium hover:bg-primary-foreground hover:text-primary transition-colors ${
                  location.pathname === link.href
                    ? "bg-primary-foreground text-primary"
                    : "text-primary-foreground"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Search + Icons */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search..."
                className={`pl-10 pr-4 transition-all duration-200 ${
                  isSearchFocused ? "ring-2 ring-primary" : ""
                }`}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
              />
            </div>

            {/* Wishlist */}
            <Link to="/wishlist" className="relative">
              <Heart className="h-5 w-5" />
              {wishlistItemsCount > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs">
                  {wishlistItemsCount}
                </Badge>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative">
              <ShoppingCart className="h-5 w-5" />
              {cartItemsCount > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs">
                  {cartItemsCount}
                </Badge>
              )}
            </Link>

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem asChild>
                  <Link to="/profile">Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/orders">Orders</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/settings">Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Sign Out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-md hover:bg-primary-foreground/20 transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-primary text-primary-foreground px-2 pt-2 pb-3 space-y-1">
          {/* Links */}
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`block px-3 py-2 rounded-md font-medium hover:bg-primary-foreground hover:text-primary transition-colors ${
                location.pathname === link.href
                  ? "bg-primary-foreground text-primary"
                  : "text-primary-foreground"
              }`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {link.name}
            </Link>
          ))}

          {/* Search */}
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" placeholder="Search..." className="pl-10 pr-4" />
          </div>

          {/* Wishlist & Cart */}
          <div className="flex space-x-4 mt-2">
            <Link to="/wishlist" className="relative">
              <Heart className="h-5 w-5" />
              {wishlistItemsCount > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs">
                  {wishlistItemsCount}
                </Badge>
              )}
            </Link>

            <Link to="/cart" className="relative">
              <ShoppingCart className="h-5 w-5" />
              {cartItemsCount > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs">
                  {cartItemsCount}
                </Badge>
              )}
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
