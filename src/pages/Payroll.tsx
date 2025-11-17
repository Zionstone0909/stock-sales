"use client"

import { useState, useEffect, FormEvent, ChangeEvent } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface PayrollRecord {
  id: number
  staff_id: string
  month: string
  salary_amount: number
  payment_date: string
  payment_method: "bank_transfer" | "cash" | "cheque"
  status: "paid" | "unpaid" | "pending"
}

type NewPayroll = Omit<PayrollRecord, "id" | "status">

export default function PayrollPage() {
  const router = useRouter()
  const [payroll, setPayroll] = useState<PayrollRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [newPayroll, setNewPayroll] = useState<NewPayroll>({
    staff_id: "",
    month: "",
    salary_amount: 0,
    payment_date: "",
    payment_method: "bank_transfer",
  })
  const [mounted, setMounted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setMounted(true)
    const user = localStorage.getItem("currentUser")
    if (!user) {
      console.log("No user found, redirecting to login.")
      router.push("/login")
    } else {
      fetchPayroll()
    }
  }, [])

  const handleInput = (field: keyof NewPayroll) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const value = field === "salary_amount" ? parseFloat(e.target.value) || 0 : e.target.value
    setNewPayroll(prev => ({ ...prev, [field]: value }))
  }

  const fetchPayroll = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/payroll")
      if (!response.ok) throw new Error("Failed to fetch payroll data")
      const data: PayrollRecord[] = await response.json()
      setPayroll(data)
    } catch (err) {
      console.error("[v0] Error fetching payroll:", err)
      setError("Failed to load payroll records.")
    } finally {
      setLoading(false)
    }
  }

  const handleAddPayroll = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (!newPayroll.staff_id || !newPayroll.month || !newPayroll.salary_amount || !newPayroll.payment_date) {
        setError("Please fill in all required fields.")
        setLoading(false)
        return
      }

      const response = await fetch("/api/payroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPayroll),
      })

      if (response.ok) {
        fetchPayroll()
        setNewPayroll({
          staff_id: "",
          month: "",
          salary_amount: 0,
          payment_date: "",
          payment_method: "bank_transfer",
        })
      } else {
        throw new Error("Failed to add payroll record.")
      }
    } catch (err) {
      console.error("[v0] Error adding payroll:", err)
      setError("Error recording payroll. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b bg-card p-4">
        <Button variant="ghost" onClick={() => router.back()}>
          ← Back
        </Button>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Payroll Management</h1>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Record New Salary Payment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAddPayroll} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  type="text"
                  placeholder="Staff ID"
                  value={newPayroll.staff_id}
                  onChange={handleInput("staff_id")}
                />
                <Input
                  type="month"
                  placeholder="Month"
                  value={newPayroll.month}
                  onChange={handleInput("month")}
                />
                <Input
                  type="number"
                  placeholder="Salary Amount"
                  value={newPayroll.salary_amount || ""}
                  onChange={handleInput("salary_amount")}
                />
                <Input
                  type="date"
                  value={newPayroll.payment_date}
                  onChange={handleInput("payment_date")}
                />
                <select
                  value={newPayroll.payment_method}
                  onChange={handleInput("payment_method")}
                  className="border rounded p-2"
                >
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="cash">Cash</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Adding..." : "Add Payroll Record"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payroll Records</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center">Loading payroll records...</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Staff ID</TableHead>
                      <TableHead>Month</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date Paid</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payroll.length > 0 ? (
                      payroll.map(record => (
                        <TableRow key={record.id}>
                          <TableCell>{record.staff_id}</TableCell>
                          <TableCell>{record.month}</TableCell>
                          <TableCell>₦{record.salary_amount.toLocaleString()}</TableCell>
                          <TableCell>{record.payment_date}</TableCell>
                          <TableCell>{record.payment_method}</TableCell>
                          <TableCell>{record.status}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground">
                          No payroll records
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
