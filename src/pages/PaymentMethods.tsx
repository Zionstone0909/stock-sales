"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

// Type definitions
interface PaymentSummary {
  cashTotal: number
  transferTotal: number
}

interface ChartData {
  date: string
  cash: number
  transfer: number
}

export default function PaymentMethodsPage() {
  const router = useRouter()

  const [paymentSummary, setPaymentSummary] = useState<PaymentSummary>({
    cashTotal: 0,
    transferTotal: 0,
  })
  const [paymentData, setPaymentData] = useState<ChartData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const user = localStorage.getItem("currentUser")
    if (!user) {
      router.push("/login")
      return
    }

    (async () => {
      await fetchPaymentMethods()
    })()
  }, [router])

  const fetchPaymentMethods = async () => {
    try {
      const response = await fetch("/api/payment-methods")
      const data = (await response.json()) as {
        summary?: PaymentSummary
        chartData?: ChartData[]
      }

      setPaymentSummary(data.summary || { cashTotal: 0, transferTotal: 0 })
      setPaymentData(data.chartData || [])
    } catch (err) {
      console.error("[v0] Error fetching payment methods:", err)
    } finally {
      setLoading(false)
    }
  }

  const COLORS = ["#8884d8", "#82ca9d"]

  // Pie chart data with zero-data handling
  const pieData =
    paymentSummary.cashTotal + paymentSummary.transferTotal > 0
      ? [
          { name: "Cash", value: paymentSummary.cashTotal },
          { name: "Transfer", value: paymentSummary.transferTotal },
        ]
      : [{ name: "No Data", value: 1 }]

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b bg-card p-4">
        <Button variant="ghost" onClick={() => router.back()}>
          ← Back
        </Button>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Payment Methods Analysis</h1>

        {loading ? (
          <p className="text-center text-lg font-medium">Loading...</p>
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-4 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle>Cash Payments</CardTitle>
                </CardHeader>
                <CardContent className="flex justify-center items-center">
                  <p className="text-3xl font-bold">
                    ₦{paymentSummary.cashTotal.toFixed(2)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Transfer/Moniepoint</CardTitle>
                </CardHeader>
                <CardContent className="flex justify-center items-center">
                  <p className="text-3xl font-bold">
                    ₦{paymentSummary.transferTotal.toFixed(2)}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Payment Methods Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) =>
                          name === "No Data" ? name : `${name}: ₦${value}`
                        }
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        animationDuration={800}
                      >
                        {pieData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  {paymentData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={paymentData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="cash" fill="#8884d8" />
                        <Bar dataKey="transfer" fill="#82ca9d" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-center text-sm text-muted-foreground">
                      No trend data available
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
