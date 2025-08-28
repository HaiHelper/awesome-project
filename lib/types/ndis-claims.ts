// NDIS Claim Types and Interfaces

export interface NDISClaimData {
  // Basic Provider Information
  providerName: string;
  providerABN?: string;
  isABNExempt?: boolean;
  abnExemptDocumentation?: string;
  
  // Support Details
  supportStartDate: string;
  supportEndDate: string;
  supportCategory: string;
  supportDescription: string;
  
  // Support Quantity & Pricing
  supportAmount: number; // hours or quantity
  supportUnit: 'hours' | 'units' | 'days' | 'sessions';
  supportPricePerUnit: number;
  totalAmountPaid: number;
  
  // Participant Information
  participantName: string;
  participantNDISNumber?: string;
  
  // Invoice/Receipt Information
  invoiceNumber?: string;
  invoiceDate: string;
  receiptNumber?: string;
  
  // Payroll Information (for self-employed staff)
  hasPayrollRecords?: boolean;
  payrollRecords?: PayrollRecord[];
  
  // Additional Fields
  gstAmount?: number;
  gstIncluded?: boolean;
  isGSTRegistered?: boolean;
  
  // Internal tracking
  extractionConfidence?: number;
  requiresManualReview?: boolean;
  validationErrors?: string[];
}

export interface PayrollRecord {
  staffName: string;
  workDate: string;
  hoursWorked: number;
  hourlyRate: number;
  totalPaid: number;
  payrollDocumentUrl?: string;
}

export interface NDISClaimValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  missingFields: string[];
  confidenceScore: number;
}

export interface NDISClaimSubmission {
  id: string;
  claimData: NDISClaimData;
  submissionDate: string;
  status: 'draft' | 'validated' | 'submitted' | 'approved' | 'rejected';
  submissionReference?: string;
  ndisResponse?: any;
  validationResult: NDISClaimValidation;
}

// NDIS Support Categories - updated with official categories
export const NDIS_SUPPORT_CATEGORIES = [
  // Core Supports
  'Assistance with Daily Living',
  'Transport',
  'Consumables',
  
  // Capacity Building
  'Support Coordination',
  'Improved Living Arrangements',
  'Increased Social and Community Participation',
  'Finding and Keeping a Job',
  'Improved Relationships',
  'Improved Health and Wellbeing',
  'Improved Learning',
  'Improved Life Choices',
  
  // Capital Supports
  'Assistive Technology',
  'Home Modifications'
] as const;

export type NDISSupportCategory = typeof NDIS_SUPPORT_CATEGORIES[number];

// Support units for different types of services
export const SUPPORT_UNITS = {
  'hours': 'Hours',
  'units': 'Units',
  'days': 'Days',
  'sessions': 'Sessions',
  'items': 'Items',
  'kilometres': 'Kilometres'
} as const;

export type SupportUnit = keyof typeof SUPPORT_UNITS;

// Common validation rules for NDIS claims
export const VALIDATION_RULES = {
  requiredFields: [
    'providerName',
    'supportStartDate',
    'supportEndDate', 
    'supportCategory',
    'supportDescription',
    'supportAmount',
    'supportPricePerUnit',
    'totalAmountPaid',
    'participantName',
    'invoiceDate'
  ],
  abnRequired: true,
  maxDescriptionLength: 500,
  maxSupportAmount: 10000, // per claim
  dateFormat: 'YYYY-MM-DD',
  currencyPrecision: 2
};
