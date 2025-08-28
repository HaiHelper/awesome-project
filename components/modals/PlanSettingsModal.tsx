"use client";

import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CalendarDays, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { toast } from 'sonner';

interface PlanSettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function PlanSettingsModal({ open, onOpenChange }: PlanSettingsModalProps) {
  // Mock current plan data
  const [planData, setPlanData] = React.useState({
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    totalFunding: 45000,
    currentQuarter: 1
  });

  // Calculate plan progress and quarter info
  const calculatePlanProgress = () => {
    const start = new Date(planData.startDate);
    const end = new Date(planData.endDate);
    const now = new Date();
    
    const totalDuration = end.getTime() - start.getTime();
    const elapsed = Math.max(0, now.getTime() - start.getTime());
    const progress = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
    
    return {
      progress: Math.round(progress),
      daysRemaining: Math.max(0, Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))),
      totalDays: Math.ceil(totalDuration / (1000 * 60 * 60 * 24))
    };
  };

  const getQuarterInfo = (quarter: number) => {
    const start = new Date(planData.startDate);
    const quarterStart = new Date(start);
    quarterStart.setMonth(quarterStart.getMonth() + (quarter - 1) * 3);
    
    const quarterEnd = new Date(quarterStart);
    quarterEnd.setMonth(quarterEnd.getMonth() + 3);
    quarterEnd.setDate(quarterEnd.getDate() - 1);
    
    return {
      start: quarterStart.toLocaleDateString('en-AU'),
      end: quarterEnd.toLocaleDateString('en-AU'),
      allocation: planData.totalFunding / 4
    };
  };

  const planProgress = calculatePlanProgress();
  const isValidPlan = new Date(planData.endDate) > new Date(planData.startDate);

  const handleSavePlan = async () => {
    if (!isValidPlan) {
      toast.error('Please ensure the end date is after the start date');
      return;
    }

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast.success('NDIS plan settings updated successfully');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5" />
            NDIS Plan Settings
          </DialogTitle>
          <DialogDescription>
            Manage your current NDIS plan dates and funding allocation
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Plan Dates */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Plan Period</CardTitle>
              <CardDescription>
                Set your current NDIS plan start and end dates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start-date">Plan Start Date</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={planData.startDate}
                    onChange={(e) => setPlanData(prev => ({ ...prev, startDate: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">Plan End Date</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={planData.endDate}
                    onChange={(e) => setPlanData(prev => ({ ...prev, endDate: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="total-funding">Total Plan Funding (AUD)</Label>
                <Input
                  id="total-funding"
                  type="number"
                  value={planData.totalFunding}
                  onChange={(e) => setPlanData(prev => ({ 
                    ...prev, 
                    totalFunding: parseInt(e.target.value) || 0 
                  }))}
                  placeholder="45000"
                />
              </div>

              {!isValidPlan && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Plan end date must be after the start date.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Plan Overview */}
          {isValidPlan && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Plan Overview</CardTitle>
                <CardDescription>
                  Current plan progress and quarterly breakdown
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-hai-purple">
                      ${planData.totalFunding.toLocaleString()}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Funding</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {planProgress.progress}%
                    </div>
                    <div className="text-sm text-muted-foreground">Plan Progress</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {planProgress.daysRemaining}
                    </div>
                    <div className="text-sm text-muted-foreground">Days Remaining</div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium mb-3">Quarterly Allocations</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[1, 2, 3, 4].map((quarter) => {
                      const quarterInfo = getQuarterInfo(quarter);
                      const isCurrentQuarter = quarter === planData.currentQuarter;
                      
                      return (
                        <div 
                          key={quarter}
                          className={`p-3 rounded-lg border ${
                            isCurrentQuarter ? 'border-hai-purple bg-hai-purple/5' : 'border-border'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">Q{quarter}</span>
                            {isCurrentQuarter && (
                              <Badge variant="default" className="bg-hai-purple">
                                Current
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {quarterInfo.start} - {quarterInfo.end}
                          </div>
                          <div className="text-sm font-medium mt-1">
                            ${quarterInfo.allocation.toLocaleString()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Information */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>Note:</strong> Changing plan dates will recalculate quarterly allocations and may affect your budget planning. Make sure your plan dates match your official NDIS documentation.
            </AlertDescription>
          </Alert>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSavePlan}
              disabled={!isValidPlan}
              className="bg-hai-purple hover:bg-hai-purple/90"
            >
              Save Plan Settings
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
