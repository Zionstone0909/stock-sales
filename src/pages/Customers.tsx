// src/pages/Customers.tsx
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

// Updated paths for the components
import CustomerForm from "@/components/forms/CustomerForm"
import CustomerTable from "@/components/CustomerTable"

export interface Customer {
  id: number
  name: string
  phone: string
  email: string
  address: string
}

export default function CustomersPage() {
  const router = useRouter()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const user = localStorage.getItem("currentUser")
    if (!user) return router.push("/login")

    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/customers")
      if (!res.ok) throw new Error("Failed to fetch customers")
      const data = (await res.json()) as Customer[]
      setCustomers(data)
    } catch (err: any) {
      console.error("[v1] Error fetching customers:", err)
      setError(err.message || "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  const addCustomer = async (newCustomer: Omit<Customer, "id">) => {
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCustomer),
      })
      if (!res.ok) throw new Error("Failed to add customer")
      await fetchCustomers()
    } catch (err: any) {
      console.error("[v1] Error adding customer:", err)
      setError(err.message || "Something went wrong")
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b bg-card p-4">
        <Button variant="ghost" onClick={() => router.back()}>
          ← Back
        </Button>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <h1 className="text-3xl font-bold mb-6">Customers</h1>

        <Card>
          <CardHeader>
            <CardTitle>Add New Customer</CardTitle>
          </CardHeader>
          <CardContent>
            <CustomerForm onAddCustomer={addCustomer} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Customers List</CardTitle>
          </CardHeader>
          <CardContent>
            <CustomerTable
              customers={customers}
              loading={loading}
              error={error}
            />
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
