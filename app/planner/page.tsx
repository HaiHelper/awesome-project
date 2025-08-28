"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { 
  DollarSign, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp,
  Target,
  Lightbulb,
  PieChart,
  BarChart3,
  Calendar,
  ArrowRightLeft
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { BudgetBurnRatePredictor } from '@/components/dashboard/budget-burn-rate-predictor';

interface QuarterAllocation {
  quarter: number;
  coreSupports: number;
  capacityBuilding: number;
  capitalSupports: number;
  totalAllocated: number;
  remaining: number;
}

interface CategoryPlanning {
  category: string;
  currentQuarterSpend: number;
  plannedQuarterSpend: number;
  yearlyBudget: number;
  utilizationRate: number;
  priority: 'high' | 'medium' | 'low';
  recommendations: string[];
}

export default function BudgetPlanner() {
  const { activeBudget, transactions } = useAppStore();
  const [selectedTab, setSelectedTab] = useState<'quarterly' | 'categories' | 'insights'>('quarterly');
  const [selectedQuarter, setSelectedQuarter] = useState(1);
  
  // Mock quarterly allocation data
  const [quarterAllocations, setQuarterAllocations] = useState<QuarterAllocation[]>([
    { quarter: 1, coreSupports: 12000, capacityBuilding: 8000, capitalSupports: 2000, totalAllocated: 22000, remaining: 3000 },
    { quarter: 2, coreSupports: 11000, capacityBuilding: 7500, capitalSupports: 1500, totalAllocated: 20000, remaining: 5000 },
    { quarter: 3, coreSupports: 10000, capacityBuilding: 8500, capitalSupports: 3000, totalAllocated: 21500, remaining: 3500 },
    { quarter: 4, coreSupports: 11500, capacityBuilding: 7000, capitalSupports: 2500, totalAllocated: 21000, remaining: 4000 }
  ]);
  
  const [categoryPlanning] = useState<CategoryPlanning[]>([
    { 
      category: 'Core Supports', 
      currentQuarterSpend: 8500, 
      plannedQuarterSpend: 12000, 
      yearlyBudget: 44500, 
      utilizationRate: 71, 
      priority: 'high',
      recommendations: [
        'Personal care services running efficiently',
        'Consider adding more community participation hours',
        'Transport allowances could be increased'
      ]
    },
    { 
      category: 'Capacity Building', 
      currentQuarterSpend: 5200, 
      plannedQuarterSpend: 8000, 
      yearlyBudget: 31000, 
      utilizationRate: 65, 
      priority: 'high',
      recommendations: [
        'Therapy sessions could be increased',
        'Add more support coordination time',
        'Consider skills development workshops'
      ]
    },
    { 
      category: 'Capital Supports', 
      currentQuarterSpend: 800, 
      plannedQuarterSpend: 2000, 
      yearlyBudget: 9000, 
      utilizationRate: 40, 
      priority: 'medium',
      recommendations: [
        'Equipment needs assessment due',
        'Home modifications budget available',
        'Consider assistive technology upgrades'
      ]
    }
  ]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
    }).format(amount);
  };

  if (!activeBudget) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading planner...</p>
      </div>
    );
  }

  const currentQuarter = quarterAllocations.find(q => q.quarter === selectedQuarter);
  const yearlyTotal = activeBudget.quarterlyAllocations.reduce((sum, q) => sum + q, 0);

  // Transform transactions for AI insights
  const enhancedTransactions = transactions.map((t, index) => ({
    ...t,
    id: index.toString(),
    date: new Date().toISOString()
  }));

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">
          NDIS Budget Planner
        </h1>
        <p className="text-muted-foreground">
          Plan and optimize your NDIS budget allocation across quarters and categories
        </p>
      </div>

      {/* Current Quarter Budget Overview */}
      <Card className="border-l-4 border-l-hai-purple">
        <CardContent className="p-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-semibold">Quarter {selectedQuarter} Budget Overview</h3>
              <p className="text-sm text-muted-foreground">
                Plan year {activeBudget.planYear} • Total yearly budget: {formatCurrency(yearlyTotal)}
              </p>
            </div>
            <Select value={selectedQuarter.toString()} onValueChange={(value) => setSelectedQuarter(Number(value))}>
              <SelectTrigger className="w-32">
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

          {currentQuarter && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Quarterly Budget</p>
                  <p className="text-2xl font-bold">{formatCurrency(activeBudget.quarterlyAllocations[selectedQuarter - 1])}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Planned Allocation</p>
                  <p className="text-2xl font-bold">{formatCurrency(currentQuarter.totalAllocated)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Remaining Buffer</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(currentQuarter.remaining)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Utilization</p>
                  <p className="text-2xl font-bold">{((currentQuarter.totalAllocated / activeBudget.quarterlyAllocations[selectedQuarter - 1]) * 100).toFixed(1)}%</p>
                </div>
              </div>

              <Progress 
                value={(currentQuarter.totalAllocated / activeBudget.quarterlyAllocations[selectedQuarter - 1]) * 100} 
                className="mb-4" 
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Core Supports</p>
                  <p className="text-lg font-bold text-blue-600">{formatCurrency(currentQuarter.coreSupports)}</p>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Capacity Building</p>
                  <p className="text-lg font-bold text-purple-600">{formatCurrency(currentQuarter.capacityBuilding)}</p>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-muted-foreground">Capital Supports</p>
                  <p className="text-lg font-bold text-green-600">{formatCurrency(currentQuarter.capitalSupports)}</p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Tabs value={selectedTab} onValueChange={(value) => setSelectedTab(value as any)} className="space-y-6">
        <TabsList className="grid grid-cols-3 w-full max-w-2xl">
          <TabsTrigger value="quarterly">Quarterly Planning</TabsTrigger>
          <TabsTrigger value="categories">Category Planning</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
        </TabsList>

        {/* Category Planning Tab */}
        <TabsContent value="categories" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categoryPlanning.map((category, index) => (
              <Card key={index} className="border-l-4 border-l-hai-purple">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="font-semibold">{category.category}</h3>
                      <Badge variant={category.priority === 'high' ? 'destructive' : category.priority === 'medium' ? 'default' : 'secondary'}>
                        {category.priority} priority
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Current Quarter</span>
                        <span className="font-medium">{formatCurrency(category.currentQuarterSpend)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Planned Quarter</span>
                        <span className="font-medium">{formatCurrency(category.plannedQuarterSpend)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Yearly Budget</span>
                        <span className="font-medium">{formatCurrency(category.yearlyBudget)}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span>Utilization</span>
                        <span className="font-medium">{category.utilizationRate}%</span>
                      </div>
                      <Progress value={category.utilizationRate} className="h-2" />
                    </div>
                    
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium text-muted-foreground">Recommendations:</h4>
                      <ul className="text-xs space-y-1">
                        {category.recommendations.map((rec, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Lightbulb className="h-3 w-3 text-hai-purple mt-0.5 flex-shrink-0" />
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Quarterly Planning Tab */}
        <TabsContent value="quarterly" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quarterly Budget Allocation</CardTitle>
              <CardDescription>
                Plan your budget allocation across all four quarters to maximize your NDIS funding
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {quarterAllocations.map((quarter) => {
                  const quarterBudget = activeBudget.quarterlyAllocations[quarter.quarter - 1] || 0;
                  const utilization = (quarter.totalAllocated / quarterBudget) * 100;

                  return (
                    <Card key={quarter.quarter} className={`border-l-4 ${quarter.quarter === selectedQuarter ? 'border-l-hai-purple bg-hai-purple/5' : 'border-l-gray-300'}`}>
                      <CardContent className="p-4">
                        <div className="text-center mb-4">
                          <h4 className="font-semibold text-lg">Q{quarter.quarter}</h4>
                          <p className="text-sm text-muted-foreground">
                            {formatCurrency(quarterBudget)} budget
                          </p>
                        </div>

                        <div className="space-y-3">
                          <div className="text-center">
                            <p className="text-sm text-muted-foreground">Planned Allocation</p>
                            <p className="font-bold">{formatCurrency(quarter.totalAllocated)}</p>
                          </div>

                          <Progress value={Math.min(utilization, 100)} className="h-2" />
                          
                          <div className="text-center">
                            <p className="text-xs text-muted-foreground">
                              {utilization.toFixed(1)}% utilized
                            </p>
                            <p className="text-xs font-medium text-green-600">
                              {formatCurrency(quarter.remaining)} buffer remaining
                            </p>
                          </div>

                          <div className="space-y-2">
                            <div className="text-xs">
                              <div className="flex justify-between">
                                <span>Core Supports</span>
                                <span>{formatCurrency(quarter.coreSupports)}</span>
                              </div>
                            </div>
                            <div className="text-xs">
                              <div className="flex justify-between">
                                <span>Capacity Building</span>
                                <span>{formatCurrency(quarter.capacityBuilding)}</span>
                              </div>
                            </div>
                            <div className="text-xs">
                              <div className="flex justify-between">
                                <span>Capital Supports</span>
                                <span>{formatCurrency(quarter.capitalSupports)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Budget Optimization Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Budget Optimization Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Alert className="border-blue-500/50 bg-blue-500/5">
                  <Target className="h-4 w-4 text-blue-600" />
                  <AlertDescription>
                    <strong>Optimization Opportunity:</strong> You have {formatCurrency(currentQuarter?.remaining || 0)} unallocated in Quarter {selectedQuarter}. 
                    Consider increasing physiotherapy sessions or exploring additional community participation activities.
                  </AlertDescription>
                </Alert>

                <Alert className="border-amber-500/50 bg-amber-500/5">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <AlertDescription>
                    <strong>Budget Balance:</strong> Your Core Supports utilization is high. Consider shifting some funding to Capacity Building for skill development and long-term independence.
                  </AlertDescription>
                </Alert>

                <Alert className="border-green-500/50 bg-green-500/5">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription>
                    <strong>Good Planning:</strong> Your quarterly budget allocation maintains good balance across categories with healthy buffer amounts for unexpected needs.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Insights Tab */}
        <TabsContent value="insights" className="space-y-6">
          <BudgetBurnRatePredictor 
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
