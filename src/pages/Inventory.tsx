"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

// ------------------- TYPES -------------------
interface InventoryItem {
  id: number
  item_name: string
  quantity: number
  unit_price: number
  reorder_level: number
}

interface CurrentUser {
  userId: number
  email: string
  role: "admin" | "staff"
}

// ------------------- COMPONENT -------------------
export default function InventoryPage() {
  const router = useRouter()
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)
  const [newItem, setNewItem] = useState<Omit<InventoryItem, "id">>({
    item_name: "",
    quantity: 0,
    unit_price: 0,
    reorder_level: 0,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // ------------------- FETCH INVENTORY -------------------
  const fetchInventory = async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/inventory")
      if (!res.ok) throw new Error("Failed to fetch inventory")
      const data: InventoryItem[] = await res.json()
      setInventory(data)
    } catch (err: any) {
      console.error(err)
      setError(err.message || "Error fetching inventory")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const user = localStorage.getItem("currentUser")
    if (!user) return router.push("/login")
    setCurrentUser(JSON.parse(user))
    fetchInventory()
  }, [])

  // ------------------- HANDLERS -------------------
  const handleInput = (field: keyof typeof newItem) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = field === "item_name" ? e.currentTarget.value : Number(e.currentTarget.value)
    setNewItem(prev => ({ ...prev, [field]: value }))
  }

  const handleAddItem = async () => {
    if (!currentUser) return
    if (currentUser.role === "staff" && newItem.quantity < 0) {
      alert("Staff cannot add negative quantity")
      return
    }

    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newItem),
      })
      if (!res.ok) throw new Error("Failed to add inventory item")
      setNewItem({ item_name: "", quantity: 0, unit_price: 0, reorder_level: 0 })
      fetchInventory()
    } catch (err: any) {
      console.error(err)
      alert(err.message || "Error adding item")
    }
  }

  const handleUpdateItem = async (item: InventoryItem) => {
    if (!currentUser) return
    try {
      const payload: Partial<InventoryItem> = {
        id: item.id,
        item_name: item.item_name,
        quantity: item.quantity,
      }

      if (currentUser.role === "admin") {
        payload.unit_price = item.unit_price
        payload.reorder_level = item.reorder_level
      }

      const res = await fetch("/api/inventory", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("Failed to update inventory item")
      fetchInventory()
    } catch (err: any) {
      console.error(err)
      alert(err.message || "Error updating item")
    }
  }

  const handleDeleteItem = async (id: number) => {
    if (!confirm("Are you sure you want to delete this item?")) return
    try {
      const res = await fetch(`/api/inventory?id=${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Failed to delete item")
      fetchInventory()
    } catch (err: any) {
      console.error(err)
      alert(err.message || "Error deleting item")
    }
  }

  // ------------------- CALCULATE TOTAL -------------------
  const totalValue = inventory.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)

  // ------------------- RENDER -------------------
  return (
    <div className="min-h-screen bg-background p-4">
      <nav className="border-b bg-card p-4 mb-4 flex justify-between items-center">
        <Button variant="ghost" onClick={() => router.back()}>
          ← Back
        </Button>
        <div>Total Inventory Value: ${totalValue.toFixed(2)}</div>
      </nav>

      {error && <div className="text-red-500 mb-4">{error}</div>}

      {/* Add Item Form */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Add New Inventory Item</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2 flex-wrap">
          <Input
            placeholder="Item Name"
            value={newItem.item_name}
            onChange={handleInput("item_name")}
          />
          <Input
            type="number"
            placeholder="Quantity"
            value={newItem.quantity}
            onChange={handleInput("quantity")}
          />
          {currentUser?.role === "admin" && (
            <>
              <Input
                type="number"
                placeholder="Unit Price"
                value={newItem.unit_price}
                onChange={handleInput("unit_price")}
              />
              <Input
                type="number"
                placeholder="Reorder Level"
                value={newItem.reorder_level}
                onChange={handleInput("reorder_level")}
              />
            </>
          )}
          <Button onClick={handleAddItem}>Add Item</Button>
        </CardContent>
      </Card>

      {/* Inventory Table */}
      {loading ? (
        <div>Loading inventory...</div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item Name</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Unit Price</TableHead>
              <TableHead>Total Value</TableHead>
              <TableHead>Reorder Level</TableHead>
              {currentUser?.role === "admin" && <TableHead>Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {inventory.map(item => (
              <TableRow key={item.id}>
                <TableCell>
                  <Input
                    value={item.item_name}
                    onChange={e =>
                      setInventory(prev =>
                        prev.map(i => (i.id === item.id ? { ...i, item_name: e.currentTarget.value } : i))
                      )
                    }
                    onBlur={() => handleUpdateItem(item)}
                  />
                </TableCell>
                <TableCell>
                  <Input
                    type="number"
                    value={item.quantity}
                    onChange={e =>
                      setInventory(prev =>
                        prev.map(i => (i.id === item.id ? { ...i, quantity: Number(e.currentTarget.value) } : i))
                      )
                    }
                    onBlur={() => handleUpdateItem(item)}
                  />
                </TableCell>
                <TableCell>
                  {currentUser?.role === "admin" ? (
                    <Input
                      type="number"
                      value={item.unit_price}
                      onChange={e =>
                        setInventory(prev =>
                          prev.map(i => (i.id === item.id ? { ...i, unit_price: Number(e.currentTarget.value) } : i))
                        )
                      }
                      onBlur={() => handleUpdateItem(item)}
                    />
                  ) : (
                    item.unit_price
                  )}
                </TableCell>
                <TableCell>{(item.quantity * item.unit_price).toFixed(2)}</TableCell>
                <TableCell>
                  {currentUser?.role === "admin" ? (
                    <Input
                      type="number"
                      value={item.reorder_level}
                      onChange={e =>
                        setInventory(prev =>
                          prev.map(i => (i.id === item.id ? { ...i, reorder_level: Number(e.currentTarget.value) } : i))
                        )
                      }
                      onBlur={() => handleUpdateItem(item)}
                    />
                  ) : (
                    item.reorder_level
                  )}
                </TableCell>
                {currentUser?.role === "admin" && (
                  <TableCell className="flex gap-2">
                    <Button size="sm" onClick={() => handleUpdateItem(item)}>
                      Update
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteItem(item.id)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
