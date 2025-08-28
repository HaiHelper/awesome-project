"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  AlertTriangle, 
  CheckCircle2,
  Clock,
  DollarSign,
  BarChart3,
  Calendar,
  Zap
} from 'lucide-react';
import { NDIS_CATEGORIES } from '@/lib/ndis-categories';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

interface PlanUtilisationTrackerProps {
  budget: {
    name: string;
    annualAllocation: number;
    quarterlyAllocations: number[];
    currentQuarter: number;
    planYear: number;
  };
  transactions: Array<{
    id: string;
    amount: number;
    category: string;
    quarter: number;
    type: string;
    date: string;
    description: string;
  }>;
}

interface CategoryUtilisation {
  categoryName: string;
  categoryId: string;
  color: string;
  allocated: number;
  spent: number;
  remaining: number;
  utilisationRate: number;
  trend: 'up' | 'down' | 'stable';
  status: 'on-track' | 'under-utilised' | 'over-utilised' | 'critical';
  projectedYearEnd: number;
  daysUntilQuarterEnd: number;
  averageWeeklySpend: number;
}

export function PlanUtilisationTracker({ budget, transactions }: PlanUtilisationTrackerProps) {
  const [selectedView, setSelectedView] = useState<'summary' | 'categories' | 'trends'>('summary');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Calculate utilisation data for each NDIS category
  const calculateCategoryUtilisation = (): CategoryUtilisation[] => {
    return NDIS_CATEGORIES.map(category => {
      // Get transactions for this category (simplified mapping)
      const categoryTransactions = transactions.filter(t => {
        const categoryMappings: Record<string, string> = {
          'Improved Health and Wellbeing': 'capacity-building',
          'Improved Daily Living': 'capacity-building', 
          'Improved Life Choices': 'capacity-building',
          'Social and Community Participation': 'core-supports',
          'Assistance with Daily Life': 'core-supports',
          'Transport': 'core-supports',
          'Consumables': 'core-supports',
          'Assistive Technology': 'capital-supports',
          'Home Modifications': 'capital-supports',
        };
        
        return categoryMappings[t.category] === category.id;
      });

      const spent = categoryTransactions.reduce((sum, t) => sum + t.amount, 0);
      
      // Estimate allocation (in real app, this would come from NDIS plan data)
      const totalAllocated = budget.annualAllocation;
      const categoryAllocationPercentage = category.id === 'core-supports' ? 0.6 : 
                                         category.id === 'capacity-building' ? 0.35 : 0.05;
      const allocated = totalAllocated * categoryAllocationPercentage;
      
      const remaining = allocated - spent;
      const utilisationRate = (spent / allocated) * 100;
      
      // Calculate trend (simplified)
      const recentTransactions = categoryTransactions
        .filter(t => t.quarter === budget.currentQuarter)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5);
        
      const trend = recentTransactions.length > 2 ? 'up' : 'stable';
      
      // Determine status
      let status: CategoryUtilisation['status'] = 'on-track';
      if (utilisationRate < 30) status = 'under-utilised';
      if (utilisationRate > 85) status = 'over-utilised';
      if (utilisationRate > 95) status = 'critical';
      
      // Calculate projections
      const daysIntoQuarter = 45; // Mock data
      const daysUntilQuarterEnd = 90 - daysIntoQuarter;
      const averageWeeklySpend = spent / (daysIntoQuarter / 7);
      const projectedYearEnd = spent + (averageWeeklySpend * 52);

      return {
        categoryName: category.name,
        categoryId: category.id,
        color: category.color,
        allocated,
        spent,
        remaining,
        utilisationRate,
        trend,
        status,
        projectedYearEnd,
        daysUntilQuarterEnd,
        averageWeeklySpend
      };
    });
  };

  const categoryUtilisation = calculateCategoryUtilisation();
  const totalSpent = categoryUtilisation.reduce((sum, cat) => sum + cat.spent, 0);
  const totalAllocated = categoryUtilisation.reduce((sum, cat) => sum + cat.allocated, 0);
  const overallUtilisation = (totalSpent / totalAllocated) * 100;

  // Prepare data for charts
  const pieChartData = categoryUtilisation.map(cat => ({
    name: cat.categoryName,
    value: cat.spent,
    color: cat.color
  }));

  const barChartData = categoryUtilisation.map(cat => ({
    name: cat.categoryName.replace(' Supports', '').replace(' Support', ''),
    allocated: cat.allocated,
    spent: cat.spent,
    remaining: cat.remaining,
    color: cat.color
  }));

  const getStatusIcon = (status: CategoryUtilisation['status']) => {
    switch (status) {
      case 'on-track': return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'under-utilised': return <Clock className="h-4 w-4 text-blue-600" />;
      case 'over-utilised': return <AlertTriangle className="h-4 w-4 text-amber-600" />;
      case 'critical': return <AlertTriangle className="h-4 w-4 text-red-600" />;
    }
  };

  const getStatusColor = (status: CategoryUtilisation['status']) => {
    switch (status) {
      case 'on-track': return 'bg-green-100 text-green-800 border-green-300';
      case 'under-utilised': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'over-utilised': return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'critical': return 'bg-red-100 text-red-800 border-red-300';
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg shadow-lg p-3">
          <p className="font-medium mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex justify-between gap-4 text-sm">
              <span style={{ color: entry.color }}>{entry.name}:</span>
              <span className="font-medium">{formatCurrency(entry.value)}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Overall Plan Health Summary */}
      <Card className="border-l-4 border-l-hai-purple">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            NDIS Plan Utilisation Overview
          </CardTitle>
          <CardDescription>
            Real-time tracking of your {budget.planYear} NDIS plan usage across all support categories
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <p className="text-sm text-muted-foreground">Overall Utilisation</p>
              <p className="text-2xl font-bold">{formatPercentage(overallUtilisation)}</p>
              <Progress value={overallUtilisation} className="mt-2" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Spent</p>
              <p className="text-2xl font-bold">{formatCurrency(totalSpent)}</p>
              <p className="text-xs text-muted-foreground">of {formatCurrency(totalAllocated)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Remaining Budget</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(totalAllocated - totalSpent)}</p>
              <p className="text-xs text-muted-foreground">across all categories</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Days in Plan Year</p>
              <p className="text-2xl font-bold">183</p>
              <p className="text-xs text-muted-foreground">182 days remaining</p>
            </div>
          </div>

          {/* Status Alerts */}
          <div className="space-y-3">
            {categoryUtilisation.filter(cat => cat.status === 'critical').length > 0 && (
              <Alert className="border-red-500/50 bg-red-500/5">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertDescription>
                  <strong>Critical Alert:</strong> {categoryUtilisation.filter(cat => cat.status === 'critical').length} categories are critically over-utilised. Consider reviewing spending or seeking plan variation.
                </AlertDescription>
              </Alert>
            )}
            
            {categoryUtilisation.filter(cat => cat.status === 'under-utilised').length > 0 && (
              <Alert className="border-blue-500/50 bg-blue-500/5">
                <Clock className="h-4 w-4 text-blue-600" />
                <AlertDescription>
                  <strong>Optimisation Opportunity:</strong> {categoryUtilisation.filter(cat => cat.status === 'under-utilised').length} categories are under-utilised. You may have unused funding that could support your goals.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Clean Category Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {categoryUtilisation.map((category) => (
          <Card key={category.categoryId} className="border-l-4" style={{ borderLeftColor: category.color }}>
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-3">
                <h4 className="font-medium text-sm">{category.categoryName}</h4>
                {getStatusIcon(category.status)}
              </div>
              
              <div className="space-y-2 mb-3">
                <div className="flex justify-between text-sm">
                  <span>Utilisation:</span>
                  <span className="font-medium">{formatPercentage(category.utilisationRate)}</span>
                </div>
                <Progress value={category.utilisationRate} className="h-1.5" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{formatCurrency(category.spent)}</span>
                  <span>{formatCurrency(category.allocated)}</span>
                </div>
              </div>

              <Badge variant="outline" className={`text-xs ${getStatusColor(category.status)}`}>
                {category.status.replace('-', ' ').toUpperCase()}
              </Badge>

              <div className="mt-3 pt-3 border-t space-y-1">
                <div className="flex justify-between text-xs">
                  <span>Weekly avg:</span>
                  <span>{formatCurrency(category.averageWeeklySpend)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span>Remaining:</span>
                  <span className="text-green-600">
                    {formatCurrency(category.remaining)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
