"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn, getInputValue, validateSupplier } from "@/lib/utils"

interface Supplier {
  id?: string
  name: string
  contact_person: string
  phone: string
  email: string
  address: string
}

interface User {
  id: string
  email: string
  role: "admin" | "staff"
}

export default function SuppliersPage() {
  const router = useRouter()
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [invalidFields, setInvalidFields] = useState<string[]>([])

  const [newSupplier, setNewSupplier] = useState<Supplier>({
    name: "",
    contact_person: "",
    phone: "",
    email: "",
    address: "",
  })

  useEffect(() => {
    const userString = localStorage.getItem("currentUser")
    if (!userString) {
      router.push("/login")
      return
    }
    const user: User = JSON.parse(userString)
    setCurrentUser(user)
    fetchSuppliers()
  }, [router])

  const fetchSuppliers = async () => {
    try {
      const response = await fetch("/api/suppliers")
      const data: Supplier[] = await response.json()
      setSuppliers(data)
    } catch (err) {
      console.error("Error fetching suppliers:", err)
    }
  }

  const handleAddSupplier = async () => {
    if (currentUser?.role !== "admin") return

    if (!validateSupplier(newSupplier)) {
      alert("All fields are required!")
      setInvalidFields(Object.entries(newSupplier).filter(([_, val]) => (val as string).trim() === "").map(([key]) => key))
      return
    }

    setInvalidFields([])

    try {
      const response = await fetch("/api/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSupplier),
      })
      if (response.ok) {
        fetchSuppliers()
        setNewSupplier({ name: "", contact_person: "", phone: "", email: "", address: "" })
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleEditInput = (field: keyof Supplier, id: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = getInputValue(e)
    setSuppliers((prev) =>
      prev.map((sup) => (sup.id === id ? { ...sup, [field]: value } : sup))
    )
  }

  const handleSave = async (supplier: Supplier) => {
    if (!supplier.id) return

    if (!validateSupplier(supplier)) {
      alert("All fields are required!")
      setInvalidFields(Object.entries(supplier).filter(([_, val]) => (val as string).trim() === "").map(([key]) => key))
      return
    }

    setInvalidFields([])

    try {
      const response = await fetch(`/api/suppliers/${supplier.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(supplier),
      })
      if (!response.ok) throw new Error("Failed to update supplier")
      setEditingId(null)
      fetchSuppliers()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this supplier?")) return
    try {
      const response = await fetch(`/api/suppliers/${id}`, { method: "DELETE" })
      if (!response.ok) throw new Error("Failed to delete supplier")
      fetchSuppliers()
    } catch (err) {
      console.error(err)
    }
  }

  const showForm = currentUser?.role === "admin"

  return (
    <div className={cn("min-h-screen", "bg-background")}>
      <nav className={cn("border-b", "bg-card", "p-4")}>
        <Button variant="ghost" onClick={() => router.back()}>
          ← Back
        </Button>
      </nav>

      <main className={cn("max-w-7xl", "mx-auto", "px-4", "py-8")}>
        <h1 className={cn("text-3xl", "font-bold", "mb-6")}>Suppliers Management</h1>

        {showForm && (
          <Card className={cn("mb-8")}>
            <CardHeader>
              <CardTitle>Add New Supplier</CardTitle>
            </CardHeader>
            <CardContent className={cn("space-y-4")}>
              <div className={cn("grid", "md:grid-cols-2", "gap-4")}>
                {(["name", "contact_person", "phone", "email", "address"] as const).map((field) => (
                  <Input
                    key={field}
                    type={field === "email" ? "email" : field === "phone" ? "tel" : "text"}
                    placeholder={field.replace(/_/g, " ").toUpperCase()}
                    value={newSupplier[field]}
                    className={cn(
                      field === "address" && "md:col-span-2",
                      invalidFields.includes(field) && "border-red-500 focus:border-red-500 focus:ring-red-500"
                    )}
                    onChange={(e) =>
                      setNewSupplier((prev) => ({ ...prev, [field]: getInputValue(e) }))
                    }
                  />
                ))}
              </div>
              <Button
                className={cn("w-full", "bg-blue-500 hover:bg-blue-600 text-white")}
                onClick={handleAddSupplier}
              >
                Add Supplier
              </Button>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Suppliers List</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={cn("overflow-x-auto")}>
              <Table>
                <TableHeader>
                  <TableRow>
                    {["Name", "Contact Person", "Phone", "Email", "Address", "Actions"].map((h) => (
                      <TableHead key={h}>{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {suppliers.length > 0 ? (
                    suppliers.map((supplier) => (
                      <TableRow key={supplier.id}>
                        {(["name", "contact_person", "phone", "email", "address"] as const).map((field) => (
                          <TableCell key={field}>
                            {editingId === supplier.id ? (
                              <Input
                                value={supplier[field]}
                                onChange={handleEditInput(field, supplier.id!)}
                                className={cn(
                                  invalidFields.includes(field) && "border-red-500 focus:border-red-500 focus:ring-red-500"
                                )}
                              />
                            ) : (
                              supplier[field]
                            )}
                          </TableCell>
                        ))}
                        <TableCell className={cn("space-x-2")}>
                          {currentUser?.role === "admin" && (
                            editingId === supplier.id ? (
                              <>
                                <Button size="sm" onClick={() => handleSave(supplier)}>Save</Button>
                                <Button size="sm" variant="destructive" onClick={() => setEditingId(null)}>Cancel</Button>
                              </>
                            ) : (
                              <>
                                <Button size="sm" onClick={() => setEditingId(supplier.id!)}>Edit</Button>
                                <Button size="sm" variant="destructive" onClick={() => supplier.id && handleDelete(supplier.id)}>Delete</Button>
                              </>
                            )
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className={cn("text-center", "text-muted-foreground")}>
                        No suppliers added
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
