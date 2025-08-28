import { calculateNDISQuarters } from './utils/ndis-plan-dates';

// Mock NDIS budget with sample plan dates
export const mockActiveBudget = {
  id: '1',
  name: 'Sarah Johnson - NDIS Plan 2024',
  annualAllocation: 85000,
  quarterlyAllocations: [22000, 21000, 22000, 20000], // Will be recalculated based on plan dates
  currentQuarter: 1,
  planYear: 2024,
  planStartDate: '2024-07-01T00:00:00Z', // July 1st 2024
  planEndDate: '2025-06-30T23:59:59Z',   // June 30th 2025
  quarterlyPeriods: calculateNDISQuarters('2024-07-01T00:00:00Z', '2025-06-30T23:59:59Z')
};

// Sample transactions aligned with plan quarters
export const mockTransactions = [
  {
    id: '1',
    budgetId: '1',
    date: '2024-07-15T10:30:00Z', // Q1
    amount: -1500,
    description: 'Personal Care Services',
    category: 'Core Supports',
    quarter: 1,
    type: 'expense' as const
  },
  {
    id: '2',
    budgetId: '1',
    date: '2024-08-20T14:15:00Z', // Q1
    amount: -850,
    description: 'Physiotherapy Session',
    category: 'Capacity Building',
    quarter: 1,
    type: 'expense' as const
  },
  {
    id: '3',
    budgetId: '1',
    date: '2024-09-10T09:45:00Z', // Q1
    amount: -200,
    description: 'Transport to appointments',
    category: 'Core Supports', 
    quarter: 1,
    type: 'expense' as const
  }
];

// Sample goals aligned with plan period
export const mockGoals = [
  {
    id: '1',
    title: 'Improve Independent Living Skills',
    description: 'Build confidence in daily living activities through structured support',
    milestones: [
      {
        id: '1',
        title: 'Complete cooking skills assessment',
        completed: true,
        dueDate: '2024-08-15T00:00:00Z'
      },
      {
        id: '2', 
        title: 'Practice meal planning weekly',
        completed: false,
        dueDate: '2024-10-01T00:00:00Z'
      },
      {
        id: '3',
        title: 'Prepare 3 meals independently per week',
        completed: false,
        dueDate: '2024-12-15T00:00:00Z'
      }
    ],
    status: 'active' as const,
    targetDate: '2025-03-31T00:00:00Z',
    progress: 35
  },
  {
    id: '2',
    title: 'Increase Community Participation',
    description: 'Engage in regular community activities and build social connections',
    milestones: [
      {
        id: '4',
        title: 'Join local community group',
        completed: false,
        dueDate: '2024-09-30T00:00:00Z'
      },
      {
        id: '5',
        title: 'Attend 2 social activities per month',
        completed: false,
        dueDate: '2024-11-30T00:00:00Z'
      }
    ],
    status: 'active' as const,
    targetDate: '2025-06-30T00:00:00Z',
    progress: 15
  }
];
