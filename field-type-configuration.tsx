"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Trash2 } from "lucide-react"

interface FieldTypeConfigurationProps {
  fieldType: "fixed" | "calculated" | "list" | "formula" | "complex" | "new"
  onComplete: (configuration: any) => void
  onBack: () => void
  initialConfiguration?: any
  existingFields?: Array<{ id: string; number: string; originalName: string; englishName: string; slug: string }>
}

interface FormulaComponent {
  id: string
  field: string
  operation: string
  nextField?: string
}

export function FieldTypeConfiguration({
  fieldType,
  onComplete,
  onBack,
  initialConfiguration,
  existingFields = [],
}: FieldTypeConfigurationProps) {
  const [configuration, setConfiguration] = useState<any>(initialConfiguration || {})
  const [formulaComponents, setFormulaComponents] = useState<FormulaComponent[]>(
    initialConfiguration?.formulaComponents || [{ id: "1", field: "", operation: "", nextField: "" }],
  )

  const fixedValueSources = [
    "Name",
    "Last Name",
    "Company Name",
    "Email",
    "Accountant Email",
    "Secondary Email",
    "Personal code or ID",
    "VAT number",
    "Phone",
    "Email for communication (if user created by accountant)",
    "Bank name",
    "IBAN",
    "Bank name 2",
    "IBAN 2",
    "Tax Regime Rate",
    "NACE primary id",
    "NACE secondary id",
    "Address",
  ]

  const transactionConditions = [
    "Transaction type",
    "Income type (group in transaction type list)",
    "Expense type (group in transaction type list)",
    "Currency",
    "Document type (income)",
    "Document type (expense)",
    "Non-business-related expenses exist",
    "Include in VAT declaration",
    "Costs distribution exist",
    "Payment method (and status)",
    "Nace",
    "Service/Product",
    "Partner category",
    "Partner type",
    "VAT rate (%)",
    "Reverse VAT rate",
    "Transaction form",
    "Transaction type",
    "Country/Transaction location",
    "Create fixed asset",
    "Fixed asset calculation type",
  ]

  const calculatedSources = [
    "Transaction amount in local currency",
    "Costs related to auxiliary activities in local currency",
    "Non-business-related costs in local currency",
    "VAT total",
    "Amount in currency",
  ]

  const listSources = [
    "Date",
    "Document name, number",
    "Document type (income)",
    "Document type (expense)",
    "Partner Email",
    "Invoice number",
    "Revenue type",
    "Expense type",
    "Non-business-related costs",
    "Costs related to auxiliary activities",
    "Cost distribution",
    "Legal address",
    "Client's bank account",
    "Comments",
    "Contract number",
    "Payment due date",
    "Nace",
    "Partner Name",
    "Service provision term/period",
    "Service/Product",
    "Fixed asset name",
    "Partner category",
    "Partner type",
    "Percentage ratio, %",
    "VAT total",
    "VAT rate (%)",
    "VAT number",
    "Registration number",
    "Reverse VAT rate",
    "Amount in currency",
    "Amount, euro",
    "Partner Phone",
    "Transaction form",
    "Transaction type",
    "Country/Transaction location",
    "Fixed asset calculation type",
    "Analytical accounting register number or name",
    "Currency",
  ]

  const operations = [
    { value: "+", label: "+ (Addition)" },
    { value: "-", label: "- (Subtraction)" },
    { value: "*", label: "* (Multiplication)" },
    { value: "/", label: "/ (Division)" },
    { value: "^", label: "^ (Power)" },
    { value: "%", label: "% (Modulo)" },
  ]

  const addFormulaComponent = () => {
    const newComponent: FormulaComponent = {
      id: Date.now().toString(),
      field: "",
      operation: "",
      nextField: "",
    }
    setFormulaComponents([...formulaComponents, newComponent])
  }

  const removeFormulaComponent = (id: string) => {
    if (formulaComponents.length > 1) {
      setFormulaComponents(formulaComponents.filter((comp) => comp.id !== id))
    }
  }

  const updateFormulaComponent = (id: string, updates: Partial<FormulaComponent>) => {
    setFormulaComponents(formulaComponents.map((comp) => (comp.id === id ? { ...comp, ...updates } : comp)))
  }

  const generateFormulaString = () => {
    let formula = ""
    let isFirstComponent = true

    formulaComponents.forEach((comp) => {
      if (comp.field) {
        const field = existingFields.find((f) => f.id === comp.field)
        if (field) {
          if (!isFirstComponent && comp.operation) {
            formula += ` ${comp.operation} `
          }
          formula += field.slug
          isFirstComponent = false
        }
      }
    })

    return formula
  }

  const generateDisplayFormula = () => {
    let formula = ""
    let isFirstComponent = true

    formulaComponents.forEach((comp) => {
      if (comp.field) {
        const field = existingFields.find((f) => f.id === comp.field)
        if (field) {
          if (!isFirstComponent && comp.operation) {
            formula += ` ${comp.operation} `
          }
          formula += `[${field.number}] ${field.englishName}`
          isFirstComponent = false
        }
      }
    })

    return formula
  }

  const handleComplete = () => {
    let finalConfiguration = { ...configuration }

    if (fieldType === "formula") {
      finalConfiguration = {
        ...configuration,
        formulaComponents,
        mathFormula: generateFormulaString(), // This will contain slugs with operations
        displayFormula: generateDisplayFormula(), // This will contain readable names for display
      }
    }

    onComplete(finalConfiguration)
  }

  const renderFixedValueConfiguration = () => (
    <div className="space-y-6">
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle>Fixed Value Sources</CardTitle>
          <CardDescription>Select the sources for this fixed value field</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {fixedValueSources.map((source) => (
              <div key={source} className="flex items-center space-x-2">
                <Checkbox
                  id={source}
                  checked={configuration.sources?.includes(source)}
                  onCheckedChange={(checked) => {
                    const sources = configuration.sources || []
                    if (checked) {
                      setConfiguration({
                        ...configuration,
                        sources: [...sources, source],
                      })
                    } else {
                      setConfiguration({
                        ...configuration,
                        sources: sources.filter((s: string) => s !== source),
                      })
                    }
                  }}
                />
                <Label htmlFor={source} className="text-sm">
                  {source}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderCalculatedConfiguration = () => (
    <div className="space-y-6">
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle>Transaction Conditions</CardTitle>
          <CardDescription>Select conditions for field calculations (filters)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {transactionConditions.map((condition) => (
              <div key={condition} className="flex items-center space-x-2">
                <Checkbox
                  id={condition}
                  checked={configuration.conditions?.includes(condition)}
                  onCheckedChange={(checked) => {
                    const conditions = configuration.conditions || []
                    if (checked) {
                      setConfiguration({
                        ...configuration,
                        conditions: [...conditions, condition],
                      })
                    } else {
                      setConfiguration({
                        ...configuration,
                        conditions: conditions.filter((c: string) => c !== condition),
                      })
                    }
                  }}
                />
                <Label htmlFor={condition} className="text-sm">
                  {condition}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle>Data Sources</CardTitle>
          <CardDescription>Select sources for calculated amounts (all fields will be summarized)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {calculatedSources.map((source) => (
              <div key={source} className="flex items-center space-x-2">
                <Checkbox
                  id={source}
                  checked={configuration.sources?.includes(source)}
                  onCheckedChange={(checked) => {
                    const sources = configuration.sources || []
                    if (checked) {
                      setConfiguration({
                        ...configuration,
                        sources: [...sources, source],
                      })
                    } else {
                      setConfiguration({
                        ...configuration,
                        sources: sources.filter((s: string) => s !== source),
                      })
                    }
                  }}
                />
                <Label htmlFor={source} className="text-sm">
                  {source}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderListConfiguration = () => (
    <div className="space-y-6">
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle>Transaction Conditions</CardTitle>
          <CardDescription>Select conditions for filtering transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {transactionConditions.map((condition) => (
              <div key={condition} className="flex items-center space-x-2">
                <Checkbox
                  id={condition}
                  checked={configuration.conditions?.includes(condition)}
                  onCheckedChange={(checked) => {
                    const conditions = configuration.conditions || []
                    if (checked) {
                      setConfiguration({
                        ...configuration,
                        conditions: [...conditions, condition],
                      })
                    } else {
                      setConfiguration({
                        ...configuration,
                        conditions: conditions.filter((c: string) => c !== condition),
                      })
                    }
                  }}
                />
                <Label htmlFor={condition} className="text-sm">
                  {condition}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle>List Columns</CardTitle>
          <CardDescription>Select fields to show as columns (all fields will be shown as columns)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 max-h-60 overflow-y-auto">
            {listSources.map((source) => (
              <div key={source} className="flex items-center space-x-2">
                <Checkbox
                  id={source}
                  checked={configuration.sources?.includes(source)}
                  onCheckedChange={(checked) => {
                    const sources = configuration.sources || []
                    if (checked) {
                      setConfiguration({
                        ...configuration,
                        sources: [...sources, source],
                      })
                    } else {
                      setConfiguration({
                        ...configuration,
                        sources: sources.filter((s: string) => s !== source),
                      })
                    }
                  }}
                />
                <Label htmlFor={source} className="text-sm">
                  {source}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderFormulaConfiguration = () => (
    <div className="space-y-6">
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle>Formula Builder</CardTitle>
          <CardDescription>Set formula based on the fields from this report</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {existingFields.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No previous fields available for formula calculation.</p>
                <p className="text-sm">Add other fields to this report first.</p>
              </div>
            ) : (
              <>
                {formulaComponents.map((component, index) => (
                  <div key={component.id} className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">{index + 1}</Badge>
                      {formulaComponents.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFormulaComponent(component.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Field</Label>
                        <Select
                          value={component.field}
                          onValueChange={(value) => updateFormulaComponent(component.id, { field: value })}
                        >
                          <SelectTrigger className="bg-white">
                            <SelectValue placeholder="Choose existing field" />
                          </SelectTrigger>
                          <SelectContent className="bg-white border border-gray-200">
                            {existingFields.map((field) => (
                              <SelectItem key={field.id} value={field.id}>
                                [{field.number}] {field.englishName} ({field.slug})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {index < formulaComponents.length - 1 && (
                        <div>
                          <Label>Operation</Label>
                          <Select
                            value={component.operation}
                            onValueChange={(value) => updateFormulaComponent(component.id, { operation: value })}
                          >
                            <SelectTrigger className="bg-white">
                              <SelectValue placeholder="Choose operation" />
                            </SelectTrigger>
                            <SelectContent className="bg-white border border-gray-200">
                              {operations.map((op) => (
                                <SelectItem key={op.value} value={op.value}>
                                  {op.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>

                    {index < formulaComponents.length - 1 && <div className="border-b border-gray-200 pb-4"></div>}
                  </div>
                ))}

                <Button
                  variant="outline"
                  onClick={addFormulaComponent}
                  className="w-full bg-white border border-gray-300"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Another Field
                </Button>

                {/* Formula Previews */}
                {formulaComponents.some((comp) => comp.field) && (
                  <div className="space-y-4">
                    <Card className="bg-blue-50 border border-blue-200">
                      <CardHeader>
                        <CardTitle className="text-sm">Display Formula (for users)</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <code className="text-sm bg-white px-3 py-2 rounded border block">
                          {generateDisplayFormula()}
                        </code>
                      </CardContent>
                    </Card>

                    <Card className="bg-green-50 border border-green-200">
                      <CardHeader>
                        <CardTitle className="text-sm">Technical Formula (with slugs)</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <code className="text-sm bg-white px-3 py-2 rounded border block font-mono">
                          {generateFormulaString()}
                        </code>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderComplexConfiguration = () => (
    <div className="space-y-6">
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle>Complex Formula Description</CardTitle>
          <CardDescription>Please describe the complicated formula for this field</CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Please describe the formula in detail, including any special conditions, calculations, or business logic that applies to this field..."
            value={configuration.description || ""}
            onChange={(e) =>
              setConfiguration({
                ...configuration,
                description: e.target.value,
              })
            }
            rows={6}
            className="bg-white"
          />
        </CardContent>
      </Card>
    </div>
  )

  const renderConfiguration = () => {
    switch (fieldType) {
      case "fixed":
        return renderFixedValueConfiguration()
      case "calculated":
        return renderCalculatedConfiguration()
      case "list":
        return renderListConfiguration()
      case "formula":
        return renderFormulaConfiguration()
      case "complex":
        return renderComplexConfiguration()
      case "new":
        return (
          <Card className="bg-white border border-gray-200">
            <CardHeader>
              <CardTitle>New Field Type</CardTitle>
              <CardDescription>This field type needs to be developed</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                This field requires a new field type to be created. Please contact the development team.
              </p>
            </CardContent>
          </Card>
        )
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {renderConfiguration()}

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button onClick={handleComplete}>Complete Field Configuration</Button>
      </div>
    </div>
  )
}
