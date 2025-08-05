"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Check, ChevronDown } from "lucide-react"

interface SlugOption {
  slug: string
  fieldName: string
}

interface SlugSelectorProps {
  value: string
  onChange: (slug: string) => void
  englishName: string
}

const slugOptions: SlugOption[] = [
  { slug: "method", fieldName: "Method" },
  { slug: "period", fieldName: "Period" },
  { slug: "invoice_address_en", fieldName: "Address in English for invoices" },
  { slug: "person_type", fieldName: "Person Type" },
  { slug: "my_accountant_email", fieldName: "Accountant Email" },
  { slug: "my_accountant", fieldName: "Accountant id" },
  { slug: "invoice_address", fieldName: "Address" },
  { slug: "invoice_bank", fieldName: "Bank name" },
  { slug: "invoice_bank_account", fieldName: "IBAN" },
  { slug: "ic_name", fieldName: "Company Name" },
  { slug: "email_secondary", fieldName: "Email for communication (if user created by accountant)" },
  { slug: "invoice_bank2", fieldName: "Bank name 2" },
  { slug: "invoice_bank_account2", fieldName: "IBAN 2" },
  { slug: "first_name", fieldName: "Name" },
  { slug: "last_name", fieldName: "Last Name" },
  { slug: "email", fieldName: "Email" },
  { slug: "account_nr", fieldName: "Account Number" },
  { slug: "user_phone", fieldName: "Phone" },
  { slug: "rate_id", fieldName: "ID of Tax Regime Rate" },
  { slug: "pers_code", fieldName: "Personal code or ID" },
  { slug: "vat_code", fieldName: "VAT number" },
  { slug: "is_vat_payer", fieldName: "VAT Payer status" },
  { slug: "nace_primary_id", fieldName: "NACE primary id" },
  { slug: "quarter_vat_report", fieldName: "Create VAT reports by quarter" },
  { slug: "nace_secondary_id", fieldName: "NACE secondary id" },
  { slug: "analytic_register", fieldName: "Analytical accounting register number or name" },
  { slug: "asset_deal_type", fieldName: "Fixed asset calculation type" },
  { slug: "invoice_bank_account", fieldName: "Bank account" },
  { slug: "currency_sum", fieldName: "Transaction amount, euro" },
  { slug: "d_type_name", fieldName: "Transaction type" },
  { slug: "doc_date", fieldName: "Date" },
  { slug: "deal_type", fieldName: "Deal type" },
  { slug: "doc_name_num", fieldName: "Document name, number" },
  { slug: "d_type_doc_income", fieldName: "Document type" },
  { slug: "d_type_doc", fieldName: "Document type" },
  { slug: "partner_email", fieldName: "Email" },
  { slug: "outcome_3_exist", fieldName: "Non-business-related expenses exist" },
  { slug: "factura_number", fieldName: "Invoice number" },
  { slug: "include_declaration", fieldName: "Include in VAT declaration" },
  { slug: "income_type", fieldName: "Revenue type" },
  { slug: "outcome_type", fieldName: "Expense type" },
  { slug: "outcome_div_2", fieldName: "Non-business-related costs" },
  { slug: "outcome_div_1", fieldName: "Costs related to auxiliary activities" },
  { slug: "outcome_div_exist", fieldName: "Cost distribution" },
  { slug: "create_fixed_asset", fieldName: "Create fixed asset" },
  { slug: "partner_legal_address", fieldName: "Legal address" },
  { slug: "partner_requisites", fieldName: "Client's bank account" },
  { slug: "description", fieldName: "Comments" },
  { slug: "partner_contract", fieldName: "Contract number" },
  { slug: "pay_till", fieldName: "Payment due date" },
  { slug: "p_type", fieldName: "Payment method" },
  { slug: "nace", fieldName: "Nace" },
  { slug: "partner_name", fieldName: "Name" },
  { slug: "service_period_memo", fieldName: "Service provision term/period" },
  { slug: "o_type", fieldName: "Service/Product" },
  { slug: "fixed_asset_title", fieldName: "Fixed asset name" },
  { slug: "partner_category", fieldName: "Partner category" },
  { slug: "partner_type", fieldName: "Partner type" },
  { slug: "uploaded_file", fieldName: "Add document" },
  { slug: "outcome_3_interest", fieldName: "Percentage ratio, %" },
  { slug: "currency_sum_vat", fieldName: "VAT total" },
  { slug: "vat_rate", fieldName: "VAT rate (%)" },
  { slug: "partner_vat_number", fieldName: "VAT number" },
  { slug: "partner_reg_number", fieldName: "Registration number" },
  { slug: "invoice_design", fieldName: "Invoice design" },
  { slug: "invoice_language", fieldName: "Invoice language" },
  { slug: "vat_reverse_rate", fieldName: "Reverse VAT rate" },
  { slug: "currency_sum_native", fieldName: "Amount in currency" },
  { slug: "outcome_3", fieldName: "Amount, euro" },
  { slug: "partner_phone", fieldName: "Phone" },
  { slug: "transaction_form", fieldName: "Transaction form" },
  { slug: "transaction_type", fieldName: "Transaction type" },
  { slug: "country", fieldName: "Country/Transaction location" },
  { slug: "currency_type", fieldName: "Currency" },
]

