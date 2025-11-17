"use client"

import { useState, useEffect, ChangeEvent } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

// ===== Types =====
type AdjustmentType = "received" | "sold" | "damaged" | "canceled"

interface StockAdjustment {
  id: string | number
  inventory_id: number
  adjustment_type: AdjustmentType
  quantity: number
  reason: string
  adjustment_date: string
}

interface NewAdjustment {
  inventory_id: number | ""
  adjustment_type: AdjustmentType
  quantity: number | ""
  reason: string
  adjustment_date: string
}

const defaultAdjustment: NewAdjustment = {
  inventory_id: "",
  adjustment_type: "received",
  quantity: "",
  reason: "",
  adjustment_date: "",
}

// ===== Type Guards =====
const isAdjustment = (obj: any): obj is StockAdjustment => {
  return (
    obj &&
    (typeof obj.id === "string" || typeof obj.id === "number") &&
    typeof obj.inventory_id === "number" &&
    ["received", "sold", "damaged", "canceled"].includes(obj.adjustment_type) &&
    typeof obj.quantity === "number" &&
    typeof obj.reason === "string" &&
    typeof obj.adjustment_date === "string"
  )
}

const isAdjustmentArray = (arr: any): arr is StockAdjustment[] => {
  return Array.isArray(arr) && arr.every(isAdjustment)
}

// ===== Component =====
export default function StockAdjustmentPage() {
  const router = useRouter()
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([])
  const [newAdjustment, setNewAdjustment] = useState<NewAdjustment>(defaultAdjustment)

  const getInputValue = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>): string => e.currentTarget.value

  useEffect(() => {
    const user = localStorage.getItem("currentUser")
    if (!user) {
      router.push("/login")
      return
    }
    fetchAdjustments()
  }, [])

  // ===== Fetch Adjustments (Type-Safe) =====
  const fetchAdjustments = async () => {
    try {
      const response = await fetch("/api/stock-adjustment")
      const data = await response.json()

      if (isAdjustmentArray(data)) {
        setAdjustments(data)
      } else {
        console.error("Invalid API response: ", data)
      }
    } catch (err) {
      console.error("Error fetching adjustments:", err)
    }
  }

  const handleAddAdjustment = async () => {
    try {
      const payload = {
        ...newAdjustment,
        inventory_id: Number(newAdjustment.inventory_id),
        quantity: Number(newAdjustment.quantity),
      }

      const response = await fetch("/api/stock-adjustment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        fetchAdjustments()
        setNewAdjustment(defaultAdjustment)
      } else {
        console.error("Failed to add adjustment:", await response.text())
      }
    } catch (err) {
      console.error("Error adding adjustment:", err)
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
        <h1 className="text-3xl font-bold mb-6">Stock Adjustments</h1>

        {/* ===== Record Form ===== */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Record Stock Adjustment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Input
                type="number"
                placeholder="Inventory ID"
                value={newAdjustment.inventory_id}
                onChange={(e) =>
                  setNewAdjustment({ ...newAdjustment, inventory_id: Number(getInputValue(e)) || "" })
                }
              />
              <select
                className="border rounded px-3 py-2"
                value={newAdjustment.adjustment_type}
                onChange={(e) =>
                  setNewAdjustment({ ...newAdjustment, adjustment_type: getInputValue(e) as AdjustmentType })
                }
              >
                <option value="received">Goods Received</option>
                <option value="sold">Sold</option>
                <option value="damaged">Damaged</option>
                <option value="canceled">Canceled Sale</option>
              </select>
              <Input
                type="number"
                placeholder="Quantity"
                value={newAdjustment.quantity}
                onChange={(e) =>
                  setNewAdjustment({ ...newAdjustment, quantity: Number(getInputValue(e)) || "" })
                }
              />
              <Input
                type="date"
                value={newAdjustment.adjustment_date}
                onChange={(e) => setNewAdjustment({ ...newAdjustment, adjustment_date: getInputValue(e) })}
              />
              <Input
                type="text"
                placeholder="Reason"
                className="md:col-span-2"
                value={newAdjustment.reason}
                onChange={(e) => setNewAdjustment({ ...newAdjustment, reason: getInputValue(e) })}
              />
            </div>
            <Button
              onClick={handleAddAdjustment}
              className="w-full"
              disabled={!newAdjustment.inventory_id || !newAdjustment.quantity}
            >
              Record Adjustment
            </Button>
          </CardContent>
        </Card>

        {/* ===== Records Table ===== */}
        <Card>
          <CardHeader>
            <CardTitle>Stock Adjustment Records</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Inventory ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {adjustments.length > 0 ? (
                    adjustments.map((adj) => (
                      <TableRow key={adj.id}>
                        <TableCell>{adj.inventory_id}</TableCell>
                        <TableCell>{adj.adjustment_type}</TableCell>
                        <TableCell>{adj.quantity}</TableCell>
                        <TableCell>{adj.reason}</TableCell>
                        <TableCell>{adj.adjustment_date}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        No adjustments recorded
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
