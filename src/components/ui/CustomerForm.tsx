// src/components/CustomerForm.tsx
"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Customer } from "@/pages/Customers"

interface CustomerFormProps {
  onAddCustomer: (customer: Omit<Customer, "id">) => Promise<void>
}

export default function CustomerForm({ onAddCustomer }: CustomerFormProps) {
  const [newCustomer, setNewCustomer] = useState<Omit<Customer, "id">>({
    name: "",
    phone: "",
    email: "",
    address: "",
  })
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (field: keyof Omit<Customer, "id">, value: string) => {
    setNewCustomer(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    if (!newCustomer.name || !newCustomer.phone) {
      alert("Name and phone are required")
      return
    }

    setSubmitting(true)
    await onAddCustomer(newCustomer)
    setNewCustomer({ name: "", phone: "", email: "", address: "" })
    setSubmitting(false)
  }

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <Input
          type="text"
          placeholder="Customer Name"
          value={newCustomer.name}
          onChange={(e) => handleChange("name", e.target.value)}
        />
        <Input
          type="tel"
          placeholder="Phone"
          value={newCustomer.phone}
          onChange={(e) => handleChange("phone", e.target.value)}
        />
        <Input
          type="email"
          placeholder="Email"
          value={newCustomer.email}
          onChange={(e) => handleChange("email", e.target.value)}
        />
        <Input
          type="text"
          placeholder="Address"
          value={newCustomer.address}
          onChange={(e) => handleChange("address", e.target.value)}
        />
      </div>
      <Button onClick={handleSubmit} className="w-full" disabled={submitting}>
        {submitting ? "Adding..." : "Add Customer"}
      </Button>
    </div>
  )
}
