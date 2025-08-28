"use client";

import React, { useEffect } from 'react';
import { BudgetOverview } from '@/components/dashboard/budget-overview';
import { QuarterlyChart } from '@/components/dashboard/quarterly-chart';
import { CategoryBreakdown } from '@/components/dashboard/category-breakdown';
import { PlanUtilisationTracker } from '@/components/dashboard/plan-utilization-tracker';
import { BudgetBurnRatePredictor } from '@/components/dashboard/budget-burn-rate-predictor';
import { SubcategoryBudgetTracker } from '@/components/dashboard/subcategory-budget-tracker';
import { PlanPeriodProgress } from '@/components/dashboard/plan-period-progress';
import { useAppStore } from '@/lib/store';
import { seedDemoData } from '@/lib/seed-data';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Dashboard() {
  const { budgets, activeBudget, transactions, setBudgets, setActiveBudget, setTransactions } = useAppStore();

  useEffect(() => {
    // Load demo data if no budgets exist
    if (budgets.length === 0) {
      const demoData = seedDemoData();
      setBudgets(demoData.budgets);
      setActiveBudget(demoData.budgets[0]);
      setTransactions(demoData.transactions);
    } else if (!activeBudget && budgets.length > 0) {
      setActiveBudget(budgets[0]);
    }
  }, [budgets, activeBudget, setBudgets, setActiveBudget, setTransactions]);

  if (!activeBudget) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground">
            Loading Dashboard...
          </h1>
          <p className="text-muted-foreground mt-2">
            Setting up your NDIS budget overview
          </p>
        </div>
      </div>
    );
  }

  // Transform transactions to match expected interface
  const enhancedTransactions = transactions.map((t, index) => ({
    ...t,
    id: index.toString(),
    date: new Date().toISOString() // Mock date for demo
  }));

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">
          NDIS Budget Dashboard
        </h1>
        <p className="text-muted-foreground">
          Comprehensive overview of your NDIS plan utilization, spending patterns, and AI-powered insights
        </p>
      </div>

      <PlanPeriodProgress 
        startDate="2024-01-01" 
        endDate="2024-12-31"
      />

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid grid-cols-2 w-full max-w-md">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="budgets">Budget Breakdown</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8">
          <BudgetOverview budget={activeBudget} transactions={transactions} />
          <QuarterlyChart budget={activeBudget} transactions={transactions} />
        </TabsContent>

        <TabsContent value="budgets" className="space-y-8">
          <SubcategoryBudgetTracker 
            budget={{
              ...activeBudget,
              planYear: new Date().getFullYear()
            }} 
            transactions={enhancedTransactions} 
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}