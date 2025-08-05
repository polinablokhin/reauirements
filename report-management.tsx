"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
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
import { Plus, FileText, Edit, Trash2 } from "lucide-react"

interface ReportManagementProps {
  country: string
  onReportSelect: (reportId: string) => void
}

interface Report {
  id: string
  originalName: string
  englishName: string
  description: string
}

const defaultReports = [
  {
    id: "1",
    originalName: "Peļņas un zaudējumu aprēķins",
    englishName: "Profit and Loss Statement",
    description: "Monthly profit and loss reporting",
  },
  {
    id: "2",
    originalName: "PVN deklarācija",
    englishName: "VAT Declaration",
    description: "Quarterly VAT reporting",
  },
]

export function ReportManagement({ country, onReportSelect }: ReportManagementProps) {
  const [reports, setReports] = useState<Report[]>(defaultReports)
  const [newReport, setNewReport] = useState({
    originalName: "",
    englishName: "",
    description: "",
  })
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingReport, setEditingReport] = useState<Report | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  // Load reports from localStorage on component mount or country change
  useEffect(() => {
    const savedReports = localStorage.getItem(`accounting-reports-${country}`)
    if (savedReports) {
      try {
        const parsedReports = JSON.parse(savedReports)
        setReports(parsedReports)
      } catch (error) {
        console.error("Error loading reports from localStorage:", error)
        // If there's an error, keep the default reports
        setReports(defaultReports)
      }
    } else {
      // If no saved reports, start with default reports for new countries
      setReports(defaultReports)
    }
  }, [country])

  // Save reports to localStorage whenever reports change
  useEffect(() => {
    localStorage.setItem(`accounting-reports-${country}`, JSON.stringify(reports))
  }, [reports, country])

  const handleAddReport = () => {
    if (newReport.originalName && newReport.englishName) {
      const report: Report = {
        id: Date.now().toString(),
        ...newReport,
      }
      setReports([...reports, report])
      setNewReport({ originalName: "", englishName: "", description: "" })
      setIsDialogOpen(false)
    }
  }

  const handleDeleteReport = (id: string) => {
    const reportName = reports.find((r) => r.id === id)?.englishName
    if (confirm(`Are you sure you want to delete "${reportName}"? This will also delete all fields for this report.`)) {
      setReports(reports.filter((report) => report.id !== id))
      // Also clean up field data for this report
      localStorage.removeItem(`accounting-fields-${country}-${id}`)
    }
  }

  const handleEditReport = (report: Report) => {
    setEditingReport(report)
    setNewReport({
      originalName: report.originalName,
      englishName: report.englishName,
      description: report.description,
    })
    setIsEditDialogOpen(true)
  }

  const handleUpdateReport = () => {
    if (editingReport && newReport.originalName && newReport.englishName) {
      setReports(reports.map((report) => (report.id === editingReport.id ? { ...report, ...newReport } : report)))
      setNewReport({ originalName: "", englishName: "", description: "" })
      setEditingReport(null)
      setIsEditDialogOpen(false)
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            Reports for {country === "LV" ? "Latvia" : country === "PL" ? "Poland" : "Romania"}
          </h2>
          <p className="text-gray-600">Manage accounting reports and their field configurations</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Add New Report
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white">
            <DialogHeader>
              <DialogTitle>Add New Report</DialogTitle>
              <DialogDescription>
                Create a new accounting report for{" "}
                {country === "LV" ? "Latvia" : country === "PL" ? "Poland" : "Romania"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="originalName">Original Name (Local Language)</Label>
                <Input
                  id="originalName"
                  value={newReport.originalName}
                  onChange={(e) => setNewReport({ ...newReport, originalName: e.target.value })}
                  placeholder="Enter report name in local language"
                />
              </div>
              <div>
                <Label htmlFor="englishName">English Translation</Label>
                <Input
                  id="englishName"
                  value={newReport.englishName}
                  onChange={(e) => setNewReport({ ...newReport, englishName: e.target.value })}
                  placeholder="Enter English translation"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={newReport.description}
                  onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
                  placeholder="Brief description of the report"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddReport}>Add Report</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="bg-white">
            <DialogHeader>
              <DialogTitle>Edit Report</DialogTitle>
              <DialogDescription>
                Update the report details for {country === "LV" ? "Latvia" : country === "PL" ? "Poland" : "Romania"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="editOriginalName">Original Name (Local Language)</Label>
                <Input
                  id="editOriginalName"
                  value={newReport.originalName}
                  onChange={(e) => setNewReport({ ...newReport, originalName: e.target.value })}
                  placeholder="Enter report name in local language"
                />
              </div>
              <div>
                <Label htmlFor="editEnglishName">English Translation</Label>
                <Input
                  id="editEnglishName"
                  value={newReport.englishName}
                  onChange={(e) => setNewReport({ ...newReport, englishName: e.target.value })}
                  placeholder="Enter English translation"
                />
              </div>
              <div>
                <Label htmlFor="editDescription">Description</Label>
                <Input
                  id="editDescription"
                  value={newReport.description}
                  onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
                  placeholder="Brief description of the report"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditDialogOpen(false)
                    setEditingReport(null)
                    setNewReport({ originalName: "", englishName: "", description: "" })
                  }}
                >
                  Cancel
                </Button>
                <Button onClick={handleUpdateReport}>Update Report</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <Card key={report.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg mb-1">{report.englishName}</CardTitle>
                  <CardDescription className="text-sm text-gray-500 mb-2">{report.originalName}</CardDescription>
                  <p className="text-sm text-gray-600">{report.description}</p>
                </div>
                <div className="flex space-x-1">
                  <Button variant="ghost" size="sm" onClick={() => handleEditReport(report)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDeleteReport(report.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button className="w-full" onClick={() => onReportSelect(report.id)}>
                <FileText className="w-4 h-4 mr-2" />
                Configure Fields
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {reports.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">No reports configured yet.</p>
          <Button onClick={() => setIsDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Your First Report
          </Button>
        </div>
      )}
    </div>
  )
}
