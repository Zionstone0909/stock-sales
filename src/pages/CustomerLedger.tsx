"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const getInputValue = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
  e.currentTarget.value

interface LedgerEntry {
  id: number
  customer_id: number
  description: string
  amount: number
  transaction_date: string
  transaction_type: "sale" | "payment" | "return"
  status: "outstanding" | "completed"
}

export default function CustomerLedgerPage() {
  const router = useRouter()
  const [ledger, setLedger] = useState<LedgerEntry[]>([])
  const [token, setToken] = useState<string | null>(null)
  const [newEntry, setNewEntry] = useState<Omit<LedgerEntry, "id">>({
    customer_id: 0,
    description: "",
    amount: 0,
    transaction_date: "",
    transaction_type: "sale",
    status: "outstanding",
  })

  // Redirect if not logged in & fetch ledger
  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser")
    const storedToken = localStorage.getItem("jwtToken")
    if (!storedUser || !storedToken) {
      router.push("/login")
      return
    }
    setToken(storedToken)
    fetchLedger(storedToken)
  }, [router])

  // Fetch ledger from API
  const fetchLedger = async (authToken: string) => {
    try {
      const res = await fetch("/api/customer-ledger", {
        headers: { Authorization: `Bearer ${authToken}` },
      })

      if (res.status === 401) {
        router.push("/login")
        return
      }

      const data: LedgerEntry[] = await res.json()
      // Sort by date descending
      setLedger(data.sort((a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime()))
    } catch (err) {
      console.error("Error fetching ledger:", err)
    }
  }

  // Add new ledger entry
  const handleAddEntry = async () => {
    if (!token) return

    // Validation
    if (!newEntry.customer_id || !newEntry.amount || !newEntry.transaction_date) {
      alert("Customer ID, Amount, and Date are required")
      return
    }

    try {
      const res = await fetch("/api/customer-ledger", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newEntry),
      })

      if (res.ok) {
        fetchLedger(token)
        setNewEntry({
          customer_id: 0,
          description: "",
          amount: 0,
          transaction_date: "",
          transaction_type: "sale",
          status: "outstanding",
        })
      } else if (res.status === 401) {
        router.push("/login")
      }
    } catch (err) {
      console.error("Error adding entry:", err)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b bg-card p-4">
        <Button variant="ghost" onClick={() => router.back()}>
          ← Back
        </Button>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Customer Ledger</h1>

        {/* New Entry Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Record Customer Transaction</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                type="number"
                placeholder="Customer ID"
                value={newEntry.customer_id || ""}
                onChange={(e) =>
                  setNewEntry({ ...newEntry, customer_id: parseInt(getInputValue(e)) || 0 })
                }
              />
              <Input
                type="text"
                placeholder="Description"
                value={newEntry.description}
                onChange={(e) => setNewEntry({ ...newEntry, description: getInputValue(e) })}
              />
              <Input
                type="number"
                placeholder="Amount"
                value={newEntry.amount || ""}
                onChange={(e) =>
                  setNewEntry({ ...newEntry, amount: parseFloat(getInputValue(e)) || 0 })
                }
              />
              <Input
                type="date"
                value={newEntry.transaction_date}
                onChange={(e) => setNewEntry({ ...newEntry, transaction_date: getInputValue(e) })}
              />
              <select
                className="border rounded px-3 py-2"
                value={newEntry.transaction_type}
                onChange={(e) =>
                  setNewEntry({ ...newEntry, transaction_type: getInputValue(e) as LedgerEntry["transaction_type"] })
                }
              >
                <option value="sale">Sale</option>
                <option value="payment">Payment</option>
                <option value="return">Return</option>
              </select>
              <select
                className="border rounded px-3 py-2"
                value={newEntry.status}
                onChange={(e) =>
                  setNewEntry({ ...newEntry, status: getInputValue(e) as LedgerEntry["status"] })
                }
              >
                <option value="outstanding">Outstanding</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <Button onClick={handleAddEntry} className="w-full">
              Record Transaction
            </Button>
          </CardContent>
        </Card>

        {/* Ledger Table */}
        <Card>
          <CardHeader>
            <CardTitle>Customer Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer ID</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ledger.length > 0 ? (
                    ledger.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell>{entry.customer_id}</TableCell>
                        <TableCell>{entry.description}</TableCell>
                        <TableCell>₦{entry.amount.toLocaleString()}</TableCell>
                        <TableCell>{entry.transaction_type}</TableCell>
                        <TableCell>{entry.status}</TableCell>
                        <TableCell>{new Date(entry.transaction_date).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        No transactions recorded
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
