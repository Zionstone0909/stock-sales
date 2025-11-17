"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { useReactToPrint } from "react-to-print"

// ----------------------
// Type definitions
// ----------------------
type ReportEntry = {
  date: string
  sales: number
  expenses: number
  profit: number
}

type Summary = {
  totalSales: number
  totalExpenses: number
  totalProfit: number
  totalPayroll: number
}

// ----------------------
// Component
// ----------------------
export default function ReportsPage() {
  const router = useRouter()
  const reportRef = useRef<HTMLDivElement>(null)

  const [reportData, setReportData] = useState<ReportEntry[]>([])
  const [summary, setSummary] = useState<Summary>({
    totalSales: 0,
    totalExpenses: 0,
    totalProfit: 0,
    totalPayroll: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // ----------------------
  // Fetch reports & check login
  // ----------------------
  useEffect(() => {
    const user = localStorage.getItem("currentUser")
    if (!user) router.push("/login")
    fetchReports()
  }, [router])

  const fetchReports = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/reports")
      if (!response.ok) throw new Error("Failed to fetch reports")

      const data: { chartData: ReportEntry[]; summary: Summary } = await response.json()
      setReportData(data.chartData || [])
      setSummary(
        data.summary || { totalSales: 0, totalExpenses: 0, totalProfit: 0, totalPayroll: 0 }
      )
    } catch (err: any) {
      console.error("Error fetching reports:", err)
      setError(err.message || "An unknown error occurred")
    } finally {
      setLoading(false)
    }
  }

  // ----------------------
  // react-to-print (TS-safe)
  // ----------------------
  const handlePrint = useReactToPrint({
    content: () => reportRef.current, // HTMLElement | null
  })

  // ----------------------
  // JSX
  // ----------------------
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b bg-card p-4 flex justify-between items-center">
        <Button variant="ghost" onClick={() => router.back()}>
          ← Back
        </Button>
        <Button onClick={handlePrint}>Print/PDF</Button>
      </nav>

      <main ref={reportRef} className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Financial Reports</h1>

        {/* Loading / Error */}
        {loading && <p>Loading reports...</p>}
        {error && <p className="text-red-500 mb-4">{error}</p>}

        {!loading && !error && (
          <>
            {/* Summary Cards */}
            <div className="grid md:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Total Sales</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">₦{summary.totalSales.toFixed(2)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Total Expenses</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">₦{summary.totalExpenses.toFixed(2)}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Total Profit</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-600">
                    ₦{summary.totalProfit.toFixed(2)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Total Payroll</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">₦{summary.totalPayroll.toFixed(2)}</p>
                </CardContent>
              </Card>
            </div>

            {/* Line Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trend</CardTitle>
              </CardHeader>
              <CardContent>
                {reportData.length === 0 ? (
                  <p>No report data available.</p>
                ) : (
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={reportData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="sales" stroke="#8884d8" />
                      <Line type="monotone" dataKey="expenses" stroke="#82ca9d" />
                      <Line type="monotone" dataKey="profit" stroke="#ffc658" />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  )
}
