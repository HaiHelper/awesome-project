"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  Settings, 
  AlertTriangle, 
  CheckCircle2, 
  Clock,
  Info
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { 
  validatePlanDateRange, 
  formatQuarterPeriod, 
  getCurrentQuarter,
  calculateNDISQuarters 
} from '@/lib/utils/ndis-plan-dates';
import { format } from 'date-fns';

interface PlanSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PlanSettingsModal({ isOpen, onClose }: PlanSettingsModalProps) {
  const { activeBudget, updatePlanDates } = useAppStore();
  
  const [startDate, setStartDate] = useState(() => 
    activeBudget?.planStartDate ? activeBudget.planStartDate.split('T')[0] : ''
  );
  const [endDate, setEndDate] = useState(() => 
    activeBudget?.planEndDate ? activeBudget.planEndDate.split('T')[0] : ''
  );
  
  const [validationError, setValidationError] = useState<string | null>(null);
  const [previewQuarters, setPreviewQuarters] = useState<any>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
    }).format(amount);
  };

  const handleDateChange = (field: 'start' | 'end', value: string) => {
    if (field === 'start') {
      setStartDate(value);
    } else {
      setEndDate(value);
    }

    // Clear previous validation error
    setValidationError(null);
    
    // If both dates are provided, validate and show preview
    if ((field === 'start' ? value : startDate) && (field === 'end' ? value : endDate)) {
      const start = field === 'start' ? value : startDate;
      const end = field === 'end' ? value : endDate;
      
      const validation = validatePlanDateRange(`${start}T00:00:00Z`, `${end}T23:59:59Z`);
      
      if (validation.isValid) {
        const quarters = calculateNDISQuarters(`${start}T00:00:00Z`, `${end}T23:59:59Z`);
        setPreviewQuarters(quarters);
      } else {
        setValidationError(validation.message || null);
        setPreviewQuarters(null);
      }
    } else {
      setPreviewQuarters(null);
    }
  };

  const handleSave = () => {
    if (!startDate || !endDate) {
      setValidationError('Both start and end dates are required');
      return;
    }

    const startISO = `${startDate}T00:00:00Z`;
    const endISO = `${endDate}T23:59:59Z`;
    
    const validation = validatePlanDateRange(startISO, endISO);
    
    if (!validation.isValid) {
      setValidationError(validation.message || 'Invalid date range');
      return;
    }

    updatePlanDates(startISO, endISO);
    onClose();
  };

  const currentQuarter = activeBudget && getCurrentQuarter(
    new Date().toISOString(),
    activeBudget.quarterlyPeriods
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            NDIS Plan Settings
          </DialogTitle>
          <DialogDescription>
            Configure your NDIS plan dates to automatically calculate quarterly periods and budget allocations
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Plan Overview */}
          {activeBudget && (
            <Card className="border-l-4 border-l-hai-purple">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Current Plan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Plan Period</p>
                    <p className="font-medium">
                      {format(new Date(activeBudget.planStartDate), 'dd MMM yyyy')} - {format(new Date(activeBudget.planEndDate), 'dd MMM yyyy')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Current Quarter</p>
                    <Badge variant="default">Quarter {currentQuarter}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Funding</p>
                    <p className="text-lg font-bold">{formatCurrency(activeBudget.annualAllocation)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Plan Year</p>
                    <p className="font-medium">{activeBudget.planYear}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium">Quarterly Periods:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    {Object.entries(activeBudget.quarterlyPeriods).map(([key, quarter]) => (
                      <div key={key} className={`p-2 rounded border ${currentQuarter === parseInt(key.slice(1)) ? 'bg-hai-purple/10 border-hai-purple' : 'bg-gray-50'}`}>
                        <span className="font-medium">{quarter.label}:</span> {formatQuarterPeriod(quarter)}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Plan Date Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Update Plan Dates
              </CardTitle>
              <CardDescription>
                Set your NDIS plan start and end dates. Quarters will be calculated automatically.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="planStartDate">Plan Start Date</Label>
                  <Input
                    id="planStartDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => handleDateChange('start', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="planEndDate">Plan End Date</Label>
                  <Input
                    id="planEndDate"
                    type="date"
                    value={endDate}
                    onChange={(e) => handleDateChange('end', e.target.value)}
                  />
                </div>
              </div>

              {validationError && (
                <Alert className="border-red-500/50 bg-red-500/5">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    {validationError}
                  </AlertDescription>
                </Alert>
              )}

              {previewQuarters && (
                <Alert className="border-blue-500/50 bg-blue-500/5">
                  <Info className="h-4 w-4 text-blue-600" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <p className="font-medium text-blue-800">Quarterly Periods Preview:</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-xs">
                        {Object.entries(previewQuarters).map(([key, quarter]: [string, any]) => (
                          <div key={key} className="text-blue-700">
                            <strong>{quarter.label}:</strong> {formatQuarterPeriod(quarter)} ({quarter.daysInPeriod} days)
                          </div>
                        ))}
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Help Information */}
          <Card className="bg-gray-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="h-4 w-4" />
                How Plan Quarters Work
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>• Your NDIS plan period is divided into 4 equal quarters by days</p>
              <p>• Each quarter may have slightly different lengths to account for the total plan duration</p>
              <p>• Budget allocations and spending tracking are organized by these custom quarters</p>
              <p>• The current quarter is determined by today's date within your plan period</p>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave}
              disabled={!startDate || !endDate || !!validationError}
              className="bg-hai-purple hover:bg-hai-purple/90"
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Save Plan Dates
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
