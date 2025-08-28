"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Target,
  Calendar,
  ArrowRightLeft,
  Info,
  Eye
} from 'lucide-react';
import { NDIS_CATEGORIES, getCategoryById } from '@/lib/ndis-categories';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface SubcategoryBudget {
  id: string;
  categoryId: string;
  subcategoryId: string;
  subcategoryName: string;
  annualAllocation: number;
  quarterlyAllocations: number[];
  isFlexible: boolean;
  spent: number;
  remaining: number;
  utilisationRate: number;
  status: 'healthy' | 'caution' | 'critical' | 'depleted';
  quarterlySpent: number[];
  projectedSpend: number;
  daysRemaining: number;
  canTransfer: boolean;
}

interface SubcategoryBudgetTrackerProps {
  budget: {
    name: string;
    annualAllocation: number;
    quarterlyAllocations: number[];
    currentQuarter: number;
    planYear: number;
  };
  transactions: Array<{
    amount: number;
    category: string;
    quarter: number;
    type: string;
    date: string;
    description: string;
  }>;
}

export function SubcategoryBudgetTracker({ budget, transactions }: SubcategoryBudgetTrackerProps) {
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['core-supports']);
  const [selectedQuarter, setSelectedQuarter] = useState<string>('current');
  const [showOnlyAlerts, setShowOnlyAlerts] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${Math.min(value, 999).toFixed(1)}%`;
  };

  // Generate mock subcategory budgets based on real NDIS allocation patterns
  const generateSubcategoryBudgets = (): SubcategoryBudget[] => {
    const subcategoryBudgets: SubcategoryBudget[] = [];
    
    // Typical NDIS allocation percentages per subcategory
    const subcategoryAllocations: Record<string, number> = {
      // Core Supports (typically 60% of total plan)
      'assistance-daily-life': 0.35,           // Largest allocation
      'transport': 0.12,
      'consumables': 0.08,
      'social-community-participation': 0.05,
      
      // Capacity Building (typically 35% of total plan)
      'support-coordination': 0.08,
      'improved-living-arrangements': 0.05,
      'increased-social-community': 0.04,
      'finding-keeping-job': 0.03,
      'improved-relationships': 0.03,
      'improved-health-wellbeing': 0.06,
      'improved-learning': 0.03,
      'improved-life-choices': 0.02,
      'improved-daily-living': 0.01,
      
      // Capital Supports (typically 5% of total plan)
      'assistive-technology': 0.03,
      'home-modifications': 0.02,
    };

    NDIS_CATEGORIES.forEach(category => {
      category.subcategories.forEach(subcategory => {
        const allocationPercentage = subcategoryAllocations[subcategory.id] || 0.01;
        const annualAllocation = budget.annualAllocation * allocationPercentage;
        
        // Calculate quarterly allocations (some subcategories have quarterly caps)
        const quarterlyAllocations = budget.quarterlyAllocations.map(q => 
          q * allocationPercentage
        );
        
        // Calculate spending for this subcategory
        const subcategoryTransactions = transactions.filter(t => {
          // Enhanced mapping logic for real subcategory matching
          const subcategoryMappings: Record<string, string> = {
            'Assistance with Daily Life': 'assistance-daily-life',
            'Transport': 'transport', 
            'Consumables': 'consumables',
            'Social and Community Participation': 'social-community-participation',
            'Support Coordination': 'support-coordination',
            'Improved Health and Wellbeing': 'improved-health-wellbeing',
            'Improved Daily Living': 'improved-daily-living',
            'Improved Life Choices': 'improved-life-choices',
            'Assistive Technology': 'assistive-technology',
            'Home Modifications': 'home-modifications',
          };
          
          return subcategoryMappings[t.category] === subcategory.id;
        });

        const spent = subcategoryTransactions.reduce((sum, t) => sum + t.amount, 0);
        const remaining = annualAllocation - spent;
        const utilisationRate = annualAllocation > 0 ? (spent / annualAllocation) * 100 : 0;
        
        // Calculate quarterly spending breakdown
        const quarterlySpent = [1, 2, 3, 4].map(q => 
          subcategoryTransactions
            .filter(t => t.quarter === q)
            .reduce((sum, t) => sum + t.amount, 0)
        );

        // Determine status based on utilisation and remaining time
        let status: SubcategoryBudget['status'] = 'healthy';
        if (utilisationRate >= 100) status = 'depleted';
        else if (utilisationRate >= 85) status = 'critical';
        else if (utilisationRate >= 70) status = 'caution';
        
        // Mock projected spend based on current burn rate
        const currentQuarterSpend = quarterlySpent[budget.currentQuarter - 1] || 0;
        const projectedSpend = spent + (currentQuarterSpend * 2); // Simple projection
        
        // Check if this subcategory allows transfers
        const canTransfer = category.id === 'core-supports' || subcategory.id === 'support-coordination';
        
        subcategoryBudgets.push({
          id: `${category.id}-${subcategory.id}`,
          categoryId: category.id,
          subcategoryId: subcategory.id,
          subcategoryName: subcategory.name,
          annualAllocation,
          quarterlyAllocations,
          isFlexible: canTransfer,
          spent,
          remaining,
          utilisationRate,
          status,
          quarterlySpent,
          projectedSpend,
          daysRemaining: 180, // Mock days remaining in plan
          canTransfer
        });
      });
    });

    return subcategoryBudgets.filter(s => s.annualAllocation > 0);
  };

  const subcategoryBudgets = generateSubcategoryBudgets();
  
  // Filter budgets based on alerts filter
  const filteredBudgets = showOnlyAlerts 
    ? subcategoryBudgets.filter(s => s.status === 'critical' || s.status === 'depleted')
    : subcategoryBudgets;

  // Group by category for display
  const budgetsByCategory = NDIS_CATEGORIES.map(category => ({
    ...category,
    subcategoryBudgets: filteredBudgets.filter(s => s.categoryId === category.id)
  })).filter(c => c.subcategoryBudgets.length > 0);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const getStatusIcon = (status: SubcategoryBudget['status']) => {
    switch (status) {
      case 'healthy': return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'caution': return <Clock className="h-4 w-4 text-amber-600" />;
      case 'critical': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'depleted': return <AlertTriangle className="h-4 w-4 text-red-800" />;
    }
  };

  const getStatusColor = (status: SubcategoryBudget['status']) => {
    switch (status) {
      case 'healthy': return 'text-green-800 bg-green-100 border-green-300';
      case 'caution': return 'text-amber-800 bg-amber-100 border-amber-300';
      case 'critical': return 'text-red-800 bg-red-100 border-red-300';
      case 'depleted': return 'text-red-900 bg-red-200 border-red-400';
    }
  };

  const getStatusText = (status: SubcategoryBudget['status']) => {
    switch (status) {
      case 'healthy': return 'On Track';
      case 'caution': return 'Monitor';
      case 'critical': return 'Critical';
      case 'depleted': return 'Depleted';
    }
  };

  // Calculate summary statistics
  const totalAlerts = subcategoryBudgets.filter(s => 
    s.status === 'critical' || s.status === 'depleted'
  ).length;
  
  const totalSubcategories = subcategoryBudgets.length;
  const totalAllocated = subcategoryBudgets.reduce((sum, s) => sum + s.annualAllocation, 0);
  const totalSpent = subcategoryBudgets.reduce((sum, s) => sum + s.spent, 0);

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <Card className="border-l-4 border-l-blue-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-500" />
            NDIS Subcategory Budget Tracker
          </CardTitle>
          <CardDescription>
            Detailed tracking of your NDIS funding line items and subcategory allocations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Subcategories</p>
              <p className="text-2xl font-bold">{totalSubcategories}</p>
              <p className="text-xs text-muted-foreground">funding line items</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Alerts</p>
              <p className="text-2xl font-bold text-red-600">{totalAlerts}</p>
              <p className="text-xs text-muted-foreground">need attention</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Allocated</p>
              <p className="text-2xl font-bold">{formatCurrency(totalAllocated)}</p>
              <p className="text-xs text-muted-foreground">across all subcategories</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Overall Utilisation</p>
              <p className="text-2xl font-bold">{formatPercentage((totalSpent / totalAllocated) * 100)}</p>
              <Progress value={(totalSpent / totalAllocated) * 100} className="mt-2 h-2" />
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap gap-4 items-center">
            <Select value={selectedQuarter} onValueChange={setSelectedQuarter}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current">Current Quarter View</SelectItem>
                <SelectItem value="annual">Annual View</SelectItem>
                <SelectItem value="q1">Quarter 1</SelectItem>
                <SelectItem value="q2">Quarter 2</SelectItem>
                <SelectItem value="q3">Quarter 3</SelectItem>
                <SelectItem value="q4">Quarter 4</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant={showOnlyAlerts ? "default" : "outline"}
              size="sm"
              onClick={() => setShowOnlyAlerts(!showOnlyAlerts)}
              className="flex items-center gap-2"
            >
              <AlertTriangle className="h-4 w-4" />
              {showOnlyAlerts ? 'Show All' : 'Alerts Only'}
            </Button>

            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Export Report
            </Button>
          </div>

          {/* Alerts Summary */}
          {totalAlerts > 0 && (
            <Alert className="mt-4 border-red-500/50 bg-red-500/5">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription>
                <strong>Budget Alerts:</strong> {totalAlerts} subcategories require immediate attention. 
                Consider reviewing spending or requesting budget variations for depleted categories.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Detailed Subcategory Breakdown */}
      <div className="space-y-4">
        {budgetsByCategory.map((category) => {
          const isExpanded = expandedCategories.includes(category.id);
          const categoryAlerts = category.subcategoryBudgets.filter(s => 
            s.status === 'critical' || s.status === 'depleted'
          ).length;

          return (
            <Card key={category.id}>
              <Collapsible
                open={isExpanded}
                onOpenChange={() => toggleCategory(category.id)}
              >
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        <div>
                          <CardTitle className="text-left">{category.name}</CardTitle>
                          <CardDescription className="text-left">
                            {category.subcategoryBudgets.length} subcategories
                            {categoryAlerts > 0 && (
                              <span className="ml-2 text-red-600 font-medium">
                                • {categoryAlerts} alerts
                              </span>
                            )}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            {formatCurrency(
                              category.subcategoryBudgets.reduce((sum, s) => sum + s.spent, 0)
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            of {formatCurrency(
                              category.subcategoryBudgets.reduce((sum, s) => sum + s.annualAllocation, 0)
                            )}
                          </p>
                        </div>
                        {isExpanded ? (
                          <ChevronDown className="h-5 w-5" />
                        ) : (
                          <ChevronRight className="h-5 w-5" />
                        )}
                      </div>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                
                <CollapsibleContent>
                  <CardContent className="pt-0">
                    <div className="space-y-4">
                      {category.subcategoryBudgets.map((subcategory) => (
                        <div
                          key={subcategory.id}
                          className="p-4 border rounded-lg space-y-4"
                        >
                          <div className="flex justify-between items-start">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <h4 className="font-medium">{subcategory.subcategoryName}</h4>
                                {getStatusIcon(subcategory.status)}
                                <Badge 
                                  variant="outline" 
                                  className={`text-xs ${getStatusColor(subcategory.status)}`}
                                >
                                  {getStatusText(subcategory.status)}
                                </Badge>
                                {subcategory.canTransfer && (
                                  <Badge variant="outline" className="text-xs">
                                    <ArrowRightLeft className="h-3 w-3 mr-1" />
                                    Flexible
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {formatPercentage(subcategory.utilisationRate)} utilised • 
                                {formatCurrency(subcategory.remaining)} remaining
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold">
                                {formatCurrency(subcategory.spent)}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                of {formatCurrency(subcategory.annualAllocation)}
                              </p>
                            </div>
                          </div>

                          <Progress 
                            value={Math.min(subcategory.utilisationRate, 100)} 
                            className="h-2"
                          />

                          {/* Quarterly Breakdown */}
                          <div className="grid grid-cols-4 gap-2 text-sm">
                            {subcategory.quarterlySpent.map((spent, index) => {
                              const quarterAllocation = subcategory.quarterlyAllocations[index];
                              const utilisationRate = quarterAllocation > 0 ? (spent / quarterAllocation) * 100 : 0;
                              const isCurrentQuarter = index + 1 === budget.currentQuarter;
                              
                              return (
                                <div 
                                  key={index}
                                  className={`p-2 rounded border text-center ${
                                    isCurrentQuarter ? 'bg-hai-purple/10 border-hai-purple/30' : 'bg-muted/30'
                                  }`}
                                >
                                  <p className="text-xs font-medium">Q{index + 1}</p>
                                  <p className="text-xs">{formatCurrency(spent)}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {formatPercentage(utilisationRate)}
                                  </p>
                                </div>
                              );
                            })}
                          </div>

                          {/* Alerts and Recommendations */}
                          {(subcategory.status === 'critical' || subcategory.status === 'depleted') && (
                            <Alert className="border-red-500/50 bg-red-500/5">
                              <AlertTriangle className="h-4 w-4 text-red-600" />
                              <AlertDescription>
                                {subcategory.status === 'depleted' ? (
                                  <div>
                                    <strong>Funding Depleted:</strong> This subcategory has no remaining funds. 
                                    Consider requesting a plan variation or using flexible funding if available.
                                  </div>
                                ) : (
                                  <div>
                                    <strong>Critical Level:</strong> Only {formatCurrency(subcategory.remaining)} remaining. 
                                    Monitor spending closely and prioritize essential supports.
                                  </div>
                                )}
                              </AlertDescription>
                            </Alert>
                          )}

                          {subcategory.status === 'healthy' && subcategory.utilisationRate < 30 && (
                            <Alert className="border-blue-500/50 bg-blue-500/5">
                              <Info className="h-4 w-4 text-blue-600" />
                              <AlertDescription>
                                <strong>Low Utilisation:</strong> This subcategory has significant unused funding. 
                                Consider increasing supports or services in this area to maximise plan benefits.
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Collapsible>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
