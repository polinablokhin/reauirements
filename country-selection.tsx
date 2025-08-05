"use client"

import type React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Flag, Plus, Trash2, User, Edit } from "lucide-react"
import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"

interface CountrySelectionProps {
  onCountrySelect: (country: string) => void
}

interface Accountant {
  name: string
  surname: string
  phone: string
  email: string
}

interface Country {
  code: string
  name: string
  description: string
  accountant?: Accountant
}

const defaultCountries: Country[] = [
  {
    code: "LV",
    name: "Latvia",
    description: "Original market with established requirements",
  },
  {
    code: "PL",
    name: "Poland",
    description: "Expanding market with complex VAT requirements",
  },
  {
    code: "RO",
    name: "Romania",
    description: "New market with specific reporting needs",
  },
]

export function CountrySelection({ onCountrySelect }: CountrySelectionProps) {
  const [countries, setCountries] = useState<Country[]>(defaultCountries)
  const [newCountry, setNewCountry] = useState({
    code: "",
    name: "",
    description: "",
  })
  const [newAccountant, setNewAccountant] = useState({
    name: "",
    surname: "",
    phone: "",
    email: "",
  })
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isAccountantDialogOpen, setIsAccountantDialogOpen] = useState(false)
  const [selectedCountryForAccountant, setSelectedCountryForAccountant] = useState<string>("")
  const [editingAccountant, setEditingAccountant] = useState<Accountant | null>(null)

  // Load countries from localStorage on component mount
  useEffect(() => {
    const savedCountries = localStorage.getItem("accounting-countries")
    if (savedCountries) {
      try {
        const parsedCountries = JSON.parse(savedCountries)
        setCountries(parsedCountries)
      } catch (error) {
        console.error("Error loading countries from localStorage:", error)
        // If there's an error, keep the default countries
      }
    }
  }, [])

  // Save countries to localStorage whenever countries change
  useEffect(() => {
    localStorage.setItem("accounting-countries", JSON.stringify(countries))
  }, [countries])

  const handleAddCountry = () => {
    if (newCountry.code && newCountry.name) {
      // Check for duplicate country codes
      const existingCountry = countries.find((c) => c.code.toUpperCase() === newCountry.code.toUpperCase())
      if (existingCountry) {
        alert(`Country with code "${newCountry.code.toUpperCase()}" already exists!`)
        return
      }

      const country: Country = {
        code: newCountry.code.toUpperCase(),
        name: newCountry.name,
        description: newCountry.description,
      }
      setCountries([...countries, country])
      setNewCountry({ code: "", name: "", description: "" })
      setIsDialogOpen(false)
    }
  }

  const handleDeleteCountry = (countryCode: string, event: React.MouseEvent) => {
    event.stopPropagation() // Prevent card click when deleting
    const countryName = countries.find((c) => c.code === countryCode)?.name
    if (
      confirm(
        `Are you sure you want to delete ${countryName}? This will also delete all reports and fields for this country.`,
      )
    ) {
      setCountries(countries.filter((country) => country.code !== countryCode))

      // Also clean up related data from localStorage
      localStorage.removeItem(`accounting-reports-${countryCode}`)
      // Clean up all field data for this country's reports
      const savedReports = localStorage.getItem(`accounting-reports-${countryCode}`)
      if (savedReports) {
        try {
          const reports = JSON.parse(savedReports)
          reports.forEach((report: any) => {
            localStorage.removeItem(`accounting-fields-${countryCode}-${report.id}`)
          })
        } catch (error) {
          console.error("Error cleaning up report data:", error)
        }
      }
    }
  }

  const handleAddAccountant = (countryCode: string, event: React.MouseEvent) => {
    event.stopPropagation()
    setSelectedCountryForAccountant(countryCode)
    const country = countries.find((c) => c.code === countryCode)
    if (country?.accountant) {
      setEditingAccountant(country.accountant)
      setNewAccountant(country.accountant)
    } else {
      setEditingAccountant(null)
      setNewAccountant({ name: "", surname: "", phone: "", email: "" })
    }
    setIsAccountantDialogOpen(true)
  }

  const handleSaveAccountant = () => {
    if (newAccountant.name && newAccountant.surname && newAccountant.email) {
      setCountries(
        countries.map((country) =>
          country.code === selectedCountryForAccountant ? { ...country, accountant: { ...newAccountant } } : country,
        ),
      )
      setNewAccountant({ name: "", surname: "", phone: "", email: "" })
      setEditingAccountant(null)
      setSelectedCountryForAccountant("")
      setIsAccountantDialogOpen(false)
    }
  }

  const handleRemoveAccountant = (countryCode: string, event: React.MouseEvent) => {
    event.stopPropagation()
    const countryName = countries.find((c) => c.code === countryCode)?.name
    if (confirm(`Are you sure you want to remove the accountant contact for ${countryName}?`)) {
      setCountries(
        countries.map((country) => (country.code === countryCode ? { ...country, accountant: undefined } : country)),
      )
    }
  }

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Select Country</h2>
        <p className="text-gray-600">Choose the country for which you want to configure accounting requirements</p>
      </div>

      <div className="flex justify-center mb-6">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Add New Country
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white">
            <DialogHeader>
              <DialogTitle>Add New Country</DialogTitle>
              <DialogDescription>Add a new country to configure accounting requirements</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="countryCode">Country Code</Label>
                <Input
                  id="countryCode"
                  value={newCountry.code}
                  onChange={(e) => setNewCountry({ ...newCountry, code: e.target.value })}
                  placeholder="e.g., DE, FR, IT"
                  maxLength={2}
                />
              </div>
              <div>
                <Label htmlFor="countryName">Country Name</Label>
                <Input
                  id="countryName"
                  value={newCountry.name}
                  onChange={(e) => setNewCountry({ ...newCountry, name: e.target.value })}
                  placeholder="Enter country name"
                />
              </div>
              <div>
                <Label htmlFor="countryDescription">Description</Label>
                <Input
                  id="countryDescription"
                  value={newCountry.description}
                  onChange={(e) => setNewCountry({ ...newCountry, description: e.target.value })}
                  placeholder="Brief description of the market"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddCountry}>Add Country</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={isAccountantDialogOpen} onOpenChange={setIsAccountantDialogOpen}>
          <DialogContent className="bg-white">
            <DialogHeader>
              <DialogTitle>{editingAccountant ? "Edit" : "Add"} Contact Accountant</DialogTitle>
              <DialogDescription>
                {editingAccountant ? "Update" : "Add"} accountant contact information for{" "}
                {countries.find((c) => c.code === selectedCountryForAccountant)?.name}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="accountantName">Name *</Label>
                  <Input
                    id="accountantName"
                    value={newAccountant.name}
                    onChange={(e) => setNewAccountant({ ...newAccountant, name: e.target.value })}
                    placeholder="Enter first name"
                  />
                </div>
                <div>
                  <Label htmlFor="accountantSurname">Surname *</Label>
                  <Input
                    id="accountantSurname"
                    value={newAccountant.surname}
                    onChange={(e) => setNewAccountant({ ...newAccountant, surname: e.target.value })}
                    placeholder="Enter last name"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="accountantEmail">Email *</Label>
                <Input
                  id="accountantEmail"
                  type="email"
                  value={newAccountant.email}
                  onChange={(e) => setNewAccountant({ ...newAccountant, email: e.target.value })}
                  placeholder="Enter email address"
                />
              </div>
              <div>
                <Label htmlFor="accountantPhone">Phone</Label>
                <Input
                  id="accountantPhone"
                  value={newAccountant.phone}
                  onChange={(e) => setNewAccountant({ ...newAccountant, phone: e.target.value })}
                  placeholder="Enter phone number"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsAccountantDialogOpen(false)
                    setNewAccountant({ name: "", surname: "", phone: "", email: "" })
                    setEditingAccountant(null)
                    setSelectedCountryForAccountant("")
                  }}
                >
                  Cancel
                </Button>
                <Button onClick={handleSaveAccountant}>{editingAccountant ? "Update" : "Add"} Accountant</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {countries.map((country) => (
          <Card
            key={country.code}
            className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-300 relative"
            onClick={() => onCountrySelect(country.code)}
          >
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-2 right-2 text-red-600 hover:text-red-700 hover:bg-red-50 z-10"
              onClick={(e) => handleDeleteCountry(country.code, e)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>

            <CardHeader className="text-center">
              <div className="mx-auto mb-4 w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <Flag className="w-8 h-8 text-blue-600" />
              </div>
              <CardTitle className="text-xl">{country.name}</CardTitle>
              <CardDescription>{country.description}</CardDescription>

              {/* Accountant Information */}
              {country.accountant && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <Badge className="bg-green-100 text-green-800 text-xs">Contact Accountant</Badge>
                    <div className="flex space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => handleAddAccountant(country.code, e)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => handleRemoveAccountant(country.code, e)}
                        className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="text-left space-y-1">
                    <p className="text-sm font-medium text-gray-900">
                      {country.accountant.name} {country.accountant.surname}
                    </p>
                    <p className="text-xs text-gray-600">{country.accountant.email}</p>
                    {country.accountant.phone && <p className="text-xs text-gray-600">{country.accountant.phone}</p>}
                  </div>
                </div>
              )}
            </CardHeader>

            <CardContent>
              <div className="space-y-2">
                <Button className="w-full bg-transparent" variant="outline">
                  Configure {country.name}
                </Button>
                {!country.accountant && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                    onClick={(e) => handleAddAccountant(country.code, e)}
                  >
                    <User className="w-4 h-4 mr-2" />
                    Add Contact Accountant
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {countries.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No countries available.</p>
          <Button onClick={() => setIsDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Your First Country
          </Button>
        </div>
      )}
    </div>
  )
}
