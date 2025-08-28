"use client";

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Calendar, Clock } from 'lucide-react';

interface PlanPeriodProgressProps {
  startDate?: string;
  endDate?: string;
  className?: string;
}

export function PlanPeriodProgress({ 
  startDate = '2024-01-01', 
  endDate = '2024-12-31',
  className = ''
}: PlanPeriodProgressProps) {
  
  const calculatePlanProgress = () => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();
    
    const totalDuration = end.getTime() - start.getTime();
    const elapsed = Math.max(0, now.getTime() - start.getTime());
    const progress = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
    
    const daysRemaining = Math.max(0, Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    const totalDays = Math.ceil(totalDuration / (1000 * 60 * 60 * 24));
    
    return {
      progress: Math.round(progress * 10) / 10, // Round to 1 decimal place
      daysRemaining,
      totalDays,
      isActive: now >= start && now <= end,
      hasStarted: now >= start,
      hasEnded: now > end
    };
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-AU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const planInfo = calculatePlanProgress();

  const getProgressColor = () => {
    if (planInfo.hasEnded) return 'bg-gray-500';
    if (!planInfo.hasStarted) return 'bg-blue-500';
    if (planInfo.progress >= 90) return 'bg-red-500';
    if (planInfo.progress >= 70) return 'bg-orange-500';
    return 'bg-hai-purple';
  };

  const getStatusText = () => {
    if (planInfo.hasEnded) return 'Plan Expired';
    if (!planInfo.hasStarted) return 'Plan Starts Soon';
    return `${planInfo.daysRemaining} days remaining`;
  };

  const getStatusColor = () => {
    if (planInfo.hasEnded) return 'text-gray-600';
    if (!planInfo.hasStarted) return 'text-blue-600';
    if (planInfo.daysRemaining <= 30) return 'text-red-600';
    if (planInfo.daysRemaining <= 90) return 'text-orange-600';
    return 'text-muted-foreground';
  };

  return (
    <Card className={`bg-gradient-to-r from-hai-purple/5 to-blue-500/5 border-hai-purple/20 ${className}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-hai-purple/10 rounded-lg">
              <Calendar className="h-4 w-4 text-hai-purple" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium">NDIS Plan Period</span>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span className={getStatusColor()}>
                    {getStatusText()}
                  </span>
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                {formatDate(startDate)} - {formatDate(endDate)}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 min-w-0 flex-1 max-w-md">
            <div className="flex-1">
              <Progress 
                value={planInfo.progress} 
                className="h-2"
                progressBarClassName={getProgressColor()}
              />
            </div>
            <div className="text-right min-w-0">
              <div className="text-sm font-semibold text-foreground">
                {planInfo.progress}%
              </div>
              <div className="text-xs text-muted-foreground whitespace-nowrap">
                Complete
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
