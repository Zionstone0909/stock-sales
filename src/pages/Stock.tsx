"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn, getInputValue } from "@/lib/utils"

interface StockItem {
  id?: string
  name: string
  category: string
  quantity: number
  price: number
}

interface User {
  id: string
  email: string
  role: "admin" | "staff"
}

export default function StockPage() {
  const router = useRouter()
  const [stock, setStock] = useState<StockItem[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [invalidFields, setInvalidFields] = useState<string[]>([])

  const [newItem, setNewItem] = useState<StockItem>({
    name: "",
    category: "",
    quantity: 0,
    price: 0,
  })

  useEffect(() => {
    const userString = localStorage.getItem("currentUser")
    if (!userString) {
      router.push("/login")
      return
    }
    const user: User = JSON.parse(userString)
    setCurrentUser(user)
    fetchStock()
  }, [router])

  const fetchStock = async () => {
    try {
      const response = await fetch("/api/stock")
      const data: StockItem[] = await response.json()
      setStock(data)
    } catch (err) {
      console.error("Error fetching stock:", err)
    }
  }

  const validateStockItem = (item: StockItem) => {
    const invalid: string[] = []
    if (!item.name.trim()) invalid.push("name")
    if (!item.category.trim()) invalid.push("category")
    if (item.quantity < 0) invalid.push("quantity")
    if (item.price < 0) invalid.push("price")
    return invalid
  }

  const handleAddItem = async () => {
    if (currentUser?.role !== "admin") return

    const invalid = validateStockItem(newItem)
    if (invalid.length > 0) {
      setInvalidFields(invalid)
      alert("Please correct the highlighted fields")
      return
    }

    setInvalidFields([])

    try {
      const response = await fetch("/api/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newItem),
      })
      if (response.ok) {
        fetchStock()
        setNewItem({ name: "", category: "", quantity: 0, price: 0 })
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleEditInput = (field: keyof StockItem, id: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = getInputValue(e)
    setStock(prev =>
      prev.map(item => item.id === id ? { ...item, [field]: field === "quantity" || field === "price" ? Number(value) : value } : item)
    )
  }

  const handleSave = async (item: StockItem) => {
    if (!item.id) return

    const invalid = validateStockItem(item)
    if (invalid.length > 0) {
      setInvalidFields(invalid)
      alert("Please correct the highlighted fields")
      return
    }

    setInvalidFields([])

    try {
      const response = await fetch(`/api/stock/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      })
      if (!response.ok) throw new Error("Failed to update stock")
      setEditingId(null)
      fetchStock()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return
    try {
      const response = await fetch(`/api/stock/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete item")
      fetchStock()
    } catch (err) {
      console.error(err)
    }
  }

  const showForm = currentUser?.role === "admin"

  return (
    <div className={cn("min-h-screen", "bg-background")}>
      <nav className={cn("border-b", "bg-card", "p-4")}>
        <Button variant="ghost" onClick={() => router.back()}>← Back</Button>
      </nav>

      <main className={cn("max-w-7xl", "mx-auto", "px-4", "py-8")}>
        <h1 className={cn("text-3xl", "font-bold", "mb-6")}>Stock Management</h1>

        {showForm && (
          <Card className={cn("mb-8")}>
            <CardHeader>
              <CardTitle>Add New Stock Item</CardTitle>
            </CardHeader>
            <CardContent className={cn("space-y-4")}>
              <div className={cn("grid", "md:grid-cols-2", "gap-4")}>
                {(["name", "category", "quantity", "price"] as const).map(field => (
                  <Input
                    key={field}
                    type={field === "quantity" || field === "price" ? "number" : "text"}
                    placeholder={field.toUpperCase()}
                    value={newItem[field]}
                    className={cn(
                      invalidFields.includes(field) && "border-red-500 focus:border-red-500 focus:ring-red-500"
                    )}
                    onChange={e => setNewItem(prev => ({ ...prev, [field]: field === "quantity" || field === "price" ? Number(getInputValue(e)) : getInputValue(e) }))}
                  />
                ))}
              </div>
              <Button onClick={handleAddItem} className={cn("w-full", "bg-blue-500 hover:bg-blue-600 text-white")}>Add Item</Button>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Stock Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={cn("overflow-x-auto")}>
              <Table>
                <TableHeader>
                  <TableRow>
                    {["Name", "Category", "Quantity", "Price", "Actions"].map(h => <TableHead key={h}>{h}</TableHead>)}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stock.length > 0 ? stock.map(item => (
                    <TableRow key={item.id}>
                      {(["name", "category", "quantity", "price"] as const).map(field => (
                        <TableCell key={field}>
                          {editingId === item.id ? (
                            <Input
                              type={field === "quantity" || field === "price" ? "number" : "text"}
                              value={item[field]}
                              className={cn(
                                invalidFields.includes(field) && "border-red-500 focus:border-red-500 focus:ring-red-500"
                              )}
                              onChange={handleEditInput(field, item.id!)}
                            />
                          ) : (
                            item[field]
                          )}
                        </TableCell>
                      ))}
                      <TableCell className={cn("space-x-2")}>
                        {currentUser?.role === "admin" && (
                          editingId === item.id ? (
                            <>
                              <Button size="sm" onClick={() => handleSave(item)}>Save</Button>
                              <Button size="sm" variant="destructive" onClick={() => setEditingId(null)}>Cancel</Button>
                            </>
                          ) : (
                            <>
                              <Button size="sm" onClick={() => setEditingId(item.id!)}>Edit</Button>
                              <Button size="sm" variant="destructive" onClick={() => item.id && handleDelete(item.id)}>Delete</Button>
                            </>
                          )
                        )}
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={5} className={cn("text-center", "text-muted-foreground")}>No stock items</TableCell>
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
