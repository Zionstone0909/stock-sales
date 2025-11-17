"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface StaffSale {
  id: number
  staff_name: string
  item_name: string
  quantity: number
  total_amount: number
  profit: number
  sale_date: string
}

export default function StaffSalesPage() {
  const router = useRouter()
  const [staffSales, setStaffSales] = useState<StaffSale[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const user = localStorage.getItem("currentUser")
    if (!user) {
      router.push("/login")
      return
    }
    fetchStaffSales()
  }, [router])

  const fetchStaffSales = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/staff-sales")
      const data = (await response.json()) as StaffSale[]
      setStaffSales(data)
    } catch (err) {
      console.error("[v0] Error fetching staff sales:", err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b bg-card p-4 flex justify-between items-center">
        <Button variant="ghost" onClick={() => router.back()}>
          ← Back
        </Button>
        <Button variant="outline" onClick={fetchStaffSales} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh"}
        </Button>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Items Sold by Staff</h1>

        <Card>
          <CardHeader>
            <CardTitle>Staff Sales Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Staff Name</TableHead>
                    <TableHead>Item Name</TableHead>
                    <TableHead>Quantity Sold</TableHead>
                    <TableHead>Total Amount</TableHead>
                    <TableHead>Profit</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : staffSales.length > 0 ? (
                    staffSales.map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell>{sale.staff_name}</TableCell>
                        <TableCell>{sale.item_name}</TableCell>
                        <TableCell>{sale.quantity}</TableCell>
                        <TableCell>₦{sale.total_amount.toLocaleString()}</TableCell>
                        <TableCell
                          className={
                            sale.profit >= 0 ? "text-green-600 font-semibold" : "text-red-600 font-semibold"
                          }
                        >
                          ₦{sale.profit.toLocaleString()}
                        </TableCell>
                        <TableCell>{new Date(sale.sale_date).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        No sales data available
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
