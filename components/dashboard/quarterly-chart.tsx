"use client";

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface QuarterlyChartProps {
  budget: {
    quarterlyAllocations: number[];
    currentQuarter: number;
  };
  transactions: Array<{
    amount: number;
    quarter: number;
    type: string;
  }>;
}

export function QuarterlyChart({ budget, transactions }: QuarterlyChartProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate data for each quarter
  const chartData = budget.quarterlyAllocations.map((allocation, index) => {
    const quarterNum = index + 1;
    
    // Calculate spent amount for this quarter
    const quarterTransactions = transactions.filter(
      t => t.quarter === quarterNum && t.type === 'expense'
    );
    const spent = quarterTransactions.reduce((sum, t) => sum + t.amount, 0);
    
    // Calculate rollover from previous quarter
    const rollover = quarterNum > 1 
      ? Math.max(0, budget.quarterlyAllocations[index - 1] - 
          transactions.filter(t => t.quarter === quarterNum - 1 && t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0))
      : 0;
    
    const totalAvailable = allocation + rollover;
    const remaining = totalAvailable - spent;

    return {
      quarter: `Q${quarterNum}`,
      allocation,
      rollover,
      spent,
      remaining,
      totalAvailable,
      isCurrent: quarterNum === budget.currentQuarter,
    };
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg shadow-lg p-4">
          <p className="font-medium text-foreground mb-2">{label}</p>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-hai-purple">Allocated:</span>
              <span className="font-medium">{formatCurrency(data.allocation)}</span>
            </div>
            {data.rollover > 0 && (
              <div className="flex justify-between gap-4">
                <span className="text-hai-amber">Rollover:</span>
                <span className="font-medium">{formatCurrency(data.rollover)}</span>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <span className="text-destructive">Spent:</span>
              <span className="font-medium">{formatCurrency(data.spent)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-green-600">Remaining:</span>
              <span className="font-medium">{formatCurrency(data.remaining)}</span>
            </div>
            <div className="border-t border-border pt-1 mt-2">
              <div className="flex justify-between gap-4">
                <span className="font-medium">Total Available:</span>
                <span className="font-bold">{formatCurrency(data.totalAvailable)}</span>
              </div>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quarterly Budget Overview</CardTitle>
        <CardDescription>
          Allocation, rollover, and spending across all quarters
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              barCategoryGap="20%"
            >
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="quarter" 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: 'hsl(var(--foreground))' }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: 'hsl(var(--foreground))' }}
                tickFormatter={(value) => formatCurrency(value).replace('$', '$')}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ 
                  fontSize: '12px',
                  color: 'hsl(var(--foreground))'
                }}
              />
              
              {/* Stacked bars for allocation, rollover, and spent */}
              <Bar 
                dataKey="allocation" 
                name="Quarterly Allocation"
                stackId="total"
                radius={[0, 0, 4, 4]}
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`allocation-${index}`} 
                    fill={entry.isCurrent ? "#7b6ef6" : "#b8acff"}
                  />
                ))}
              </Bar>
              
              <Bar 
                dataKey="rollover" 
                name="Rollover"
                stackId="total"
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`rollover-${index}`} 
                    fill={entry.isCurrent ? "#FFC107" : "#fcd34d"}
                  />
                ))}
              </Bar>
              
              <Bar 
                dataKey="spent" 
                name="Spent"
                stackId="spent"
                radius={[4, 4, 0, 0]}
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`spent-${index}`} 
                    fill={entry.isCurrent ? "#dc2626" : "#fca5a5"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 text-sm text-muted-foreground">
          <p>* Current quarter (Q{budget.currentQuarter}) is highlighted with brighter colors</p>
        </div>
      </CardContent>
    </Card>
  );
}