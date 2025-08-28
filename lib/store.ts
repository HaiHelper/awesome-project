import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { calculateNDISQuarters, NDISPlanQuarters } from './utils/ndis-plan-dates';
import { mockActiveBudget, mockTransactions, mockGoals } from './mock-data';

interface AccessibilitySettings {
  highContrast: boolean;
  reducedMotion: boolean;
  textScale: number;
  screenReader: boolean;
}

interface NotificationSettings {
  quarterlyRollover: boolean;
  lowFundsWarning: boolean;
  goalReminders: boolean;
  emailNotifications: boolean;
}

interface User {
  id: string;
  name: string;
  email: string;
}

interface Budget {
  id: string;
  name: string;
  annualAllocation: number;
  quarterlyAllocations: number[];
  currentQuarter: number;
  planYear: number;
  planStartDate: string; // NDIS plan start date (ISO string)
  planEndDate: string;   // NDIS plan end date (ISO string)
  quarterlyPeriods: NDISPlanQuarters;
}

interface Transaction {
  id: string;
  budgetId: string;
  date: string;
  amount: number;
  description: string;
  category: string;
  quarter: number;
  type: 'expense' | 'rollover' | 'allocation';
}

interface Goal {
  id: string;
  title: string;
  description?: string;
  milestones: Array<{
    id: string;
    title: string;
    completed: boolean;
    dueDate?: string;
  }>;
  status: 'active' | 'completed' | 'paused';
  targetDate?: string;
  progress: number;
}

interface AppState {
  // User & Auth
  user: User | null;
  setUser: (user: User | null) => void;
  
  // Settings
  accessibilitySettings: AccessibilitySettings;
  notificationSettings: NotificationSettings;
  updateAccessibilitySettings: (settings: Partial<AccessibilitySettings>) => void;
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => void;
  
  // Budget Data
  budgets: Budget[];
  activeBudget: Budget | null;
  transactions: Transaction[];
  setBudgets: (budgets: Budget[]) => void;
  setActiveBudget: (budget: Budget | null) => void;
  setTransactions: (transactions: Transaction[]) => void;
  addTransaction: (transaction: Transaction) => void;
  updatePlanDates: (startDate: string, endDate: string) => void;
  
  // Goals
  goals: Goal[];
  setGoals: (goals: Goal[]) => void;
  addGoal: (goal: Goal) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  
  // UI State
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  
  // Chat State
  chatMessages: Array<{
    id: string;
    content: string;
    isUser: boolean;
    timestamp: string;
    citations?: Array<{
      title: string;
      url: string;
      snippet: string;
    }>;
  }>;
  addChatMessage: (message: Omit<AppState['chatMessages'][0], 'id' | 'timestamp'>) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // User & Auth
      user: null,
      setUser: (user) => set({ user }),
      
      // Settings
      accessibilitySettings: {
        highContrast: false,
        reducedMotion: false,
        textScale: 1,
        screenReader: false,
      },
      notificationSettings: {
        quarterlyRollover: true,
        lowFundsWarning: true,
        goalReminders: true,
        emailNotifications: false,
      },
      updateAccessibilitySettings: (settings) =>
        set((state) => ({
          accessibilitySettings: { ...state.accessibilitySettings, ...settings },
        })),
      updateNotificationSettings: (settings) =>
        set((state) => ({
          notificationSettings: { ...state.notificationSettings, ...settings },
        })),
      
      // Budget Data
      budgets: [mockActiveBudget],
      activeBudget: mockActiveBudget,
      transactions: mockTransactions,
      setBudgets: (budgets) => set({ budgets }),
      setActiveBudget: (activeBudget) => set({ activeBudget }),
      setTransactions: (transactions) => set({ transactions }),
      addTransaction: (transaction) =>
        set((state) => ({
          transactions: [...state.transactions, transaction],
        })),
      updatePlanDates: (startDate, endDate) =>
        set((state) => {
          if (!state.activeBudget) return state;
          
          const quarterlyPeriods = calculateNDISQuarters(startDate, endDate);
          return {
            activeBudget: {
              ...state.activeBudget,
              planStartDate: startDate,
              planEndDate: endDate,
              quarterlyPeriods
            }
          };
        }),
      
      // Goals
      goals: mockGoals,
      setGoals: (goals) => set({ goals }),
      addGoal: (goal) =>
        set((state) => ({
          goals: [...state.goals, goal],
        })),
      updateGoal: (id, updates) =>
        set((state) => ({
          goals: state.goals.map((goal) =>
            goal.id === id ? { ...goal, ...updates } : goal
          ),
        })),
      
      // UI State
      sidebarCollapsed: false,
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      
      // Chat State
      chatMessages: [],
      addChatMessage: (message) =>
        set((state) => ({
          chatMessages: [
            ...state.chatMessages,
            {
              ...message,
              id: Date.now().toString(),
              timestamp: new Date().toISOString(),
            },
          ],
        })),
    }),
    {
      name: 'hai-helper-storage',
      partialize: (state) => ({
        accessibilitySettings: state.accessibilitySettings,
        notificationSettings: state.notificationSettings,
        sidebarCollapsed: state.sidebarCollapsed,
        user: state.user,
      }),
    }
  )
);