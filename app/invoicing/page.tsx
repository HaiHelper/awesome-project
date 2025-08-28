"use client";

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  Upload, 
  FileText, 
  Camera, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Download,
  Eye,
  Trash2,
  File,
  Image,
  Send,
  Edit,
  AlertCircle,
  Zap,
  FileSpreadsheet,
  BarChart3,
  TrendingUp,
  PieChart
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { NDISClaimData, NDISClaimSubmission, NDIS_SUPPORT_CATEGORIES } from '@/lib/types/ndis-claims';
import { 
  simulateInvoiceExtraction, 
  validateNDISClaim, 
  generateNDISClaim,
  submitToNDISAPI,
  formatForNDISAPI
} from '@/lib/services/ndis-claims';
import {
  analyzeBudgetImpact,
  downloadComprehensiveExport,
  downloadCSV,
  generateAuditCSV,
  generateBudgetSummaryCSV,
  generateProviderSummaryCSV,
  BudgetImpactAnalysis
} from '@/lib/services/invoice-exports';

interface Invoice {
  id: string;
  fileName: string;
  fileUrl: string;
  uploadedAt: string;
  status: 'pending' | 'processed' | 'validated' | 'submitted' | 'exported' | 'error';
  extractedData?: NDISClaimData;
  fileType: 'pdf' | 'image';
  fileSize: number;
  claimSubmission?: NDISClaimSubmission;
  submissionReference?: string;
}


const MOCK_INVOICES: Invoice[] = [
  {
    id: '1',
    fileName: 'physiotherapy-jan-2024.pdf',
    fileUrl: '#',
    uploadedAt: '2024-01-15T10:30:00Z',
    status: 'processed',
    fileType: 'pdf',
    fileSize: 245760,
    extractedData: {
      providerName: 'Melbourne Physiotherapy Clinic',
      providerABN: '12 345 678 901',
      supportStartDate: '2024-01-08',
      supportEndDate: '2024-01-08',
      supportCategory: 'Improved Health and Wellbeing',
      supportDescription: 'Physiotherapy session - mobility assessment and treatment',
      supportAmount: 2,
      supportUnit: 'hours',
      supportPricePerUnit: 75.00,
      totalAmountPaid: 150.00,
      participantName: 'Sarah Johnson',
      invoiceDate: '2024-01-10',
      invoiceNumber: 'INV-2024-001',
      isGSTRegistered: true,
      gstAmount: 15.00,
      gstIncluded: true,
      extractionConfidence: 95,
      requiresManualReview: false
    }
  },
  {
    id: '2',
    fileName: 'support-coordination-dec.jpg',
    fileUrl: '#',
    uploadedAt: '2024-01-10T14:20:00Z',
    status: 'processed',
    fileType: 'image',
    fileSize: 187392,
    extractedData: {
      providerName: 'Inclusive Support Services',
      providerABN: '23 456 789 012',
      supportStartDate: '2023-12-27',
      supportEndDate: '2023-12-27',
      supportCategory: 'Support Coordination',
      supportDescription: 'Support coordination consultation',
      supportAmount: 1.5,
      supportUnit: 'hours',
      supportPricePerUnit: 59.67,
      totalAmountPaid: 89.50,
      participantName: 'Sarah Johnson',
      invoiceDate: '2023-12-28',
      invoiceNumber: 'INV-2023-456',
      isGSTRegistered: true,
      gstAmount: 8.95,
      gstIncluded: true,
      extractionConfidence: 88,
      requiresManualReview: false
    }
  },
  {
    id: '3',
    fileName: 'transport-receipt.jpg',
    fileUrl: '#',
    uploadedAt: '2024-01-05T09:15:00Z',
    status: 'pending',
    fileType: 'image',
    fileSize: 98304,
  }
];

