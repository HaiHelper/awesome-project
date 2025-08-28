"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Calculator,
  Upload,
  FileText,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Info,
  AlertTriangle,
  Calendar,
  DollarSign,
  Target,
  Settings
} from 'lucide-react';
import { NDIS_CATEGORIES } from '@/lib/ndis-categories';

interface NDISBudgetWizardProps {
  isOnboarding?: boolean;
  existingBudget?: any;
  onComplete: (budgetData: any) => void;
  onSkip?: () => void;
}

interface SubcategoryAllocation {
  categoryId: string;
  subcategoryId: string;
  subcategoryName: string;
  annualAmount: number;
  quarterlyAmounts: number[];
  isFlexible: boolean;
}

export function NDISBudgetWizard({ 
  isOnboarding = false, 
  existingBudget = null, 
  onComplete, 
  onSkip 
}: NDISBudgetWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [setupMethod, setSetupMethod] = useState<'manual' | 'upload' | 'portal'>('manual');
  const [isLoading, setIsLoading] = useState(false);
  
  // Form state
  const [planDetails, setPlanDetails] = useState({
    planNumber: existingBudget?.name || '',
    planStartDate: existingBudget?.planStartDate || '',
    planEndDate: existingBudget?.planEndDate || '',
    totalFunding: existingBudget?.annualAllocation || 0,
    currentQuarter: existingBudget?.currentQuarter || 1,
  });
  
  const [subcategoryAllocations, setSubcategoryAllocations] = useState<SubcategoryAllocation[]>([]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
    }).format(amount);
  };

  const steps = [
    { title: 'Setup Method', description: 'Choose how to configure your NDIS budget' },
    { title: 'Plan Details', description: 'Enter your NDIS plan information' },
    { title: 'Budget Allocations', description: 'Configure subcategory funding amounts' },
    { title: 'Review & Complete', description: 'Review and finalize your budget setup' }
  ];

  // Generate default subcategory allocations based on typical NDIS patterns
  const generateDefaultAllocations = (totalFunding: number): SubcategoryAllocation[] => {
    const defaultPercentages: Record<string, number> = {
      'assistance-daily-life': 0.35,
      'transport': 0.12,
      'consumables': 0.08,
      'social-community-participation': 0.05,
      'support-coordination': 0.08,
      'improved-living-arrangements': 0.05,
      'increased-social-community': 0.04,
      'finding-keeping-job': 0.03,
      'improved-relationships': 0.03,
      'improved-health-wellbeing': 0.06,
      'improved-learning': 0.03,
      'improved-life-choices': 0.02,
      'improved-daily-living': 0.01,
      'assistive-technology': 0.03,
      'home-modifications': 0.02,
    };

    const allocations: SubcategoryAllocation[] = [];

    NDIS_CATEGORIES.forEach(category => {
      category.subcategories.forEach(subcategory => {
        const percentage = defaultPercentages[subcategory.id] || 0;
        const annualAmount = totalFunding * percentage;
        
        // Distribute evenly across quarters by default
        const quarterlyAmounts = [
          annualAmount * 0.25,
          annualAmount * 0.25,
          annualAmount * 0.25,
          annualAmount * 0.25
        ];

        if (annualAmount > 0) {
          allocations.push({
            categoryId: category.id,
            subcategoryId: subcategory.id,
            subcategoryName: subcategory.name,
            annualAmount,
            quarterlyAmounts,
            isFlexible: category.id === 'core-supports' || subcategory.id === 'support-coordination'
          });
        }
      });
    });

    return allocations;
  };

  const handleSetupMethodChange = (method: 'manual' | 'upload' | 'portal') => {
    setSetupMethod(method);
    if (method === 'manual' && planDetails.totalFunding > 0) {
      setSubcategoryAllocations(generateDefaultAllocations(planDetails.totalFunding));
    }
  };

  const handlePlanDetailsSubmit = () => {
    if (setupMethod === 'manual') {
      setSubcategoryAllocations(generateDefaultAllocations(planDetails.totalFunding));
    }
    setCurrentStep(currentStep + 1);
  };

  const handleSubcategoryAmountChange = (subcategoryId: string, amount: number) => {
    setSubcategoryAllocations(prev => 
      prev.map(allocation => 
        allocation.subcategoryId === subcategoryId 
          ? { 
              ...allocation, 
              annualAmount: amount,
              quarterlyAmounts: [amount * 0.25, amount * 0.25, amount * 0.25, amount * 0.25]
            }
          : allocation
      )
    );
  };

  const handleCompleteSetup = async () => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const budgetData = {
      ...planDetails,
      subcategoryAllocations,
      setupMethod,
      createdAt: new Date().toISOString()
    };
    
    onComplete(budgetData);
    setIsLoading(false);
  };

  const totalAllocated = subcategoryAllocations.reduce((sum, allocation) => sum + allocation.annualAmount, 0);
  const allocationDifference = planDetails.totalFunding - totalAllocated;

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Setup Method
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-xl font-semibold">How would you like to set up your NDIS budget?</h3>
              <p className="text-muted-foreground">Choose the method that works best for you</p>
            </div>
            
            <div className="grid gap-4">
              <Card 
                className={`cursor-pointer transition-colors ${setupMethod === 'portal' ? 'ring-2 ring-hai-purple bg-hai-purple/5' : ''}`}
                onClick={() => handleSetupMethodChange('portal')}
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <Settings className="h-6 w-6 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">Connect to MyGov (Coming Soon)</h4>
                      <p className="text-sm text-muted-foreground">
                        Automatically import your NDIS plan details from your participant portal
                      </p>
                      <Badge variant="outline" className="mt-2">Recommended</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className={`cursor-pointer transition-colors ${setupMethod === 'upload' ? 'ring-2 ring-hai-purple bg-hai-purple/5' : ''}`}
                onClick={() => handleSetupMethodChange('upload')}
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <Upload className="h-6 w-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">Upload Plan Document</h4>
                      <p className="text-sm text-muted-foreground">
                        Upload your NDIS plan PDF and we'll extract the budget information
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className={`cursor-pointer transition-colors ${setupMethod === 'manual' ? 'ring-2 ring-hai-purple bg-hai-purple/5' : ''}`}
                onClick={() => handleSetupMethodChange('manual')}
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                      <Calculator className="h-6 w-6 text-amber-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">Manual Entry</h4>
                      <p className="text-sm text-muted-foreground">
                        Manually enter your plan details and budget allocations
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {setupMethod === 'portal' && (
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  MyGov integration is coming soon! For now, please use manual entry or document upload.
                </AlertDescription>
              </Alert>
            )}
          </div>
        );

      case 1: // Plan Details
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-xl font-semibold">Enter Your NDIS Plan Details</h3>
              <p className="text-muted-foreground">This information can be found in your NDIS plan document</p>
            </div>

            <div className="grid gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="planNumber">Plan Number</Label>
                  <Input
                    id="planNumber"
                    placeholder="e.g., 43XXXXXXX"
                    value={planDetails.planNumber}
                    onChange={(e) => setPlanDetails(prev => ({ ...prev, planNumber: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="totalFunding">Total Annual Funding</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="totalFunding"
                      type="number"
                      placeholder="65000"
                      className="pl-10"
                      value={planDetails.totalFunding || ''}
                      onChange={(e) => setPlanDetails(prev => ({ ...prev, totalFunding: Number(e.target.value) }))}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="planStartDate">Plan Start Date</Label>
                  <Input
                    id="planStartDate"
                    type="date"
                    value={planDetails.planStartDate}
                    onChange={(e) => setPlanDetails(prev => ({ ...prev, planStartDate: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="planEndDate">Plan End Date</Label>
                  <Input
                    id="planEndDate"
                    type="date"
                    value={planDetails.planEndDate}
                    onChange={(e) => setPlanDetails(prev => ({ ...prev, planEndDate: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="currentQuarter">Current Quarter</Label>
                <Select 
                  value={planDetails.currentQuarter.toString()} 
                  onValueChange={(value) => setPlanDetails(prev => ({ ...prev, currentQuarter: Number(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Quarter 1</SelectItem>
                    <SelectItem value="2">Quarter 2</SelectItem>
                    <SelectItem value="3">Quarter 3</SelectItem>
                    <SelectItem value="4">Quarter 4</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 2: // Budget Allocations
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-xl font-semibold">Configure Budget Allocations</h3>
              <p className="text-muted-foreground">
                Adjust the funding amounts for each NDIS support category
              </p>
            </div>

            <div className="p-4 bg-muted/30 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total Plan Funding:</span>
                <span className="font-bold text-lg">{formatCurrency(planDetails.totalFunding)}</span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-muted-foreground">Currently Allocated:</span>
                <span className={`text-sm font-medium ${Math.abs(allocationDifference) < 100 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(totalAllocated)}
                </span>
              </div>
              {Math.abs(allocationDifference) >= 100 && (
                <div className="flex justify-between items-center mt-1">
                  <span className="text-sm text-muted-foreground">
                    {allocationDifference > 0 ? 'Remaining:' : 'Over-allocated:'}
                  </span>
                  <span className={`text-sm font-medium ${allocationDifference > 0 ? 'text-blue-600' : 'text-red-600'}`}>
                    {formatCurrency(Math.abs(allocationDifference))}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {NDIS_CATEGORIES.map(category => (
                <div key={category.id} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-4 h-4 rounded-full" 
                      style={{ backgroundColor: category.color }}
                    />
                    <h4 className="font-semibold">{category.name}</h4>
                  </div>
                  
                  <div className="pl-6 space-y-2">
                    {subcategoryAllocations
                      .filter(allocation => allocation.categoryId === category.id)
                      .map(allocation => (
                        <div key={allocation.subcategoryId} className="flex items-center justify-between">
                          <Label className="text-sm">{allocation.subcategoryName}</Label>
                          <div className="flex items-center gap-2">
                            <div className="relative w-32">
                              <DollarSign className="absolute left-2 top-2.5 h-3 w-3 text-muted-foreground" />
                              <Input
                                type="number"
                                className="pl-6 text-sm h-8"
                                value={allocation.annualAmount || ''}
                                onChange={(e) => handleSubcategoryAmountChange(
                                  allocation.subcategoryId, 
                                  Number(e.target.value)
                                )}
                              />
                            </div>
                            {allocation.isFlexible && (
                              <Badge variant="outline" className="text-xs">Flexible</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>

            {Math.abs(allocationDifference) >= 100 && (
              <Alert className={allocationDifference > 0 ? "border-blue-500/50 bg-blue-500/5" : "border-red-500/50 bg-red-500/5"}>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  {allocationDifference > 0 ? (
                    <>You have <strong>{formatCurrency(allocationDifference)}</strong> in unallocated funding. Consider distributing this across categories.</>
                  ) : (
                    <>You have over-allocated by <strong>{formatCurrency(Math.abs(allocationDifference))}</strong>. Please reduce some allocations.</>
                  )}
                </AlertDescription>
              </Alert>
            )}
          </div>
        );

      case 3: // Review & Complete
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-xl font-semibold">Review Your NDIS Budget Setup</h3>
              <p className="text-muted-foreground">
                Please review the details before completing the setup
              </p>
            </div>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Plan Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Plan Number:</span>
                      <p className="font-medium">{planDetails.planNumber}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Total Funding:</span>
                      <p className="font-medium">{formatCurrency(planDetails.totalFunding)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Plan Period:</span>
                      <p className="font-medium">
                        {new Date(planDetails.planStartDate).toLocaleDateString('en-AU')} - {' '}
                        {new Date(planDetails.planEndDate).toLocaleDateString('en-AU')}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Current Quarter:</span>
                      <p className="font-medium">Quarter {planDetails.currentQuarter}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Budget Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Total Categories Configured:</span>
                      <span className="font-medium">{subcategoryAllocations.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Allocated:</span>
                      <span className="font-medium">{formatCurrency(totalAllocated)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Allocation Accuracy:</span>
                      <span className={`font-medium ${Math.abs(allocationDifference) < 100 ? 'text-green-600' : 'text-amber-600'}`}>
                        {Math.abs(allocationDifference) < 100 ? '✓ Perfect' : `±${formatCurrency(Math.abs(allocationDifference))}`}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                Once you complete this setup, you'll be able to track spending, upload invoices, and get AI-powered budget insights. 
                You can always modify these allocations later in Settings.
              </AlertDescription>
            </Alert>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-6 w-6 text-hai-purple" />
            {isOnboarding ? 'NDIS Budget Setup' : 'Update Budget Configuration'}
          </CardTitle>
          <CardDescription>
            {isOnboarding 
              ? 'Let\'s set up your NDIS plan budget tracking to get started'
              : 'Update your NDIS plan details and budget allocations'
            }
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Progress Steps */}
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={index} className="flex items-center">
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                  ${index <= currentStep ? 'bg-hai-purple text-white' : 'bg-muted text-muted-foreground'}
                `}>
                  {index < currentStep ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                </div>
                <div className="ml-3 hidden md:block">
                  <p className="text-sm font-medium">{step.title}</p>
                  <p className="text-xs text-muted-foreground">{step.description}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-full h-0.5 mx-4 ${index < currentStep ? 'bg-hai-purple' : 'bg-muted'}`} />
                )}
              </div>
            ))}
          </div>

          <Separator />

          {/* Step Content */}
          {renderStepContent()}

          <Separator />

          {/* Navigation */}
          <div className="flex justify-between items-center">
            <div>
              {currentStep > 0 && (
                <Button 
                  variant="outline" 
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </Button>
              )}
            </div>

            <div className="flex gap-2">
              {isOnboarding && onSkip && (
                <Button variant="ghost" onClick={onSkip}>
                  Skip for now
                </Button>
              )}
              
              {currentStep < steps.length - 1 ? (
                <Button 
                  onClick={currentStep === 1 ? handlePlanDetailsSubmit : () => setCurrentStep(currentStep + 1)}
                  disabled={
                    (currentStep === 0 && !setupMethod) ||
                    (currentStep === 1 && (!planDetails.planNumber || !planDetails.totalFunding)) ||
                    (currentStep === 2 && Math.abs(allocationDifference) >= 100)
                  }
                  className="flex items-center gap-2"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button 
                  onClick={handleCompleteSetup}
                  disabled={isLoading || Math.abs(allocationDifference) >= 100}
                  className="flex items-center gap-2"
                >
                  {isLoading ? 'Setting up...' : 'Complete Setup'}
                  <CheckCircle2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
