"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  CheckCircle2, 
  Clock,
  Flame,
  Target,
  Calendar,
  BarChart3,
  Lightbulb,
  DollarSign
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart } from 'recharts';

interface BudgetBurnRatePredictorProps {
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

interface BurnRateAnalysis {
  currentBurnRate: number; // AUD per day
  targetBurnRate: number; // AUD per day
  projectedEndDate: Date;
  planEndDate: Date;
  healthStatus: 'healthy' | 'caution' | 'critical';
  daysAhead: number; // positive if ahead of schedule, negative if behind
  weeklyAverage: number;
  monthlyTrend: 'increasing' | 'decreasing' | 'stable';
  seasonalPattern: string;
  recommendations: string[];
}

interface ForecastData {
  date: string;
  actualSpend: number | null;
  projectedSpend: number;
  idealSpend: number;
  budgetLimit: number;
  cumulative: number;
}

export function BudgetBurnRatePredictor({ budget, transactions }: BudgetBurnRatePredictorProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [forecastPeriod, setForecastPeriod] = useState<'3months' | '6months' | 'yearend'>('6months');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-AU', {
      day: 'numeric',
      month: 'short',
      year: '2-digit'
    });
  };

  // Calculate burn rate analysis
  const calculateBurnRateAnalysis = (): BurnRateAnalysis => {
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    const totalSpent = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);
    
    // Calculate current burn rate (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentTransactions = expenseTransactions.filter(t => 
      new Date(t.date) >= thirtyDaysAgo
    );
    const recentSpent = recentTransactions.reduce((sum, t) => sum + t.amount, 0);
    const currentBurnRate = recentSpent / 30;

    // Calculate target burn rate
    const daysInPlanYear = 365;
    const targetBurnRate = budget.annualAllocation / daysInPlanYear;

    // Calculate projections
    const daysElapsed = 183; // Mock: halfway through plan year
    const daysRemaining = daysInPlanYear - daysElapsed;
    const projectedTotal = totalSpent + (currentBurnRate * daysRemaining);
    
    // Determine health status
    let healthStatus: BurnRateAnalysis['healthStatus'] = 'healthy';
    const utilizationRate = (totalSpent / budget.annualAllocation) * 100;
    const timeElapsedRate = (daysElapsed / daysInPlanYear) * 100;
    
    if (utilizationRate > timeElapsedRate + 20) healthStatus = 'critical';
    else if (utilizationRate > timeElapsedRate + 10) healthStatus = 'caution';

    // Calculate weekly average
    const weeklyAverage = recentSpent / 4;

    // Determine monthly trend (simplified)
    const monthlyTrend: BurnRateAnalysis['monthlyTrend'] = 
      currentBurnRate > targetBurnRate * 1.1 ? 'increasing' : 
      currentBurnRate < targetBurnRate * 0.9 ? 'decreasing' : 'stable';

    // Generate recommendations
    const recommendations: string[] = [];
    if (healthStatus === 'critical') {
      recommendations.push('Consider reducing non-essential spending immediately');
      recommendations.push('Discuss plan variation with your support coordinator');
      recommendations.push('Review high-cost support services for efficiency');
    } else if (healthStatus === 'caution') {
      recommendations.push('Monitor spending closely over the next month');
      recommendations.push('Prioritize essential supports and goals');
      recommendations.push('Consider quarterly budget reallocation');
    } else {
      recommendations.push('You have opportunity to invest in additional supports');
      recommendations.push('Consider building capacity for future independence');
      recommendations.push('Explore new support options aligned with your goals');
    }

    return {
      currentBurnRate,
      targetBurnRate,
      projectedEndDate: new Date(),
      planEndDate: new Date(),
      healthStatus,
      daysAhead: Math.round((budget.annualAllocation - projectedTotal) / currentBurnRate),
      weeklyAverage,
      monthlyTrend,
      seasonalPattern: 'Consistent',
      recommendations
    };
  };

  // Generate forecast data for charts
  const generateForecastData = (): ForecastData[] => {
    const data: ForecastData[] = [];
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 6);
    
    const burnRate = calculateBurnRateAnalysis();
    let cumulativeSpent = 0;
    
    for (let i = 0; i < 365; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      
      const isHistorical = i < 183; // First half of year is historical
      const idealSpend = burnRate.targetBurnRate * (i + 1);
      const projectedSpend = isHistorical ? null : burnRate.currentBurnRate * (i + 1 - 183) + (cumulativeSpent || 0);
      
      if (isHistorical) {
        // Mock historical data
        cumulativeSpent += burnRate.targetBurnRate + (Math.random() - 0.5) * 20;
      }

      data.push({
        date: formatDate(date),
        actualSpend: isHistorical ? cumulativeSpent : null,
        projectedSpend: projectedSpend || 0,
        idealSpend,
        budgetLimit: budget.annualAllocation,
        cumulative: isHistorical ? cumulativeSpent : projectedSpend || 0
      });
    }
    
    return data;
  };

  const burnRateAnalysis = calculateBurnRateAnalysis();
  const forecastData = generateForecastData();
  
  const getHealthStatusColor = (status: BurnRateAnalysis['healthStatus']) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-100 border-green-300';
      case 'caution': return 'text-amber-600 bg-amber-100 border-amber-300';
      case 'critical': return 'text-red-600 bg-red-100 border-red-300';
    }
  };

  const getHealthStatusIcon = (status: BurnRateAnalysis['healthStatus']) => {
    switch (status) {
      case 'healthy': return <CheckCircle2 className="h-5 w-5" />;
      case 'caution': return <Clock className="h-5 w-5" />;
      case 'critical': return <AlertCircle className="h-5 w-5" />;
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
      {/* Burn Rate Overview */}
      <Card className="border-l-4 border-l-orange-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-orange-500" />
            Budget Burn Rate Analysis
          </CardTitle>
          <CardDescription>
            AI-powered spending forecasts and budget health monitoring
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <p className="text-sm text-muted-foreground">Current Burn Rate</p>
              <p className="text-2xl font-bold">{formatCurrency(burnRateAnalysis.currentBurnRate)}</p>
              <p className="text-xs text-muted-foreground">per day</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Target Burn Rate</p>
              <p className="text-2xl font-bold">{formatCurrency(burnRateAnalysis.targetBurnRate)}</p>
              <p className="text-xs text-muted-foreground">per day</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Budget Health</p>
              <div className="flex items-center gap-2 mt-1">
                {getHealthStatusIcon(burnRateAnalysis.healthStatus)}
                <Badge variant="outline" className={`text-xs ${getHealthStatusColor(burnRateAnalysis.healthStatus)}`}>
                  {burnRateAnalysis.healthStatus.toUpperCase()}
                </Badge>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Days Ahead/Behind</p>
              <p className={`text-2xl font-bold ${burnRateAnalysis.daysAhead >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {burnRateAnalysis.daysAhead >= 0 ? '+' : ''}{burnRateAnalysis.daysAhead}
              </p>
              <p className="text-xs text-muted-foreground">
                {burnRateAnalysis.daysAhead >= 0 ? 'ahead of schedule' : 'behind schedule'}
              </p>
            </div>
          </div>

          {/* Status Alert */}
          <Alert className={`mb-4 ${
            burnRateAnalysis.healthStatus === 'critical' ? 'border-red-500/50 bg-red-500/5' :
            burnRateAnalysis.healthStatus === 'caution' ? 'border-amber-500/50 bg-amber-500/5' :
            'border-green-500/50 bg-green-500/5'
          }`}>
            {getHealthStatusIcon(burnRateAnalysis.healthStatus)}
            <AlertDescription>
              <strong>
                {burnRateAnalysis.healthStatus === 'critical' ? 'Critical Alert:' :
                 burnRateAnalysis.healthStatus === 'caution' ? 'Caution:' :
                 'All Good:'} 
              </strong> 
              {' '}
              {burnRateAnalysis.healthStatus === 'critical' ? 
                'Your spending rate is significantly above target. Immediate action recommended.' :
                burnRateAnalysis.healthStatus === 'caution' ?
                'Your spending is slightly elevated. Monitor closely and consider adjustments.' :
                'Your spending is on track. You have opportunities to invest in additional supports.'
              }
            </AlertDescription>
          </Alert>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4" />
                <span className="text-sm font-medium">Weekly Average</span>
              </div>
              <p className="text-lg font-bold">{formatCurrency(burnRateAnalysis.weeklyAverage)}</p>
              <p className="text-xs text-muted-foreground">Last 4 weeks</p>
            </div>
            
            <div className="p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="h-4 w-4" />
                <span className="text-sm font-medium">Monthly Trend</span>
              </div>
              <div className="flex items-center gap-1">
                {burnRateAnalysis.monthlyTrend === 'increasing' ? 
                  <TrendingUp className="h-4 w-4 text-red-500" /> :
                  burnRateAnalysis.monthlyTrend === 'decreasing' ?
                  <TrendingDown className="h-4 w-4 text-green-500" /> :
                  <Target className="h-4 w-4 text-blue-500" />
                }
                <span className="text-sm font-medium capitalize">{burnRateAnalysis.monthlyTrend}</span>
              </div>
              <p className="text-xs text-muted-foreground">Compared to target</p>
            </div>
            
            <div className="p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4" />
                <span className="text-sm font-medium">Pattern</span>
              </div>
              <p className="text-lg font-bold">{burnRateAnalysis.seasonalPattern}</p>
              <p className="text-xs text-muted-foreground">Spending pattern</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Forecast Charts */}
      <Tabs defaultValue="forecast" className="space-y-6">
        <TabsList className="grid grid-cols-2 w-full max-w-md">
          <TabsTrigger value="forecast">Spending Forecast</TabsTrigger>
          <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="forecast" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Budget Utilization Forecast</CardTitle>
              <CardDescription>
                Projected spending vs target based on current burn rate and historical patterns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={forecastData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: 'hsl(var(--foreground))' }}
                      interval="preserveStartEnd"
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: 'hsl(var(--foreground))' }}
                      tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    
                    {/* Budget limit reference line */}
                    <ReferenceLine 
                      y={budget.annualAllocation} 
                      stroke="#ef4444" 
                      strokeDasharray="5 5"
                      label="Budget Limit"
                    />
                    
                    {/* Ideal spending area */}
                    <Area
                      type="monotone"
                      dataKey="idealSpend"
                      stackId="1"
                      stroke="#22c55e"
                      fill="#22c55e"
                      fillOpacity={0.1}
                      name="Target Spend"
                    />
                    
                    {/* Actual spending line */}
                    <Line
                      type="monotone"
                      dataKey="actualSpend"
                      stroke="#7b6ef6"
                      strokeWidth={3}
                      dot={false}
                      name="Actual Spend"
                      connectNulls={false}
                    />
                    
                    {/* Projected spending line */}
                    <Line
                      type="monotone"
                      dataKey="projectedSpend"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                      name="Projected Spend"
                      connectNulls={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              
              <div className="mt-4 flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-hai-purple rounded-full"></div>
                  <span>Actual Spending</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 border-2 border-amber-500 rounded-full" style={{ borderStyle: 'dashed' }}></div>
                  <span>Projected Spending</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full opacity-30"></div>
                  <span>Target Zone</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-0.5 bg-red-500" style={{ borderStyle: 'dashed' }}></div>
                  <span>Budget Limit</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                AI-Powered Budget Recommendations
              </CardTitle>
              <CardDescription>
                Personalized suggestions based on your spending patterns and NDIS goals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {burnRateAnalysis.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex gap-3 p-4 bg-muted/30 rounded-lg">
                    <div className="w-6 h-6 rounded-full bg-hai-purple/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-bold text-hai-purple">{index + 1}</span>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">{recommendation}</p>
                      
                      {/* Add specific action items based on recommendation type */}
                      {recommendation.includes('reducing') && (
                        <div className="text-xs text-muted-foreground space-y-1">
                          <p>• Review your highest spending categories</p>
                          <p>• Consider switching to more cost-effective providers</p>
                          <p>• Postpone non-urgent supports until next quarter</p>
                        </div>
                      )}
                      
                      {recommendation.includes('additional supports') && (
                        <div className="text-xs text-muted-foreground space-y-1">
                          <p>• Explore capacity building opportunities</p>
                          <p>• Consider assistive technology assessments</p>
                          <p>• Invest in skill development programs</p>
                        </div>
                      )}
                      
                      {recommendation.includes('plan variation') && (
                        <div className="text-xs text-muted-foreground space-y-1">
                          <p>• Document why additional funding is needed</p>
                          <p>• Gather supporting evidence from providers</p>
                          <p>• Schedule meeting with support coordinator</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                {/* Additional proactive suggestions */}
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Proactive Budget Management Tips</h4>
                  <div className="space-y-2 text-sm text-blue-800">
                    <p>• Set up automatic alerts when you reach 75% of category budgets</p>
                    <p>• Schedule monthly budget reviews with your support coordinator</p>
                    <p>• Track your progress towards independence goals alongside spending</p>
                    <p>• Keep receipts and documentation organized for easy reporting</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
