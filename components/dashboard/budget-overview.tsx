"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, TrendingUp, DollarSign, Calendar } from 'lucide-react';

interface BudgetOverviewProps {
  budget: {
    name: string;
    annualAllocation: number;
    quarterlyAllocations: number[];
    currentQuarter: number;
  };
  transactions: Array<{
    amount: number;
    quarter: number;
    type: string;
  }>;
}

export function BudgetOverview({ budget, transactions }: BudgetOverviewProps) {
  const currentQuarter = budget.currentQuarter;
  const currentQuarterAllocation = budget.quarterlyAllocations[currentQuarter - 1];
  
  // Calculate spent amounts by quarter
  const spentByQuarter = budget.quarterlyAllocations.map((_, index) => {
    const quarterTransactions = transactions.filter(
      t => t.quarter === index + 1 && t.type === 'expense'
    );
    return quarterTransactions.reduce((sum, t) => sum + t.amount, 0);
  });
  
  const currentQuarterSpent = spentByQuarter[currentQuarter - 1];
  const totalSpent = spentByQuarter.reduce((sum, spent) => sum + spent, 0);
  const totalAllocated = budget.quarterlyAllocations.reduce((sum, allocation) => sum + allocation, 0);
  const remaining = totalAllocated - totalSpent;
  
  // Calculate rollover from previous quarter
  const rolloverAmount = currentQuarter > 1 
    ? budget.quarterlyAllocations[currentQuarter - 2] - spentByQuarter[currentQuarter - 2]
    : 0;
  
  const currentQuarterAvailable = currentQuarterAllocation + Math.max(0, rolloverAmount);
  const currentQuarterProgress = (currentQuarterSpent / currentQuarterAvailable) * 100;
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Quarter Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-hai-purple">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Q{currentQuarter} Allocated
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(currentQuarterAllocation)}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-hai-purple" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-destructive">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Q{currentQuarter} Spent
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(currentQuarterSpent)}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-destructive" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Q{currentQuarter} Remaining
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(currentQuarterAvailable - currentQuarterSpent)}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        {rolloverAmount > 0 && (
          <Card className="border-l-4 border-l-hai-amber">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Rollover
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {formatCurrency(rolloverAmount)}
                  </p>
                  <Badge variant="secondary" className="mt-1 text-xs">
                    From Q{currentQuarter - 1}
                  </Badge>
                </div>
                <TrendingUp className="h-8 w-8 text-hai-amber" />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Current Quarter Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Quarter {currentQuarter} Progress</CardTitle>
          <CardDescription>
            Your spending progress for the current quarter
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span>Spent: {formatCurrency(currentQuarterSpent)}</span>
              <span>Available: {formatCurrency(currentQuarterAvailable)}</span>
            </div>
            <Progress 
              value={currentQuarterProgress} 
              className="h-2"
              aria-label={`Quarter ${currentQuarter} spending progress: ${currentQuarterProgress.toFixed(1)}%`}
            />
            <p className="text-xs text-muted-foreground">
              {currentQuarterProgress.toFixed(1)}% of quarter budget used
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Alerts */}
      <div className="space-y-4">
        {rolloverAmount > 0 && (
          <Alert className="border-hai-amber/50 bg-hai-amber/5">
            <AlertTriangle className="h-4 w-4 text-hai-amber" />
            <AlertDescription>
              <strong>Quarter rolled over:</strong> Unspent {formatCurrency(rolloverAmount)} from Q{currentQuarter - 1} has been added to your current quarter.
            </AlertDescription>
          </Alert>
        )}
        
        {currentQuarterProgress > 80 && (
          <Alert className="border-destructive/50 bg-destructive/5">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <AlertDescription>
              <strong>High spending alert:</strong> You've used {currentQuarterProgress.toFixed(1)}% of your Q{currentQuarter} budget. Consider reviewing your upcoming expenses.
            </AlertDescription>
          </Alert>
        )}

        {remaining < (totalAllocated * 0.1) && (
          <Alert className="border-destructive/50 bg-destructive/5">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <AlertDescription>
              <strong>Low funds warning:</strong> You have {formatCurrency(remaining)} remaining for the rest of the plan year.
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Annual Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Annual Summary</CardTitle>
          <CardDescription>
            Overview of your total NDIS plan allocation and usage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Allocated</p>
              <p className="text-xl font-bold">{formatCurrency(budget.annualAllocation)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Spent</p>
              <p className="text-xl font-bold">{formatCurrency(totalSpent)}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Remaining</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(remaining)}</p>
            </div>
          </div>
          <Progress 
            value={(totalSpent / budget.annualAllocation) * 100} 
            className="mt-4 h-2"
            aria-label={`Annual spending progress: ${((totalSpent / budget.annualAllocation) * 100).toFixed(1)}%`}
          />
        </CardContent>
      </Card>
    </div>
  );
}