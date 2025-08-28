"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  DollarSign,
  Calendar,
  Building,
  User,
  Zap,
  ArrowRight,
  Eye,
  Edit
} from 'lucide-react';

interface InvoiceProcessorDemoProps {
  onInvoiceProcessed?: (invoiceData: any, updatedBudgets: any) => void;
}

export function InvoiceProcessorDemo({ onInvoiceProcessed }: InvoiceProcessorDemoProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [invoiceData, setInvoiceData] = useState<any>(null);
  const [budgetUpdates, setBudgetUpdates] = useState<any>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
    }).format(amount);
  };

  const simulateInvoiceProcessing = async () => {
    setIsProcessing(true);
    setProcessingStep(0);

    // Step 1: File Upload & OCR
    setProcessingStep(1);
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Step 2: Data Extraction
    setProcessingStep(2);
    const mockInvoiceData = {
      fileName: "physiotherapy_invoice_march2024.pdf",
      provider: "Advanced Physiotherapy Clinic",
      abn: "51 123 456 789",
      invoiceNumber: "INV-2024-0847",
      invoiceDate: "2024-03-15",
      serviceDate: "2024-03-10",
      amount: 185.50,
      description: "Physiotherapy consultation and treatment",
      detectedCategory: "Improved Health and Wellbeing",
      detectedSubcategory: "improved-health-wellbeing",
      confidence: 95,
      lineItems: [
        { description: "Initial Physiotherapy Assessment", amount: 85.50, code: "08_028_0107_6_1" },
        { description: "Physiotherapy Treatment", amount: 100.00, code: "08_024_0107_6_1" }
      ]
    };
    setInvoiceData(mockInvoiceData);
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Step 3: Budget Impact Analysis
    setProcessingStep(3);
    const mockBudgetUpdates = {
      subcategory: {
        id: "improved-health-wellbeing",
        name: "Improved Health and Wellbeing",
        previousSpent: 1250.00,
        newSpent: 1435.50,
        totalAllocated: 3500.00,
        previousUtilization: 35.7,
        newUtilization: 41.0,
        remainingFunds: 2064.50,
        impactLevel: "minimal" // minimal, moderate, significant
      },
      quarter: {
        quarter: 1,
        previousSpent: 875.00,
        newSpent: 1060.50,
        quarterlyAllocation: 875.00,
        utilizationRate: 121.2,
        overageAmount: 185.50
      }
    };
    setBudgetUpdates(mockBudgetUpdates);
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Step 4: Complete
    setProcessingStep(4);
    setIsProcessing(false);

    if (onInvoiceProcessed) {
      onInvoiceProcessed(mockInvoiceData, mockBudgetUpdates);
    }
  };

  const getStepStatus = (step: number) => {
    if (processingStep > step) return 'complete';
    if (processingStep === step) return 'active';
    return 'pending';
  };

  const steps = [
    { name: 'Upload', description: 'File uploaded to secure storage' },
    { name: 'OCR Extract', description: 'Extracting text and data from document' },
    { name: 'Categorize', description: 'AI categorization and validation' },
    { name: 'Update Budget', description: 'Updating subcategory allocations' },
    { name: 'Complete', description: 'Invoice processed and budget updated' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-hai-purple" />
            Smart Invoice Processing Demo
          </CardTitle>
          <CardDescription>
            See how invoices automatically update your NDIS subcategory budgets
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Upload Area */}
            {!invoiceData && (
              <div className="border-2 border-dashed border-muted rounded-lg p-8 text-center">
                <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Upload NDIS Invoice</h3>
                <p className="text-muted-foreground mb-4">
                  Drop your invoice PDF here or click to browse
                </p>
                <Button 
                  onClick={simulateInvoiceProcessing}
                  disabled={isProcessing}
                  className="flex items-center gap-2"
                >
                  {isProcessing ? 'Processing...' : 'Try Demo Invoice'}
                  <FileText className="h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Processing Steps */}
            {isProcessing && (
              <div className="space-y-4">
                <h3 className="font-semibold">Processing Invoice...</h3>
                <div className="space-y-2">
                  {steps.map((step, index) => {
                    const status = getStepStatus(index);
                    return (
                      <div key={index} className="flex items-center gap-3">
                        <div className={`
                          w-6 h-6 rounded-full flex items-center justify-center text-xs
                          ${status === 'complete' ? 'bg-green-600 text-white' : 
                            status === 'active' ? 'bg-hai-purple text-white animate-pulse' : 
                            'bg-muted text-muted-foreground'}
                        `}>
                          {status === 'complete' ? <CheckCircle2 className="h-3 w-3" /> : index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{step.name}</p>
                          <p className="text-xs text-muted-foreground">{step.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Extracted Invoice Data */}
            {invoiceData && (
              <Card className="border-green-500/50 bg-green-500/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-700">
                    <CheckCircle2 className="h-5 w-5" />
                    Invoice Data Extracted
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Building className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{invoiceData.provider}</p>
                          <p className="text-sm text-muted-foreground">ABN: {invoiceData.abn}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">#{invoiceData.invoiceNumber}</p>
                          <p className="text-sm text-muted-foreground">{invoiceData.invoiceDate}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-bold text-lg">{formatCurrency(invoiceData.amount)}</p>
                          <p className="text-sm text-muted-foreground">Total Amount</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{invoiceData.detectedCategory}</p>
                          <div className="flex items-center gap-1">
                            <Badge variant="outline" className="text-xs bg-green-100 text-green-800">
                              {invoiceData.confidence}% confidence
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-2">Line Items:</h4>
                    <div className="space-y-2">
                      {invoiceData.lineItems.map((item: any, index: number) => (
                        <div key={index} className="flex justify-between items-center text-sm">
                          <span>{item.description}</span>
                          <span className="font-medium">{formatCurrency(item.amount)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Budget Impact */}
            {budgetUpdates && (
              <Card className="border-hai-purple/50 bg-hai-purple/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-hai-purple">
                    <Zap className="h-5 w-5" />
                    Budget Automatically Updated
                  </CardTitle>
                  <CardDescription>
                    Your subcategory budgets have been updated with this expense
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Subcategory Impact */}
                  <div className="space-y-4">
                    <h4 className="font-medium">Subcategory: {budgetUpdates.subcategory.name}</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-3 bg-muted/30 rounded-lg">
                        <p className="text-sm text-muted-foreground">Previous Spent</p>
                        <p className="font-bold">{formatCurrency(budgetUpdates.subcategory.previousSpent)}</p>
                      </div>
                      <div className="text-center p-3 bg-hai-purple/10 rounded-lg">
                        <p className="text-sm text-muted-foreground">New Spent</p>
                        <p className="font-bold">{formatCurrency(budgetUpdates.subcategory.newSpent)}</p>
                        <div className="flex items-center justify-center gap-1 mt-1">
                          <ArrowRight className="h-3 w-3 text-hai-purple" />
                          <span className="text-xs text-hai-purple">+{formatCurrency(invoiceData.amount)}</span>
                        </div>
                      </div>
                      <div className="text-center p-3 bg-green-100 rounded-lg">
                        <p className="text-sm text-muted-foreground">Remaining</p>
                        <p className="font-bold text-green-600">{formatCurrency(budgetUpdates.subcategory.remainingFunds)}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Utilization:</span>
                        <span className="font-medium">
                          {budgetUpdates.subcategory.previousUtilization.toFixed(1)}% → {budgetUpdates.subcategory.newUtilization.toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={budgetUpdates.subcategory.newUtilization} className="h-2" />
                    </div>
                  </div>

                  {/* Quarter Impact */}
                  {budgetUpdates.quarter.utilizationRate > 100 && (
                    <Alert className="border-amber-500/50 bg-amber-500/5">
                      <AlertTriangle className="h-4 w-4 text-amber-600" />
                      <AlertDescription>
                        <strong>Quarter Overage:</strong> This expense puts Quarter {budgetUpdates.quarter.quarter} at {budgetUpdates.quarter.utilizationRate.toFixed(1)}% utilization 
                        (over by {formatCurrency(budgetUpdates.quarter.overageAmount)}). Funds will be drawn from flexible categories or future quarters.
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-4">
                    <Button variant="outline" className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      View Updated Budget
                    </Button>
                    <Button variant="outline" className="flex items-center gap-2">
                      <Edit className="h-4 w-4" />
                      Edit Categorization
                    </Button>
                    <Button className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4" />
                      Confirm & Save
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Manual Override Option */}
            {invoiceData && (
              <Card className="border-blue-500/50">
                <CardHeader>
                  <CardTitle className="text-blue-700">Manual Review Option</CardTitle>
                  <CardDescription>
                    You can always review and adjust the automatic categorization
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Alert>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        If the AI categorization isn't correct, you can manually assign this expense to a different subcategory before finalizing the budget update.
                      </AlertDescription>
                    </Alert>
                    
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        Change Category
                      </Button>
                      <Button variant="outline" size="sm">
                        Split Line Items
                      </Button>
                      <Button variant="outline" size="sm">
                        Add Provider Tags
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
