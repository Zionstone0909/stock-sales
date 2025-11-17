"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { cn, getInputValue, validateEntry } from "@/lib/utils"

interface LedgerEntry {
  id?: string
  supplier_id: string
  goods_received: string
  quantity: number 
  amount_owed: number 
  amount_paid: number 
  transaction_date: string
  status: string
}

interface User {
  id: string
  email: string
  role: "admin" | "staff"
}

export default function SupplierLedgerPage() {
  const router = useRouter()
  const [ledger, setLedger] = useState<LedgerEntry[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  
  const [newEntry, setNewEntry] = useState<LedgerEntry>({
    supplier_id: "",
    goods_received: "",
    quantity: 0,
    amount_owed: 0,
    amount_paid: 0,
    transaction_date: "",
    status: "pending",
  })

  useEffect(() => {
    const userString = localStorage.getItem("currentUser")
    if (!userString) {
      router.push("/login")
      return
    }
    const user: User = JSON.parse(userString)
    setCurrentUser(user)
    fetchLedger()
  }, [router])

  const fetchLedger = async () => {
    try {
      const response = await fetch("/api/supplier-ledger")
      const data: LedgerEntry[] = await response.json()
      setLedger(data)
    } catch (err) {
      console.error("Error fetching ledger:", err)
    }
  }

  const isFormValid = validateEntry(newEntry)

  const handleAddEntry = async () => {
    if (!currentUser?.role || currentUser.role !== "admin") return
    if (!validateEntry(newEntry)) {
      alert("Invalid entry! Ensure all fields are filled and numeric values are ≥ 0.")
      return
    }
    try {
      const response = await fetch("/api/supplier-ledger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEntry),
      })
      if (!response.ok) throw new Error("Failed to record transaction")
      await fetchLedger()
      setNewEntry({
        supplier_id: "",
        goods_received: "",
        quantity: 0,
        amount_owed: 0,
        amount_paid: 0,
        transaction_date: "",
        status: "pending",
      })
    } catch (err) {
      console.error(err)
    }
  }

  const handleEditInput = (field: keyof LedgerEntry, id: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const value = getInputValue(e)
    setLedger(prev =>
      prev.map(entry =>
        entry.id === id
          ? { ...entry, [field]: ["quantity","amount_owed","amount_paid"].includes(field) ? Number(value) || 0 : value }
          : entry
      )
    )
  }

  const handleSave = async (entry: LedgerEntry) => {
    if (!entry.id) return
    if (!validateEntry(entry)) {
      alert("Invalid entry! Ensure all fields are filled and numeric values are ≥ 0.")
      return
    }
    try {
      const response = await fetch(`/api/supplier-ledger/${entry.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      })
      if (!response.ok) throw new Error("Failed to update transaction")
      setEditingId(null)
      await fetchLedger()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this transaction?")) return
    try {
      const response = await fetch(`/api/supplier-ledger/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete transaction")
      await fetchLedger()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className={cn("min-h-screen", "bg-background")}>
      <nav className={cn("border-b", "bg-card", "p-4")}>
        <Button variant="ghost" onClick={() => router.back()}>← Back</Button>
      </nav>

      <main className={cn("max-w-7xl", "mx-auto", "px-4", "py-8")}>
        <h1 className={cn("text-3xl", "font-bold", "mb-6")}>Supplier Ledger</h1>

        {/* Admin-only form */}
        {currentUser?.role === "admin" && (
          <Card className={cn("mb-8")}>
            <CardHeader><CardTitle>Record Goods from Supplier</CardTitle></CardHeader>
            <CardContent className={cn("space-y-4")}>
              <div className={cn("grid", "md:grid-cols-2", "gap-4")}>
                {(["supplier_id","goods_received","quantity","amount_owed","amount_paid","transaction_date"] as const).map(field => (
                  <Input
                    key={field}
                    type={field.includes("amount") || field === "quantity" ? "number" : field === "transaction_date" ? "date" : "text"}
                    placeholder={field.replace(/_/g, " ").toUpperCase()}
                    value={String(newEntry[field])}
                    onChange={e => setNewEntry(prev => ({
                      ...prev,
                      [field]: ["quantity","amount_owed","amount_paid"].includes(field) ? Number(getInputValue(e)) || 0 : getInputValue(e)
                    }))}
                  />
                ))}
              </div>
              <Button
                className={cn(
                  "w-full",
                  isFormValid ? "bg-blue-500 hover:bg-blue-600 text-white" : "bg-gray-300 text-gray-500 cursor-not-allowed"
                )}
                onClick={handleAddEntry}
                disabled={!isFormValid}
              >
                Record Transaction
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Ledger Table */}
        <Card>
          <CardHeader><CardTitle>Supplier Transactions</CardTitle></CardHeader>
          <CardContent>
            <div className={cn("overflow-x-auto")}>
              <Table>
                <TableHeader>
                  <TableRow>
                    {["Supplier ID","Goods Received","Quantity","Amount Owed","Amount Paid","Status","Date","Actions"].map(h => (
                      <TableHead key={h}>{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ledger.length > 0 ? ledger.map(entry => (
                    <TableRow key={entry.id ?? `${entry.supplier_id}-${entry.transaction_date}-${entry.goods_received}`}>
                      <TableCell>{editingId === entry.id ? <Input value={entry.supplier_id} onChange={handleEditInput("supplier_id", entry.id!)} /> : entry.supplier_id}</TableCell>
                      <TableCell>{editingId === entry.id ? <Input value={entry.goods_received} onChange={handleEditInput("goods_received", entry.id!)} /> : entry.goods_received}</TableCell>
                      <TableCell>{editingId === entry.id ? <Input type="number" value={entry.quantity} onChange={handleEditInput("quantity", entry.id!)} /> : entry.quantity}</TableCell>
                      <TableCell>{editingId === entry.id ? <Input type="number" value={entry.amount_owed} onChange={handleEditInput("amount_owed", entry.id!)} /> : `₦${entry.amount_owed.toLocaleString()}`}</TableCell>
                      <TableCell>{editingId === entry.id ? <Input type="number" value={entry.amount_paid} onChange={handleEditInput("amount_paid", entry.id!)} /> : `₦${entry.amount_paid.toLocaleString()}`}</TableCell>
                      <TableCell>
                        {editingId === entry.id ? (
                          <select className={cn("border", "rounded", "p-1")} value={entry.status} onChange={handleEditInput("status", entry.id!)}>
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="partial">Partial</option>
                          </select>
                        ) : entry.status}
                      </TableCell>
                      <TableCell>{editingId === entry.id ? <Input type="date" value={entry.transaction_date} onChange={handleEditInput("transaction_date", entry.id!)} /> : entry.transaction_date}</TableCell>
                      <TableCell className={cn("space-x-2")}>
                        {currentUser?.role === "admin" && (
                          editingId === entry.id ? (
                            <>
                              <Button size="sm" onClick={() => handleSave(entry)}>Save</Button>
                              <Button size="sm" variant="destructive" onClick={() => setEditingId(null)}>Cancel</Button>
                            </>
                          ) : (
                            <>
                              <Button size="sm" onClick={() => setEditingId(entry.id!)}>Edit</Button>
                              <Button size="sm" variant="destructive" onClick={() => entry.id && handleDelete(entry.id)}>Delete</Button>
                            </>
                          )
                        )}
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={8} className={cn("text-center", "text-muted-foreground")}>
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
