"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Globe, FileText, Settings } from "lucide-react"
import { CountrySelection } from "@/components/country-selection"
import { ReportManagement } from "@/components/report-management"
import { FieldConfiguration } from "@/components/field-configuration"

export default function HomePage() {
  const [currentStep, setCurrentStep] = useState<"countries" | "reports" | "fields">("countries")
  const [selectedCountry, setSelectedCountry] = useState<string>("")
  const [selectedReport, setSelectedReport] = useState<string>("")

  const handleCountrySelect = (country: string) => {
    setSelectedCountry(country)
    setCurrentStep("reports")
  }

  const handleReportSelect = (reportId: string) => {
    setSelectedReport(reportId)
    setCurrentStep("fields")
  }

  const handleBack = () => {
    if (currentStep === "fields") {
      setCurrentStep("reports")
    } else if (currentStep === "reports") {
      setCurrentStep("countries")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Accounting Requirements Form</h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Automated system for gathering accounting and reporting requirements from international accountants
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div
              className={`flex items-center space-x-2 px-4 py-2 rounded-full ${
                currentStep === "countries" ? "bg-blue-500 text-white" : "bg-white text-gray-600"
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Countries</span>
            </div>
            <div className="w-8 h-0.5 bg-gray-300"></div>
            <div
              className={`flex items-center space-x-2 px-4 py-2 rounded-full ${
                currentStep === "reports" ? "bg-blue-500 text-white" : "bg-white text-gray-600"
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Reports</span>
            </div>
            <div className="w-8 h-0.5 bg-gray-300"></div>
            <div
              className={`flex items-center space-x-2 px-4 py-2 rounded-full ${
                currentStep === "fields" ? "bg-blue-500 text-white" : "bg-white text-gray-600"
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Fields</span>
            </div>
          </div>
        </div>

        {/* Back Button */}
        {currentStep !== "countries" && (
          <div className="mb-6">
            <Button variant="outline" onClick={handleBack}>
              ← Back
            </Button>
          </div>
        )}

        {/* Content */}
        <div className="max-w-6xl mx-auto">
          {currentStep === "countries" && <CountrySelection onCountrySelect={handleCountrySelect} />}

          {currentStep === "reports" && (
            <ReportManagement country={selectedCountry} onReportSelect={handleReportSelect} />
          )}

          {currentStep === "fields" && <FieldConfiguration country={selectedCountry} reportId={selectedReport} />}
        </div>
      </div>
    </div>
  )
}
