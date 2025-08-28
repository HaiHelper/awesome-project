import { v4 as uuidv4 } from 'uuid';

export function seedDemoData() {
  const currentYear = new Date().getFullYear();
  const currentDate = new Date();
  const currentQuarter = Math.ceil((currentDate.getMonth() + 1) / 3);
  
  // Demo budget with quarterly allocations
  const budget = {
    id: uuidv4(),
    userId: 'demo-user',
    name: 'NDIS Plan 2024-2025',
    annualAllocation: 48000, // $48,000 annual allocation
    quarterlyAllocations: [12000, 12000, 12000, 12000], // Equal quarterly splits
    currentQuarter: Math.min(currentQuarter, 4),
    planYear: currentYear,
  };

  // Demo transactions showing spending patterns and rollover
  const transactions = [
    // Q1 transactions (underspend for rollover demo)
    {
      id: uuidv4(),
      budgetId: budget.id,
      date: `${currentYear}-01-15`,
      amount: 2500,
      description: 'Physiotherapy sessions',
      category: 'Capacity Building - Improved Health and Wellbeing',
      quarter: 1,
      type: 'expense' as const,
    },
    {
      id: uuidv4(),
      budgetId: budget.id,
      date: `${currentYear}-02-08`,
      amount: 1800,
      description: 'Occupational therapy',
      category: 'Capacity Building - Improved Health and Wellbeing',
      quarter: 1,
      type: 'expense' as const,
    },
    {
      id: uuidv4(),
      budgetId: budget.id,
      date: `${currentYear}-03-12`,
      amount: 3200,
      description: 'Mobility equipment',
      category: 'Capital - Assistive Technology',
      quarter: 1,
      type: 'expense' as const,
    },
    {
      id: uuidv4(),
      budgetId: budget.id,
      date: `${currentYear}-03-25`,
      amount: 1650,
      description: 'Support coordination',
      category: 'Capacity Building - Support Coordination',
      quarter: 1,
      type: 'expense' as const,
    },
    
    // Q2 transactions (if current quarter is 2 or higher)
    ...(currentQuarter >= 2 ? [
      {
        id: uuidv4(),
        budgetId: budget.id,
        date: `${currentYear}-04-10`,
        amount: 2800,
        description: 'Plan management services',
        category: 'Capacity Building - Support Coordination',
        quarter: 2,
        type: 'expense' as const,
      },
      {
        id: uuidv4(),
        budgetId: budget.id,
        date: `${currentYear}-05-05`,
        amount: 4200,
        description: 'Personal care support',
        category: 'Core - Assistance with Daily Life',
        quarter: 2,
        type: 'expense' as const,
      },
      {
        id: uuidv4(),
        budgetId: budget.id,
        date: `${currentYear}-06-18`,
        amount: 1950,
        description: 'Speech therapy',
        category: 'Capacity Building - Improved Health and Wellbeing',
        quarter: 2,
        type: 'expense' as const,
      },
    ] : []),
    
    // Q3 transactions (if current quarter is 3 or higher)
    ...(currentQuarter >= 3 ? [
      {
        id: uuidv4(),
        budgetId: budget.id,
        date: `${currentYear}-07-08`,
        amount: 3600,
        description: 'Community participation',
        category: 'Core - Social and Community Participation',
        quarter: 3,
        type: 'expense' as const,
      },
      {
        id: uuidv4(),
        budgetId: budget.id,
        date: `${currentYear}-08-15`,
        amount: 2200,
        description: 'Transport assistance',
        category: 'Core - Transport',
        quarter: 3,
        type: 'expense' as const,
      },
    ] : []),
    
    // Current quarter transactions (recent spending)
    {
      id: uuidv4(),
      budgetId: budget.id,
      date: new Date().toISOString().split('T')[0],
      amount: 850,
      description: 'Weekly support services',
      category: 'Core - Assistance with Daily Life',
      quarter: currentQuarter,
      type: 'expense' as const,
    },
    {
      id: uuidv4(),
      budgetId: budget.id,
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      amount: 1200,
      description: 'Exercise physiology',
      category: 'Capacity Building - Improved Health and Wellbeing',
      quarter: currentQuarter,
      type: 'expense' as const,
    },
  ];

  // Demo goals for the goals page
  const goals = [
    {
      id: uuidv4(),
      title: 'Improve independence with daily tasks',
      description: 'Work towards completing morning routine independently',
      milestones: [
        { id: uuidv4(), title: 'Complete teeth brushing independently', completed: true },
        { id: uuidv4(), title: 'Prepare simple breakfast', completed: true },
        { id: uuidv4(), title: 'Manage medication schedule', completed: false },
        { id: uuidv4(), title: 'Complete full morning routine', completed: false },
      ],
      status: 'active' as const,
      targetDate: `${currentYear}-12-31`,
      progress: 50,
    },
    {
      id: uuidv4(),
      title: 'Increase community participation',
      description: 'Engage more actively in community activities and social groups',
      milestones: [
        { id: uuidv4(), title: 'Join local support group', completed: true },
        { id: uuidv4(), title: 'Attend weekly community center activities', completed: false },
        { id: uuidv4(), title: 'Volunteer at local charity', completed: false },
      ],
      status: 'active' as const,
      targetDate: `${currentYear + 1}-06-30`,
      progress: 33,
    },
    {
      id: uuidv4(),
      title: 'Enhance mobility and fitness',
      description: 'Improve physical strength and mobility through structured exercise',
      milestones: [
        { id: uuidv4(), title: 'Complete mobility assessment', completed: true },
        { id: uuidv4(), title: 'Start physiotherapy program', completed: true },
        { id: uuidv4(), title: 'Walk 500m without assistance', completed: false },
        { id: uuidv4(), title: 'Join community fitness group', completed: false },
      ],
      status: 'active' as const,
      targetDate: `${currentYear + 1}-03-31`,
      progress: 50,
    },
  ];

  return {
    budgets: [budget],
    transactions,
    goals,
  };
}