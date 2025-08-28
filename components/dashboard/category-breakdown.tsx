"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Progress } from '@/components/ui/progress';
import { 
  Heart, 
  Home, 
  Car, 
  ShoppingCart, 
  Users, 
  Compass, 
  Building, 
  UserPlus, 
  Briefcase, 
  HeartHandshake, 
  Activity, 
  GraduationCap, 
  Scale, 
  Coffee,
  Wrench,
  ChevronDown,
  ChevronRight,
  Info,
  DollarSign
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { NDIS_CATEGORIES, NDISCategory, NDISSubcategory } from '@/lib/ndis-categories';

interface CategoryBreakdownProps {
  transactions?: Array<{
    amount: number;
    category: string;
    quarter: number;
    type: string;
  }>;
  showSpending?: boolean;
  compact?: boolean;
}

const getCategoryIcon = (categoryId: string) => {
  const iconMap = {
    'core-supports': Heart,
    'capacity-building': Compass,
    'capital-supports': Wrench,
  };
  return iconMap[categoryId as keyof typeof iconMap] || Heart;
};

const getSubcategoryIcon = (subcategoryId: string) => {
  const iconMap = {
    'assistance-daily-life': Home,
    'transport': Car,
    'consumables': ShoppingCart,
    'social-community-participation': Users,
    'support-coordination': Compass,
    'improved-living-arrangements': Building,
    'increased-social-community': UserPlus,
    'finding-keeping-job': Briefcase,
    'improved-relationships': HeartHandshake,
    'improved-health-wellbeing': Activity,
    'improved-learning': GraduationCap,
    'improved-life-choices': Scale,
    'improved-daily-living': Coffee,
    'assistive-technology': Wrench,
    'home-modifications': Home,
  };
  return iconMap[subcategoryId as keyof typeof iconMap] || Heart;
};

export function CategoryBreakdown({ transactions = [], showSpending = false, compact = false }: CategoryBreakdownProps) {
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['core-supports']);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
    }).format(amount);
  };

  const calculateCategorySpending = (categoryName: string) => {
    return transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => {
        // Map transaction categories to NDIS categories
        const categoryMappings: Record<string, string> = {
          'Improved Health and Wellbeing': 'Capacity Building Supports',
          'Improved Daily Living': 'Capacity Building Supports',
          'Improved Life Choices': 'Capacity Building Supports',
          'Social and Community Participation': 'Core Supports',
        };
        
        const mappedCategory = categoryMappings[t.category] || 'Core Supports';
        return mappedCategory === categoryName ? sum + t.amount : sum;
      }, 0);
  };

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  if (compact) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            NDIS Support Categories
          </CardTitle>
          <CardDescription>
            Quick reference for your NDIS funding categories
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {NDIS_CATEGORIES.map((category) => {
              const Icon = getCategoryIcon(category.id);
              const spending = showSpending ? calculateCategorySpending(category.name) : 0;
              
              return (
                <div
                  key={category.id}
                  className="p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedCategory(category.id)}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: `${category.color}20`, color: category.color }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <h4 className="font-medium text-sm">{category.name}</h4>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                    {category.description}
                  </p>
                  <div className="flex justify-between items-center">
                    <Badge variant="outline" className="text-xs">
                      {category.subcategories.length} subcategories
                    </Badge>
                    {showSpending && spending > 0 && (
                      <span className="text-xs font-medium">{formatCurrency(spending)}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            NDIS Support Categories Guide
          </CardTitle>
          <CardDescription>
            Understand your funding categories and what supports you can access
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid grid-cols-2 w-full max-w-md">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="detailed">Detailed Guide</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {NDIS_CATEGORIES.map((category) => {
                  const Icon = getCategoryIcon(category.id);
                  const spending = showSpending ? calculateCategorySpending(category.name) : 0;
                  
                  return (
                    <Card key={category.id} className="border-l-4" style={{ borderLeftColor: category.color }}>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div 
                            className="w-10 h-10 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: `${category.color}20`, color: category.color }}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="font-medium">{category.name}</h4>
                            <Badge variant="outline" className="text-xs mt-1">
                              {category.subcategories.length} subcategories
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          {category.description}
                        </p>
                        {showSpending && spending > 0 && (
                          <div className="pt-2 border-t">
                            <div className="flex justify-between items-center">
                              <span className="text-sm font-medium">Spent:</span>
                              <span className="font-bold" style={{ color: category.color }}>
                                {formatCurrency(spending)}
                              </span>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="detailed" className="space-y-4">
              {NDIS_CATEGORIES.map((category) => {
                const Icon = getCategoryIcon(category.id);
                const isExpanded = expandedCategories.includes(category.id);
                const spending = showSpending ? calculateCategorySpending(category.name) : 0;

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
                                className="w-10 h-10 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: `${category.color}20`, color: category.color }}
                              >
                                <Icon className="h-5 w-5" />
                              </div>
                              <div>
                                <CardTitle className="text-left">{category.name}</CardTitle>
                                <CardDescription className="text-left">
                                  {category.description}
                                </CardDescription>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              {showSpending && spending > 0 && (
                                <div className="text-right">
                                  <p className="text-sm text-muted-foreground">Spent</p>
                                  <p className="font-bold" style={{ color: category.color }}>
                                    {formatCurrency(spending)}
                                  </p>
                                </div>
                              )}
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
                            {category.subcategories.map((subcategory) => {
                              const SubIcon = getSubcategoryIcon(subcategory.id);
                              
                              return (
                                <div
                                  key={subcategory.id}
                                  className="p-4 bg-muted/30 rounded-lg border-l-2"
                                  style={{ borderLeftColor: category.color }}
                                >
                                  <div className="flex items-start gap-3">
                                    <div 
                                      className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1"
                                      style={{ backgroundColor: `${category.color}15`, color: category.color }}
                                    >
                                      <SubIcon className="h-4 w-4" />
                                    </div>
                                    <div className="flex-1">
                                      <div className="flex justify-between items-start mb-2">
                                        <h5 className="font-medium">{subcategory.name}</h5>
                                        {subcategory.typicalCosts && (
                                          <Badge variant="outline" className="text-xs">
                                            {subcategory.typicalCosts}
                                          </Badge>
                                        )}
                                      </div>
                                      <p className="text-sm text-muted-foreground mb-3">
                                        {subcategory.description}
                                      </p>
                                      
                                      <div>
                                        <h6 className="text-xs font-medium text-muted-foreground mb-2">
                                          Examples of supports:
                                        </h6>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
                                          {subcategory.examples.map((example, index) => (
                                            <div key={index} className="flex items-center gap-2">
                                              <div 
                                                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                                                style={{ backgroundColor: category.color }}
                                              />
                                              <span className="text-xs text-muted-foreground">
                                                {example}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </CardContent>
                      </CollapsibleContent>
                    </Collapsible>
                  </Card>
                );
              })}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}