"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useReactToPrint } from "react-to-print"

interface Sale {
  id: number
  customer_name: string
  total_amount: number
  paid_amount: number
  payment_status: string
  payment_method: string
}

interface NewSale {
  customer_name: string
  total_amount: number
  paid_amount: number
  payment_status: string
  payment_method: string
}

export default function SalesPage() {
  const router = useRouter()
  const receiptRefs = useRef<Map<number, HTMLDivElement>>(new Map())

  const [sales, setSales] = useState<Sale[]>([])
  const [user, setUser] = useState<any>(null)
  const [newSale, setNewSale] = useState<NewSale>({
    customer_name: "",
    total_amount: 0,
    paid_amount: 0,
    payment_status: "outstanding",
    payment_method: "cash",
  })
  const [printId, setPrintId] = useState<number | null>(null)

  const getInputValue = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    e.currentTarget.value

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (!currentUser) {
      router.push("/login")
      return
    }
    setUser(JSON.parse(currentUser))
    fetchSales()
  }, [])

  const fetchSales = async () => {
    try {
      const response = await fetch("/api/sales")
      const data = (await response.json()) as Sale[]
      setSales(data)
    } catch (err) {
      console.log("[v0] Error fetching sales:", err)
    }
  }

  const handleAddSale = async () => {
    if (!newSale.customer_name || newSale.total_amount <= 0) return

    try {
      const response = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newSale,
          staff_id: user?.id,
          profit: newSale.total_amount - newSale.paid_amount,
        }),
      })

      if (response.ok) {
        fetchSales()
        setNewSale({
          customer_name: "",
          total_amount: 0,
          paid_amount: 0,
          payment_status: "outstanding",
          payment_method: "cash",
        })
      }
    } catch (err) {
      console.log("[v0] Error adding sale:", err)
    }
  }

  const handlePrint = useReactToPrint({
    content: () => (printId !== null ? receiptRefs.current.get(printId) ?? null : null),
  })

  const Receipt = ({ sale }: { sale: Sale }) => (
    <div
      ref={(el: HTMLDivElement | null) => {
        if (el) receiptRefs.current.set(sale.id, el)
      }}
      style={{ display: "none" }}
    >
      <h2>Receipt</h2>
      <p>Date: {new Date().toLocaleDateString()}</p>
      <p>Customer: {sale.customer_name}</p>
      <p>Total: ₦{sale.total_amount}</p>
      <p>Paid: ₦{sale.paid_amount}</p>
      <p>Status: {sale.payment_status}</p>
    </div>
  )

  // Summary calculations
  const totalSales = sales.reduce((sum, sale) => sum + sale.total_amount, 0)
  const totalPaid = sales.reduce((sum, sale) => sum + sale.paid_amount, 0)
  const totalOutstanding = totalSales - totalPaid

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b bg-card p-4">
        <Button variant="ghost" onClick={() => router.back()}>
          ← Back
        </Button>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Sales & POS</h1>

        {/* Summary Section */}
        <Card className="mb-8 p-4">
          <div className="grid md:grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-green-100 rounded">
              <p className="text-sm font-medium text-green-700">Total Sales</p>
              <p className="text-xl font-bold">₦{totalSales}</p>
            </div>
            <div className="p-4 bg-blue-100 rounded">
              <p className="text-sm font-medium text-blue-700">Total Paid</p>
              <p className="text-xl font-bold">₦{totalPaid}</p>
            </div>
            <div className="p-4 bg-red-100 rounded">
              <p className="text-sm font-medium text-red-700">Total Outstanding</p>
              <p className="text-xl font-bold">₦{totalOutstanding}</p>
            </div>
          </div>
        </Card>

        {/* New Sale Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Record New Sale</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                type="text"
                placeholder="Customer Name"
                value={newSale.customer_name}
                onChange={(e) =>
                  setNewSale({ ...newSale, customer_name: getInputValue(e) })
                }
              />
              <Input
                type="number"
                placeholder="Total Amount"
                value={newSale.total_amount}
                onChange={(e) => {
                  const total = Number(getInputValue(e))
                  setNewSale({
                    ...newSale,
                    total_amount: total,
                    payment_status:
                      newSale.paid_amount >= total ? "paid" : "outstanding",
                  })
                }}
              />
              <Input
                type="number"
                placeholder="Amount Paid"
                value={newSale.paid_amount}
                onChange={(e) => {
                  const paid = Number(getInputValue(e))
                  setNewSale({
                    ...newSale,
                    paid_amount: paid,
                    payment_status:
                      paid >= newSale.total_amount ? "paid" : "outstanding",
                  })
                }}
              />
              <select
                className="border rounded px-3 py-2"
                value={newSale.payment_method}
                onChange={(e) =>
                  setNewSale({ ...newSale, payment_method: getInputValue(e) })
                }
              >
                <option value="cash">Cash</option>
                <option value="transfer">Transfer</option>
                <option value="check">Check</option>
              </select>
            </div>
            <Button onClick={handleAddSale} className="w-full">
              Record Sale
            </Button>
          </CardContent>
        </Card>

        {/* Sales Table */}
        <Card>
          <CardHeader>
            <CardTitle>Sales Records</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Paid</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sales.length > 0 ? (
                    sales.map((sale) => (
                      <TableRow
                        key={sale.id}
                        className={sale.payment_status === "outstanding" ? "bg-red-100" : ""}
                      >
                        <TableCell>{sale.customer_name}</TableCell>
                        <TableCell>₦{sale.total_amount}</TableCell>
                        <TableCell>₦{sale.paid_amount}</TableCell>
                        <TableCell
                          className={
                            sale.payment_status === "outstanding"
                              ? "text-red-600 font-semibold"
                              : ""
                          }
                        >
                          {sale.payment_status}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setPrintId(sale.id)
                              handlePrint()
                            }}
                          >
                            Receipt
                          </Button>
                          <Receipt sale={sale} />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        No sales recorded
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