export default function Invoicing() {
  const [invoices, setInvoices] = useState<Invoice[]>(MOCK_INVOICES);
  const [selectedTab, setSelectedTab] = useState('upload');
  const [dragActive, setDragActive] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [budgetAnalysis, setBudgetAnalysis] = useState<BudgetImpactAnalysis | null>(null);
  const [showBudgetAnalysis, setShowBudgetAnalysis] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
    }).format(amount);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  }, []);

  const handleFiles = (files: FileList) => {
    Array.from(files).forEach(file => {
      if (file.type.includes('image') || file.type === 'application/pdf') {
        processFile(file);
      }
    });
  };

  const processFile = async (file: File) => {
    // Create new invoice entry
    const newInvoice: Invoice = {
      id: Date.now().toString(),
      fileName: file.name,
      fileUrl: URL.createObjectURL(file),
      uploadedAt: new Date().toISOString(),
      status: 'pending',
      fileType: file.type === 'application/pdf' ? 'pdf' : 'image',
      fileSize: file.size,
    };

    setInvoices(prev => [newInvoice, ...prev]);

    try {
      // Use enhanced NDIS extraction
      const extractedData = await simulateInvoiceExtraction(
        file.name, 
        file.type === 'application/pdf' ? 'pdf' : 'image'
      );

      // Validate the extracted data
      const validation = validateNDISClaim(extractedData);
      
      setInvoices(prev => prev.map(inv =>
        inv.id === newInvoice.id
          ? { 
              ...inv, 
              status: validation.isValid ? 'processed' : 'processed',
              extractedData: {
                ...extractedData as NDISClaimData,
                validationErrors: validation.errors
              }
            }
          : inv
      ));
    } catch (error) {
      console.error('Error processing file:', error);
      setInvoices(prev => prev.map(inv =>
        inv.id === newInvoice.id
          ? { ...inv, status: 'error' }
          : inv
      ));
    }
  };

  const exportInvoices = () => {
    const processedInvoices = invoices.filter(inv => inv.status === 'processed');
    const exportData = {
      exportDate: new Date().toISOString(),
      participant: 'Sarah Johnson',
      totalAmount: processedInvoices.reduce((sum, inv) => sum + (inv.extractedData?.totalAmountPaid || 0), 0),
      claims: processedInvoices.map(inv => {
        if (inv.extractedData) {
          return formatForNDISAPI(generateNDISClaim(inv.extractedData));
        }
        return null;
      }).filter(Boolean)
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ndis-claims-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    // Mark as exported
    setInvoices(prev => prev.map(inv =>
      inv.status === 'processed' ? { ...inv, status: 'exported' } : inv
    ));
  };

  const validateAndSubmitClaim = async (invoice: Invoice) => {
    if (!invoice.extractedData) return;
    
    try {
      const claimSubmission = generateNDISClaim(invoice.extractedData);
      
      // Update invoice with validation status
      setInvoices(prev => prev.map(inv =>
        inv.id === invoice.id
          ? { ...inv, status: 'validated', claimSubmission }
          : inv
      ));

      // Simulate NDIS API submission
      const submissionResult = await submitToNDISAPI(claimSubmission);
      
      setInvoices(prev => prev.map(inv =>
        inv.id === invoice.id
          ? { 
              ...inv, 
              status: submissionResult.success ? 'submitted' : 'error',
              submissionReference: submissionResult.reference
            }
          : inv
      ));

    } catch (error) {
      console.error('Error submitting claim:', error);
      setInvoices(prev => prev.map(inv =>
        inv.id === invoice.id
          ? { ...inv, status: 'error' }
          : inv
      ));
    }
  };

  const deleteInvoice = (id: string) => {
    setInvoices(prev => prev.filter(inv => inv.id !== id));
    setSelectedInvoice(null);
  };

  const processedInvoices = invoices.filter(inv => 
    inv.status === 'processed' || inv.status === 'validated' || inv.status === 'submitted'
  );
  const pendingInvoices = invoices.filter(inv => inv.status === 'pending');
  const validatedInvoices = invoices.filter(inv => inv.status === 'validated');
  const submittedInvoices = invoices.filter(inv => inv.status === 'submitted');
  const totalValue = processedInvoices.reduce((sum, inv) => sum + (inv.extractedData?.totalAmountPaid || 0), 0);
  
  // Calculate budget analysis when invoices change
  React.useEffect(() => {
    if (processedInvoices.length > 0) {
      const analysis = analyzeBudgetImpact(invoices);
      setBudgetAnalysis(analysis);
    }
  }, [invoices, processedInvoices.length]);
  
  // Export functions
  const handleExportAudit = () => {
    if (!budgetAnalysis) return;
    const timestamp = new Date().toISOString().split('T')[0];
    const csvContent = generateAuditCSV(invoices, budgetAnalysis);
    downloadCSV(csvContent, `ndis-audit-report-${timestamp}.csv`);
  };
  
  const handleExportBudgetSummary = () => {
    if (!budgetAnalysis) return;
    const timestamp = new Date().toISOString().split('T')[0];
    const csvContent = generateBudgetSummaryCSV(budgetAnalysis);
    downloadCSV(csvContent, `budget-summary-${timestamp}.csv`);
  };
  
  const handleExportProviders = () => {
    if (!budgetAnalysis) return;
    const timestamp = new Date().toISOString().split('T')[0];
    const csvContent = generateProviderSummaryCSV(budgetAnalysis);
    downloadCSV(csvContent, `provider-summary-${timestamp}.csv`);
  };
  
  const handleExportComprehensive = () => {
    if (!budgetAnalysis) return;
    downloadComprehensiveExport(invoices, budgetAnalysis);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">Invoice Management</h1>
          <p className="text-muted-foreground">
            Upload, process, and manage your NDIS invoices and receipts with integrated budget tracking
          </p>
        </div>
        <div className="flex gap-2">
          {budgetAnalysis && (
            <Button
              variant="outline"
              onClick={() => setShowBudgetAnalysis(!showBudgetAnalysis)}
              className="flex items-center gap-2"
            >
              <BarChart3 className="h-4 w-4" />
              {showBudgetAnalysis ? 'Hide' : 'Show'} Budget Analysis
            </Button>
          )}
        </div>
      </div>

      {/* Budget Analysis */}
      {showBudgetAnalysis && budgetAnalysis && (
        <div className="space-y-6 p-6 bg-muted/20 rounded-lg border">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-hai-purple" />
            <h2 className="text-xl font-semibold">Budget Impact Analysis</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Total Budget</p>
                  <p className="text-2xl font-bold text-foreground">
                    {formatCurrency(budgetAnalysis.totalUtilization.totalBudget)}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Total Spent</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(budgetAnalysis.totalUtilization.totalSpent)}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Budget Utilization</p>
                  <p className="text-2xl font-bold text-hai-purple">
                    {budgetAnalysis.totalUtilization.utilizationRate}%
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-4 w-4" />
                  Category Spending
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(budgetAnalysis.categorySpending)
                    .filter(([_, data]) => data.totalSpent > 0)
                    .map(([category, data]) => (
                    <div key={category} className="flex justify-between items-center">
                      <div className="flex-1">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium">{category.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                          <span className="text-muted-foreground">{data.utilizationRate}%</span>
                        </div>
                        <Progress value={data.utilizationRate} className="h-2 mt-1" />
                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                          <span>{formatCurrency(data.totalSpent)} spent</span>
                          <span>{formatCurrency(data.remaining)} remaining</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* Top Providers */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Top Providers
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(budgetAnalysis.providerSummary)
                    .sort(([,a], [,b]) => b.totalPaid - a.totalPaid)
                    .slice(0, 5)
                    .map(([provider, data]) => (
                    <div key={provider} className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-sm">{provider}</p>
                        <p className="text-xs text-muted-foreground">{data.invoiceCount} invoices</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(data.totalPaid)}</p>
                        <p className="text-xs text-muted-foreground">{formatCurrency(data.avgAmount)} avg</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Export Options */}
          <div className="flex gap-2 pt-4 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportAudit}
              className="flex items-center gap-2"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Export Audit Report
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportBudgetSummary}
              className="flex items-center gap-2"
            >
              <BarChart3 className="h-4 w-4" />
              Export Budget Summary
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportProviders}
              className="flex items-center gap-2"
            >
              <PieChart className="h-4 w-4" />
              Export Provider Summary
            </Button>
            <Button
              onClick={handleExportComprehensive}
              size="sm"
              className="bg-hai-purple hover:bg-hai-purple/90 flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Complete Export
            </Button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-hai-purple">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Invoices</p>
                <p className="text-2xl font-bold text-foreground">{invoices.length}</p>
              </div>
              <FileText className="h-8 w-8 text-hai-purple" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Processed</p>
                <p className="text-2xl font-bold text-foreground">{processedInvoices.length}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-hai-amber">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-foreground">{pendingInvoices.length}</p>
              </div>
              <Clock className="h-8 w-8 text-hai-amber" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Value</p>
                <p className="text-2xl font-bold text-foreground">{formatCurrency(totalValue)}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
                $
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <div className="flex justify-between items-center">
          <TabsList className="grid grid-cols-3 w-full max-w-md">
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="process">Process ({pendingInvoices.length})</TabsTrigger>
            <TabsTrigger value="export">Export ({processedInvoices.length})</TabsTrigger>
          </TabsList>

          <div className="flex gap-2">
            {processedInvoices.length > 0 && (
              <>
                <Button
                  variant="outline"
                  onClick={handleExportComprehensive}
                  className="flex items-center gap-2"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  Export Audit
                </Button>
                <Button
                  onClick={exportInvoices}
                  className="bg-hai-purple hover:bg-hai-purple/90 flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Export Claims
                </Button>
              </>
            )}
          </div>
        </div>

        <TabsContent value="upload" className="space-y-6">
          {/* Upload Area */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Invoices
              </CardTitle>
              <CardDescription>
                Upload invoices and receipts in PDF or image format (JPG, PNG)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className={cn(
                  "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                  dragActive 
                    ? "border-hai-purple bg-hai-purple/5" 
                    : "border-border hover:border-hai-purple/50"
                )}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium mb-2">
                  Drop files here or click to upload
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  Supports PDF, JPG, and PNG files up to 10MB
                </p>
                <div className="flex gap-3 justify-center">
                  <Label htmlFor="file-upload">
                    <Button variant="outline" className="cursor-pointer">
                      <FileText className="h-4 w-4 mr-2" />
                      Choose Files
                    </Button>
                  </Label>
                  <Button variant="outline">
                    <Camera className="h-4 w-4 mr-2" />
                    Take Photo
                  </Button>
                </div>
                <Input
                  id="file-upload"
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => e.target.files && handleFiles(e.target.files)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Recent Uploads */}
          {invoices.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recent Uploads</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {invoices.slice(0, 5).map((invoice) => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        {invoice.fileType === 'pdf' ? (
                          <FileText className="h-5 w-5 text-red-500" />
                        ) : (
                          <Image className="h-5 w-5 text-blue-500" />
                        )}
                        <div>
                          <p className="font-medium text-sm">{invoice.fileName}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatFileSize(invoice.fileSize)} • {new Date(invoice.uploadedAt).toLocaleDateString('en-AU')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            invoice.status === 'processed' ? 'default' :
                            invoice.status === 'pending' ? 'secondary' :
                            invoice.status === 'exported' ? 'outline' : 'destructive'
                          }
                          className={cn(
                            invoice.status === 'processed' && 'bg-green-600',
                            invoice.status === 'pending' && 'bg-hai-amber text-black',
                          )}
                        >
                          {invoice.status}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedInvoice(invoice)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="process" className="space-y-6">
          {pendingInvoices.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No invoices pending processing</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Invoices Awaiting Processing</CardTitle>
                <CardDescription>
                  These invoices are being processed by our AI extraction system
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingInvoices.map((invoice) => (
                    <div
                      key={invoice.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        {invoice.fileType === 'pdf' ? (
                          <FileText className="h-6 w-6 text-red-500" />
                        ) : (
                          <Image className="h-6 w-6 text-blue-500" />
                        )}
                        <div>
                          <p className="font-medium">{invoice.fileName}</p>
                          <p className="text-sm text-muted-foreground">
                            Processing invoice data...
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-hai-purple rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-hai-purple rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                          <div className="w-2 h-2 bg-hai-purple rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteInvoice(invoice.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="export" className="space-y-6">
          {processedInvoices.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No processed invoices ready for export</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Processed Invoices</CardTitle>
                <CardDescription>
                  Review and export your processed invoices for NDIS claims
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>File</TableHead>
                      <TableHead>Provider</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {processedInvoices.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {invoice.fileType === 'pdf' ? (
                              <FileText className="h-4 w-4 text-red-500" />
                            ) : (
                              <Image className="h-4 w-4 text-blue-500" />
                            )}
                            <span className="font-medium text-sm">
                              {invoice.fileName}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">
                          {invoice.extractedData?.providerName}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {invoice.extractedData?.supportCategory}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(invoice.extractedData?.totalAmountPaid || 0)}
                        </TableCell>
                        <TableCell className="text-sm">
                          {invoice.extractedData?.supportStartDate && 
                            new Date(invoice.extractedData.supportStartDate).toLocaleDateString('en-AU')}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={invoice.status === 'exported' ? 'outline' : 'default'}
                            className={cn(
                              invoice.status === 'processed' && 'bg-green-600'
                            )}
                          >
                            {invoice.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedInvoice(invoice)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {invoice.status === 'processed' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => validateAndSubmitClaim(invoice)}
                                className="text-hai-purple hover:text-hai-purple/80"
                              >
                                <Send className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteInvoice(invoice.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Invoice Detail Dialog */}
      {selectedInvoice && (
        <Dialog open={!!selectedInvoice} onOpenChange={() => setSelectedInvoice(null)}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {selectedInvoice.fileName}
              </DialogTitle>
              <DialogDescription>
                Invoice details and extracted information
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              {selectedInvoice.extractedData ? (
                <>
                  {/* NDIS Claim Validation */}
                  {(() => {
                    const validation = validateNDISClaim(selectedInvoice.extractedData!);
                    return (
                      <Card>
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg flex items-center gap-2">
                              <Zap className="h-5 w-5 text-hai-purple" />
                              NDIS Claim Validation
                            </CardTitle>
                            <Badge 
                              variant={validation.isValid ? 'default' : 'destructive'}
                              className={validation.isValid ? 'bg-green-600' : ''}
                            >
                              {validation.confidenceScore}% Complete
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <Progress value={validation.confidenceScore} className="mb-4" />
                          {validation.errors.length > 0 && (
                            <Alert className="mb-4">
                              <AlertTriangle className="h-4 w-4" />
                              <AlertDescription>
                                <strong>Validation Issues:</strong>
                                <ul className="list-disc list-inside mt-2">
                                  {validation.errors.map((error, idx) => (
                                    <li key={idx} className="text-sm">{error}</li>
                                  ))}
                                </ul>
                              </AlertDescription>
                            </Alert>
                          )}
                          {validation.warnings.length > 0 && (
                            <Alert>
                              <AlertCircle className="h-4 w-4" />
                              <AlertDescription>
                                <strong>Warnings:</strong>
                                <ul className="list-disc list-inside mt-2">
                                  {validation.warnings.map((warning, idx) => (
                                    <li key={idx} className="text-sm">{warning}</li>
                                  ))}
                                </ul>
                              </AlertDescription>
                            </Alert>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })()}

                  {/* Provider Information */}
                  <div>
                    <h4 className="font-semibold text-base mb-3 flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Provider Information
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground">Provider Name</Label>
                        <p className="font-medium">{selectedInvoice.extractedData.providerName}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">ABN</Label>
                        <p className="font-medium">{selectedInvoice.extractedData.providerABN || 'Not provided'}</p>
                        {selectedInvoice.extractedData.isABNExempt && (
                          <Badge variant="outline" className="mt-1">ABN Exempt</Badge>
                        )}
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">GST Registered</Label>
                        <p className="font-medium">
                          {selectedInvoice.extractedData.isGSTRegistered ? 'Yes' : 'No'}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Invoice Number</Label>
                        <p className="font-medium">{selectedInvoice.extractedData.invoiceNumber || 'Not specified'}</p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Support Details */}
                  <div>
                    <h4 className="font-semibold text-base mb-3 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      Support Details
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground">Support Category</Label>
                        <Badge className="mt-1">{selectedInvoice.extractedData.supportCategory}</Badge>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Support Dates</Label>
                        <p className="font-medium">
                          {new Date(selectedInvoice.extractedData.supportStartDate).toLocaleDateString('en-AU')}
                          {selectedInvoice.extractedData.supportStartDate !== selectedInvoice.extractedData.supportEndDate && (
                            <> - {new Date(selectedInvoice.extractedData.supportEndDate).toLocaleDateString('en-AU')}</>
                          )}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Support Amount</Label>
                        <p className="font-medium">
                          {selectedInvoice.extractedData.supportAmount} {selectedInvoice.extractedData.supportUnit}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Price per Unit</Label>
                        <p className="font-medium">
                          {formatCurrency(selectedInvoice.extractedData.supportPricePerUnit)}
                        </p>
                      </div>
                      <div className="md:col-span-2">
                        <Label className="text-sm text-muted-foreground">Description</Label>
                        <p className="font-medium">{selectedInvoice.extractedData.supportDescription}</p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Financial Information */}
                  <div>
                    <h4 className="font-semibold text-base mb-3 flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">$</div>
                      Financial Information
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground">Total Amount Paid</Label>
                        <p className="font-medium text-lg text-green-600">
                          {formatCurrency(selectedInvoice.extractedData.totalAmountPaid)}
                        </p>
                      </div>
                      {selectedInvoice.extractedData.gstAmount && (
                        <div>
                          <Label className="text-sm text-muted-foreground">GST Amount</Label>
                          <p className="font-medium">{formatCurrency(selectedInvoice.extractedData.gstAmount)}</p>
                        </div>
                      )}
                      <div>
                        <Label className="text-sm text-muted-foreground">Invoice Date</Label>
                        <p className="font-medium">
                          {new Date(selectedInvoice.extractedData.invoiceDate).toLocaleDateString('en-AU')}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Participant Information */}
                  <div>
                    <h4 className="font-semibold text-base mb-3">Participant Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground">Participant Name</Label>
                        <p className="font-medium">{selectedInvoice.extractedData.participantName}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">NDIS Number</Label>
                        <p className="font-medium">{selectedInvoice.extractedData.participantNDISNumber || 'Not specified'}</p>
                      </div>
                    </div>
                  </div>

                  {/* AI Confidence */}
                  <div>
                    <h4 className="font-semibold text-base mb-3">Extraction Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground">Extraction Confidence</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={selectedInvoice.extractedData.extractionConfidence || 0} className="flex-1" />
                          <span className="text-sm font-medium">
                            {selectedInvoice.extractedData.extractionConfidence || 0}%
                          </span>
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">Manual Review Required</Label>
                        <p className="font-medium">
                          {selectedInvoice.extractedData.requiresManualReview ? 'Yes' : 'No'}
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    This invoice is still being processed. Please check back in a few moments.
                  </AlertDescription>
                </Alert>
              )}

              <div className="pt-4 border-t">
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    Uploaded: {new Date(selectedInvoice.uploadedAt).toLocaleString('en-AU')}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    File size: {formatFileSize(selectedInvoice.fileSize)}
                  </div>
                </div>
              </div>
            </div>
            
            {selectedInvoice.extractedData && (
              <DialogFooter className="flex-col sm:flex-row gap-2">
                {selectedInvoice.submissionReference && (
                  <div className="flex-1 text-sm text-muted-foreground">
                    Submission Reference: <strong>{selectedInvoice.submissionReference}</strong>
                  </div>
                )}
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setSelectedInvoice(null)}>
                    Close
                  </Button>
                  {selectedInvoice.status === 'processed' && (
                    <Button 
                      onClick={() => {
                        validateAndSubmitClaim(selectedInvoice);
                        setSelectedInvoice(null);
                      }}
                      className="bg-hai-purple hover:bg-hai-purple/90"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Submit to NDIS
                    </Button>
                  )}
                  {selectedInvoice.status === 'validated' && (
                    <Badge variant="outline" className="px-3 py-1">
                      <CheckCircle2 className="h-4 w-4 mr-1" />
                      Validated
                    </Badge>
                  )}
                  {selectedInvoice.status === 'submitted' && (
                    <Badge className="bg-green-600 px-3 py-1">
                      <CheckCircle2 className="h-4 w-4 mr-1" />
                      Submitted
                    </Badge>
                  )}
                </div>
              </DialogFooter>
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}