export function SlugSelector({ value, onChange, englishName }: SlugSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [customSlug, setCustomSlug] = useState("")

  // Auto-select slug based on English name
  useEffect(() => {
    if (englishName && !value) {
      const matchingOption = slugOptions.find((option) => option.fieldName.toLowerCase() === englishName.toLowerCase())
      if (matchingOption) {
        onChange(matchingOption.slug)
      }
    }
  }, [englishName, value, onChange])

  const filteredOptions = slugOptions.filter(
    (option) =>
      option.fieldName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      option.slug.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const selectedOption = slugOptions.find((option) => option.slug === value)

  const handleSelectOption = (slug: string) => {
    onChange(slug)
    setIsOpen(false)
    setSearchTerm("")
  }

  const handleCustomSlug = () => {
    if (customSlug.trim()) {
      onChange(customSlug.trim())
      setIsOpen(false)
      setCustomSlug("")
      setSearchTerm("")
    }
  }

  return (
    <div className="relative">
      <div className="flex gap-2">
        <Input
          value={selectedOption ? `${selectedOption.slug} - ${selectedOption.fieldName}` : value || ""}
          placeholder="Select or enter slug"
          readOnly
          onClick={() => setIsOpen(!isOpen)}
          className="cursor-pointer bg-white"
        />
        <Button type="button" variant="outline" size="sm" onClick={() => setIsOpen(!isOpen)} className="bg-white">
          <ChevronDown className="w-4 h-4" />
        </Button>
      </div>

      {isOpen && (
        <Card className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-gray-200 shadow-lg">
          <CardContent className="p-0">
            <div className="p-3 border-b">
              <Input
                placeholder="Search by field name or slug..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-white"
              />
            </div>

            <div className="max-h-60 overflow-y-auto">
              {filteredOptions.map((option) => (
                <div
                  key={option.slug}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                  onClick={() => handleSelectOption(option.slug)}
                >
                  <div className="flex-1">
                    <div className="font-mono text-sm text-blue-600">{option.slug}</div>
                    <div className="text-sm text-gray-700">{option.fieldName}</div>
                  </div>
                  {value === option.slug && <Check className="w-4 h-4 text-green-600" />}
                </div>
              ))}

              {filteredOptions.length === 0 && searchTerm && (
                <div className="p-3 text-center text-gray-500">No matching options found</div>
              )}
            </div>

            <div className="p-3 border-t bg-gray-50">
              <div className="text-sm text-gray-600 mb-2">Or enter custom slug:</div>
              <div className="flex gap-2">
                <Input
                  placeholder="custom_slug"
                  value={customSlug}
                  onChange={(e) => setCustomSlug(e.target.value)}
                  className="bg-white"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleCustomSlug()
                    }
                  }}
                />
                <Button size="sm" onClick={handleCustomSlug} disabled={!customSlug.trim()}>
                  Use
                </Button>
              </div>
            </div>

            <div className="p-2">
              <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="w-full">
                Close
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
