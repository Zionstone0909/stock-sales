// app/bank-deposits/page.tsx
"use client"

import { useState, useEffect, FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { z } from "zod"

interface Deposit {
  id: number
  amount: number
  description: string
  initiated_at: string
  initiated_by_user_id: number
}

interface User {
  id: number
  role: "admin" | "staff"
  token: string
}

const depositSchema = z.object({
  amount: z.number().positive("Amount must be a positive number"),
  description: z.string().min(1, "Description is required"),
})

export default function BankDepositsPage() {
  const router = useRouter()

  const [mounted, setMounted] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [deposits, setDeposits] = useState<Deposit[]>([])
  const [newDeposit, setNewDeposit] = useState({ amount: "", description: "" })
  const [loading, setLoading] = useState(false)
  const [isFetchingDeposits, setIsFetchingDeposits] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Run only on client
  useEffect(() => {
    setMounted(true)
    const stored = localStorage.getItem("currentUser")
    if (!stored) {
      router.push("/login")
      return
    }

    try {
      const parsedUser: User = JSON.parse(stored)
      if (!parsedUser.token) {
        router.push("/login")
        return
      }
      setUser(parsedUser)
      fetchDeposits(parsedUser.token)
    } catch (err) {
      console.error("[Debug] Error parsing currentUser:", err)
      router.push("/login")
    }
  }, [])

  if (!mounted || !user) return null // ensures client only

  const handleInput =
    (field: keyof typeof newDeposit) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setNewDeposit(prev => ({ ...prev, [field]: e.target.value }))
    }

  const fetchDeposits = async (token: string) => {
    setIsFetchingDeposits(true)
    setError(null)
    try {
      const res = await fetch("/api/bank-deposits", {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/login")
          return
        }
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const data = await res.json()
      setDeposits(Array.isArray(data) ? data : data.deposits ?? [])
    } catch (err: unknown) {
      console.error("[Debug] Error fetching deposits:", err)
      setError("Failed to fetch deposits. Please try again.")
    } finally {
      setIsFetchingDeposits(false)
    }
  }

  const handleAddDeposit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const amountNum = parseFloat(newDeposit.amount)
    if (isNaN(amountNum)) {
      setError("Amount must be a valid number")
      setLoading(false)
      return
    }

    const validation = depositSchema.safeParse({
      amount: amountNum,
      description: newDeposit.description,
    })

    if (!validation.success) {
      setError(validation.error.errors.map(err => err.message).join(", "))
      setLoading(false)
      return
    }

    try {
      const res = await fetch("/api/bank-deposits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ ...validation.data, initiated_by_user_id: user.id }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to add deposit")
      }

      setNewDeposit({ amount: "", description: "" })
      await fetchDeposits(user.token)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteDeposit = async (depositId: number) => {
    if (!confirm("Are you sure you want to delete this deposit?")) return

    try {
      const res = await fetch(`/api/bank-deposits/${depositId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${user.token}` },
      })
      if (!res.ok) throw new Error("Failed to delete deposit")
      await fetchDeposits(user.token)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred")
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
        <h1 className="text-3xl font-bold mb-6">Bank Deposits</h1>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Record Bank Deposit</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleAddDeposit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  type="number"
                  placeholder="Amount"
                  value={newDeposit.amount}
                  onChange={handleInput("amount")}
                  step="0.01"
                  disabled={loading || isFetchingDeposits}
                />
                <Input
                  type="text"
                  placeholder="Description"
                  value={newDeposit.description}
                  onChange={handleInput("description")}
                  disabled={loading || isFetchingDeposits}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading || isFetchingDeposits}>
                {loading ? "Recording..." : "Record Deposit"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Bank Deposits Records</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User ID</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Initiated At</TableHead>
                    {user.role === "admin" && <TableHead>Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isFetchingDeposits ? (
                    <TableRow>
                      <TableCell colSpan={user.role === "admin" ? 5 : 4} className="text-center text-muted-foreground">
                        Loading deposits...
                      </TableCell>
                    </TableRow>
                  ) : deposits.length > 0 ? (
                    deposits.map(deposit => (
                      <TableRow key={deposit.id}>
                        <TableCell>{deposit.initiated_by_user_id}</TableCell>
                        <TableCell>₦{deposit.amount.toLocaleString("en-NG")}</TableCell>
                        <TableCell>{deposit.description}</TableCell>
                        <TableCell>{new Date(deposit.initiated_at).toLocaleString()}</TableCell>
                        {user.role === "admin" && (
                          <TableCell>
                            <Button variant="destructive" size="sm" onClick={() => handleDeleteDeposit(deposit.id)}>
                              Delete
                            </Button>
                          </TableCell>
                        )}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={user.role === "admin" ? 5 : 4} className="text-center text-muted-foreground">
                        No deposits recorded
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
