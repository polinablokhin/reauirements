"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Eye, EyeOff } from "lucide-react"
import { FieldTypeConfiguration } from "@/components/field-type-configuration"
import { SlugSelector } from "@/components/slug-selector"

interface FieldConfigurationProps {
  country: string
  reportId: string
}

interface Field {
  id: string
  number: string
  originalName: string
  englishName: string
  description: string
  slug: string
  type: "fixed" | "calculated" | "list" | "formula" | "complex" | "new"
  configuration: any
}

const defaultFields = [
  {
    id: "1",
    number: "1.1",
    originalName: "Uzņēmuma nosaukums",
    englishName: "Company Name",
    description: "Legal name of the company",
    slug: "ic_name",
    type: "fixed" as const,
    configuration: { sources: ["Company Name", "VAT number"] },
  },
  {
    id: "2",
    number: "2.1",
    originalName: "Kopējie ieņēmumi",
    englishName: "Total Revenue",
    description: "Sum of all revenue transactions",
    slug: "currency_sum",
    type: "calculated" as const,
    configuration: {
      conditions: ["Income type", "Currency", "Include in VAT declaration"],
      sources: ["Transaction amount in local currency", "VAT total"],
    },
  },
  {
    id: "3",
    number: "3.1",
    originalName: "Sarežģīta formula",
    englishName: "Complex Calculation",
    description: "Complex business logic calculation",
    slug: "outcome_3",
    type: "complex" as const,
    configuration: {
      description:
        "This field calculates the net profit after applying various tax deductions and business-specific adjustments. The formula includes: (Total Revenue - Operating Expenses) * (1 - Tax Rate) + Special Deductions - Penalty Fees. Additional conditions apply for companies with revenue over €50,000.",
    },
  },
  {
    id: "4",
    number: "4.1",
    originalName: "Aprēķinātā vērtība",
    englishName: "Calculated Value",
    description: "Value calculated from previous fields",
    slug: "calculated_value",
    type: "formula" as const,
    configuration: {
      mathFormula: "currency_sum + outcome_3 * vat_rate",
      displayFormula: "[2.1] Total Revenue + [3.1] Complex Calculation * [5.1] VAT Rate",
      formulaComponents: [
        { id: "1", field: "2", operation: "+" },
        { id: "2", field: "3", operation: "*" },
        { id: "3", field: "5", operation: "" },
      ],
    },
  },
]

export function FieldConfiguration({ country, reportId }: FieldConfigurationProps) {
  const [fields, setFields] = useState<Field[]>(defaultFields)
  const [newField, setNewField] = useState({
    number: "",
    originalName: "",
    englishName: "",
    description: "",
    slug: "",
    type: "" as Field["type"],
  })
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [configurationStep, setConfigurationStep] = useState(false)
  const [editingField, setEditingField] = useState<Field | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [expandedFields, setExpandedFields] = useState<Set<string>>(new Set())

  // Load fields from localStorage on component mount or when country/reportId changes
  useEffect(() => {
    const savedFields = localStorage.getItem(`accounting-fields-${country}-${reportId}`)
    if (savedFields) {
      try {
        const parsedFields = JSON.parse(savedFields)
        setFields(parsedFields)
      } catch (error) {
        console.error("Error loading fields from localStorage:", error)
        // If there's an error, keep the default fields
        setFields(defaultFields)
      }
    } else {
      // If no saved fields, start with default fields for new reports
      setFields(defaultFields)
    }
  }, [country, reportId])

  // Save fields to localStorage whenever fields change
  useEffect(() => {
    localStorage.setItem(`accounting-fields-${country}-${reportId}`, JSON.stringify(fields))
  }, [fields, country, reportId])

  // Get existing fields for formula calculations (excluding the current field being edited)
  const getExistingFieldsForFormula = (excludeId?: string) => {
    return fields
      .filter((field) => field.id !== excludeId)
      .map((field) => ({
        id: field.id,
        number: field.number,
        originalName: field.originalName,
        englishName: field.englishName,
        slug: field.slug,
      }))
  }

  const handleAddField = () => {
    if (newField.number && newField.originalName && newField.englishName && newField.type) {
      setConfigurationStep(true)
    }
  }

  const handleFieldComplete = (configuration: any) => {
    const field: Field = {
      id: Date.now().toString(),
      ...newField,
      configuration,
    }
    setFields([...fields, field])
    setNewField({ number: "", originalName: "", englishName: "", description: "", slug: "", type: "" as Field["type"] })
    setIsDialogOpen(false)
    setConfigurationStep(false)
  }

  const handleDeleteField = (id: string) => {
    const fieldName = fields.find((f) => f.id === id)?.englishName
    if (confirm(`Are you sure you want to delete "${fieldName}"?`)) {
      setFields(fields.filter((field) => field.id !== id))
    }
  }

  const handleEditField = (field: Field) => {
    setEditingField(field)
    setNewField({
      number: field.number,
      originalName: field.originalName,
      englishName: field.englishName,
      description: field.description,
      slug: field.slug,
      type: field.type,
    })
    setIsEditDialogOpen(true)
  }

  const handleUpdateField = (configuration: any) => {
    if (editingField) {
      const updatedField: Field = {
        ...editingField,
        ...newField,
        configuration,
      }
      setFields(fields.map((field) => (field.id === editingField.id ? updatedField : field)))
      setNewField({
        number: "",
        originalName: "",
        englishName: "",
        description: "",
        slug: "",
        type: "" as Field["type"],
      })
      setEditingField(null)
      setIsEditDialogOpen(false)
      setConfigurationStep(false)
    }
  }

  const toggleFieldExpansion = (fieldId: string) => {
    const newExpanded = new Set(expandedFields)
    if (newExpanded.has(fieldId)) {
      newExpanded.delete(fieldId)
    } else {
      newExpanded.add(fieldId)
    }
    setExpandedFields(newExpanded)
  }

  const getTypeColor = (type: Field["type"]) => {
    const colors = {
      fixed: "bg-blue-100 text-blue-800",
      calculated: "bg-green-100 text-green-800",
      list: "bg-purple-100 text-purple-800",
      formula: "bg-orange-100 text-orange-800",
      complex: "bg-red-100 text-red-800",
      new: "bg-gray-100 text-gray-800",
    }
    return colors[type] || "bg-gray-100 text-gray-800"
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Field Configuration</h2>
          <p className="text-gray-600">Configure fields for the selected report</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Add New Field
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white">
            <DialogHeader>
              <DialogTitle>{configurationStep ? "Configure Field Type" : "Add New Field"}</DialogTitle>
              <DialogDescription>
                {configurationStep
                  ? "Set up the specific configuration for this field type"
                  : "Create a new field for the accounting report"}
              </DialogDescription>
            </DialogHeader>

            {!configurationStep ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="number">Field Number</Label>
                    <Input
                      id="number"
                      value={newField.number}
                      onChange={(e) => setNewField({ ...newField, number: e.target.value })}
                      placeholder="e.g., 1.1, 2.3"
                    />
                  </div>
                  <div>
                    <Label htmlFor="slug">Slug</Label>
                    <SlugSelector
                      value={newField.slug}
                      onChange={(slug) => setNewField({ ...newField, slug })}
                      englishName={newField.englishName}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="originalName">Original Name (Local Language)</Label>
                  <Input
                    id="originalName"
                    value={newField.originalName}
                    onChange={(e) => setNewField({ ...newField, originalName: e.target.value })}
                    placeholder="Enter field name in local language"
                  />
                </div>

                <div>
                  <Label htmlFor="englishName">English Translation</Label>
                  <Input
                    id="englishName"
                    value={newField.englishName}
                    onChange={(e) => setNewField({ ...newField, englishName: e.target.value })}
                    placeholder="Enter English translation"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newField.description}
                    onChange={(e) => setNewField({ ...newField, description: e.target.value })}
                    placeholder="Describe the purpose and usage of this field"
                  />
                </div>

                <div>
                  <Label htmlFor="type">Field Type</Label>
                  <Select
                    value={newField.type}
                    onValueChange={(value) => setNewField({ ...newField, type: value as Field["type"] })}
                  >
                    <SelectTrigger className="bg-white">
                      <SelectValue placeholder="Select field type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-gray-200">
                      <SelectItem value="fixed">Fixed value (user profile or tax payer section)</SelectItem>
                      <SelectItem value="calculated">Calculated amount of transactions</SelectItem>
                      <SelectItem value="list">List of transactions</SelectItem>
                      <SelectItem value="formula">Calculated from previous fields in this report</SelectItem>
                      <SelectItem value="complex">This field has very complicated formula</SelectItem>
                      <SelectItem value="new">Need new field</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddField}>Next: Configure Type</Button>
                </div>
              </div>
            ) : (
              <FieldTypeConfiguration
                fieldType={newField.type}
                onComplete={handleFieldComplete}
                onBack={() => setConfigurationStep(false)}
                existingFields={getExistingFieldsForFormula()}
              />
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white">
            <DialogHeader>
              <DialogTitle>{configurationStep ? "Update Field Configuration" : "Edit Field"}</DialogTitle>
              <DialogDescription>
                {configurationStep ? "Update the specific configuration for this field type" : "Edit the field details"}
              </DialogDescription>
            </DialogHeader>

            {!configurationStep ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="editNumber">Field Number</Label>
                    <Input
                      id="editNumber"
                      value={newField.number}
                      onChange={(e) => setNewField({ ...newField, number: e.target.value })}
                      placeholder="e.g., 1.1, 2.3"
                    />
                  </div>
                  <div>
                    <Label htmlFor="editSlug">Slug</Label>
                    <SlugSelector
                      value={newField.slug}
                      onChange={(slug) => setNewField({ ...newField, slug })}
                      englishName={newField.englishName}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="editOriginalName">Original Name (Local Language)</Label>
                  <Input
                    id="editOriginalName"
                    value={newField.originalName}
                    onChange={(e) => setNewField({ ...newField, originalName: e.target.value })}
                    placeholder="Enter field name in local language"
                  />
                </div>

                <div>
                  <Label htmlFor="editEnglishName">English Translation</Label>
                  <Input
                    id="editEnglishName"
                    value={newField.englishName}
                    onChange={(e) => setNewField({ ...newField, englishName: e.target.value })}
                    placeholder="Enter English translation"
                  />
                </div>

                <div>
                  <Label htmlFor="editDescription">Description</Label>
                  <Textarea
                    id="editDescription"
                    value={newField.description}
                    onChange={(e) => setNewField({ ...newField, description: e.target.value })}
                    placeholder="Describe the purpose and usage of this field"
                  />
                </div>

                <div>
                  <Label htmlFor="editType">Field Type</Label>
                  <Select
                    value={newField.type}
                    onValueChange={(value) => setNewField({ ...newField, type: value as Field["type"] })}
                  >
                    <SelectTrigger className="bg-white">
                      <SelectValue placeholder="Select field type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-gray-200">
                      <SelectItem value="fixed">Fixed value (user profile or tax payer section)</SelectItem>
                      <SelectItem value="calculated">Calculated amount of transactions</SelectItem>
                      <SelectItem value="list">List of transactions</SelectItem>
                      <SelectItem value="formula">Calculated from previous fields in this report</SelectItem>
                      <SelectItem value="complex">This field has very complicated formula</SelectItem>
                      <SelectItem value="new">Need new field</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditDialogOpen(false)
                      setEditingField(null)
                      setNewField({
                        number: "",
                        originalName: "",
                        englishName: "",
                        description: "",
                        slug: "",
                        type: "" as Field["type"],
                      })
                    }}
                  >
                    Cancel
                  </Button>
                  <Button onClick={() => setConfigurationStep(true)}>Next: Update Configuration</Button>
                </div>
              </div>
            ) : (
              <FieldTypeConfiguration
                fieldType={newField.type}
                onComplete={handleUpdateField}
                onBack={() => setConfigurationStep(false)}
                initialConfiguration={editingField?.configuration}
                existingFields={getExistingFieldsForFormula(editingField?.id)}
              />
            )}
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-6">
        <h3 className="text-xl font-semibold text-gray-900">Fields Overview</h3>

        {fields.map((field) => (
          <Card key={field.id} className="bg-white border border-gray-200">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-2">
                    <Badge variant="outline" className="text-sm font-mono">
                      {field.number}
                    </Badge>
                    <Badge className={getTypeColor(field.type)}>{field.type}</Badge>
                    <code className="text-sm bg-gray-100 px-2 py-1 rounded">{field.slug}</code>
                  </div>
                  <CardTitle className="text-lg mb-1">{field.originalName}</CardTitle>
                  <CardDescription className="text-sm text-gray-600 mb-2">{field.englishName}</CardDescription>
                  <p className="text-sm text-gray-700">{field.description}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm" onClick={() => toggleFieldExpansion(field.id)}>
                    {expandedFields.has(field.id) ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleEditField(field)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDeleteField(field.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>

            {expandedFields.has(field.id) && (
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Filters/Conditions */}
                  {field.configuration.conditions && field.configuration.conditions.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Filters & Conditions</h4>
                      <div className="space-y-2">
                        {field.configuration.conditions.map((condition: string, index: number) => (
                          <Card key={index} className="bg-gray-50 border border-gray-200">
                            <CardContent className="p-3">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="bg-gray-100 text-gray-700 text-xs">
                                  Filter {index + 1}
                                </Badge>
                                <span className="text-sm">{condition}</span>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Sources */}
                  {field.configuration.sources && field.configuration.sources.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">Data Sources</h4>
                      <div className="space-y-2">
                        {field.configuration.sources.map((source: string, index: number) => (
                          <Card key={index} className="bg-blue-50 border border-blue-200">
                            <CardContent className="p-3">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="bg-blue-100 text-blue-700 text-xs">
                                  Source {index + 1}
                                </Badge>
                                <span className="text-sm">{source}</span>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Complex Formula Description */}
                  {field.configuration.description && (
                    <div className="md:col-span-2">
                      <h4 className="font-semibold text-gray-900 mb-3">Formula Description</h4>
                      <Card className="bg-yellow-50 border border-yellow-200">
                        <CardContent className="p-4">
                          <p className="text-sm text-gray-700 whitespace-pre-wrap">{field.configuration.description}</p>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {/* Mathematical Formula Display - Now shows slugs with operations */}
                  {field.configuration.mathFormula && (
                    <div className="md:col-span-2">
                      <h4 className="font-semibold text-gray-900 mb-3">Technical Formula (Slugs)</h4>
                      <Card className="bg-green-50 border border-green-200">
                        <CardContent className="p-4">
                          <div className="text-center">
                            <code className="text-lg font-mono bg-white px-4 py-2 rounded border inline-block">
                              {field.configuration.mathFormula}
                            </code>
                          </div>
                          <p className="text-xs text-gray-600 mt-2 text-center">
                            This formula uses field slugs for technical implementation
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {/* Display Formula - Shows readable field names */}
                  {field.configuration.displayFormula && (
                    <div className="md:col-span-2">
                      <h4 className="font-semibold text-gray-900 mb-3">Display Formula (Human Readable)</h4>
                      <Card className="bg-blue-50 border border-blue-200">
                        <CardContent className="p-4">
                          <div className="text-center">
                            <code className="text-sm bg-white px-4 py-2 rounded border inline-block">
                              {field.configuration.displayFormula}
                            </code>
                          </div>
                          <p className="text-xs text-gray-600 mt-2 text-center">
                            This formula shows field names for better understanding
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {/* Formula Components Details */}
                  {field.configuration.formulaComponents && field.configuration.formulaComponents.length > 0 && (
                    <div className="md:col-span-2">
                      <h4 className="font-semibold text-gray-900 mb-3">Formula Components</h4>
                      <div className="space-y-3">
                        {field.configuration.formulaComponents.map((component: any, index: number) => (
                          <Card key={component.id} className="bg-orange-50 border border-orange-200">
                            <CardContent className="p-3">
                              <div className="flex items-center gap-2">
                                <Badge className="bg-orange-100 text-orange-800 text-xs">{index + 1}</Badge>
                                <span className="text-sm">
                                  {component.field && component.operation
                                    ? `Field ${component.field} ${component.operation}`
                                    : component.field
                                      ? `Field ${component.field}`
                                      : "Incomplete formula component"}
                                </span>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Empty state */}
                {!field.configuration.conditions &&
                  !field.configuration.sources &&
                  !field.configuration.description &&
                  !field.configuration.mathFormula &&
                  !field.configuration.displayFormula &&
                  !field.configuration.formulaComponents && (
                    <div className="text-center py-8 text-gray-500">
                      <p>No configuration details available for this field.</p>
                    </div>
                  )}
              </CardContent>
            )}
          </Card>
        ))}

        {fields.length === 0 && (
          <Card className="bg-white border border-gray-200">
            <CardContent className="text-center py-12">
              <p className="text-gray-500 mb-4">No fields configured yet.</p>
              <Button onClick={() => setIsDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Field
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
