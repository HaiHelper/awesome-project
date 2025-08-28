import { NDISClaimData } from '@/lib/types/ndis-claims';

export interface Invoice {
  id: string;
  fileName: string;
  fileUrl: string;
  uploadedAt: string;
  status: 'pending' | 'processed' | 'validated' | 'submitted' | 'exported' | 'error';
  extractedData?: NDISClaimData;
  fileType: 'pdf' | 'image';
  fileSize: number;
  claimSubmission?: any;
  submissionReference?: string;
}

export interface BudgetImpactAnalysis {
  categorySpending: Record<string, {
    totalSpent: number;
    allocated: number;
    remaining: number;
    utilizationRate: number;
    invoiceCount: number;
  }>;
  quarterlyBreakdown: Record<string, {
    q1: number;
    q2: number;
    q3: number;
    q4: number;
  }>;
  providerSummary: Record<string, {
    totalPaid: number;
    invoiceCount: number;
    categories: string[];
    avgAmount: number;
  }>;
  totalUtilization: {
    totalBudget: number;
    totalSpent: number;
    utilizationRate: number;
    remainingBudget: number;
  };
}

/**
 * Maps NDIS support categories to budget categories
 */
const CATEGORY_MAPPING: Record<string, string> = {
  'Improved Health and Wellbeing': 'assistance-daily-life',
  'Support Coordination': 'support-coordination',
  'Assistance with Daily Living': 'assistance-daily-life',
  'Transport': 'transport',
  'Consumables': 'consumables',
  'Improved Living Arrangements': 'improved-living',
  'Increased Social and Community Participation': 'social-community',
  'Finding and Keeping a Job': 'employment',
  'Improved Relationships': 'relationships',
  'Improved Learning': 'learning',
  'Improved Life Choices': 'life-choices',
  'Assistive Technology': 'assistive-technology',
  'Home Modifications': 'home-modifications'
};

/**
 * Analyzes budget impact from processed invoices
 */
export function analyzeBudgetImpact(invoices: Invoice[], budgetAllocations?: Record<string, number>): BudgetImpactAnalysis {
  const processedInvoices = invoices.filter(inv => 
    inv.extractedData && (inv.status === 'processed' || inv.status === 'validated' || inv.status === 'submitted')
  );

  // Default budget allocations if none provided
  const defaultAllocations = {
    'assistance-daily-life': 25000,
    'transport': 8000,
    'support-coordination': 3000,
    'consumables': 2000,
    'social-community': 5000,
    'assistive-technology': 10000,
    'home-modifications': 15000,
    'other': 5000
  };

  const allocations = budgetAllocations || defaultAllocations;

  // Initialize category spending
  const categorySpending: Record<string, any> = {};
  Object.keys(allocations).forEach(category => {
    const allocation = allocations[category as keyof typeof allocations] || 0;
    categorySpending[category] = {
      totalSpent: 0,
      allocated: allocation,
      remaining: allocation,
      utilizationRate: 0,
      invoiceCount: 0
    };
  });

  // Initialize quarterly breakdown
  const quarterlyBreakdown: Record<string, any> = {};
  Object.keys(allocations).forEach(category => {
    quarterlyBreakdown[category] = { q1: 0, q2: 0, q3: 0, q4: 0 };
  });

  // Initialize provider summary
  const providerSummary: Record<string, any> = {};

  // Process each invoice
  processedInvoices.forEach(invoice => {
    const data = invoice.extractedData!;
    const amount = data.totalAmountPaid;
    const category = CATEGORY_MAPPING[data.supportCategory] || 'other';
    const provider = data.providerName;

    // Update category spending
    if (categorySpending[category]) {
      categorySpending[category].totalSpent += amount;
      categorySpending[category].invoiceCount += 1;
      categorySpending[category].remaining = categorySpending[category].allocated - categorySpending[category].totalSpent;
      categorySpending[category].utilizationRate = Math.round(
        (categorySpending[category].totalSpent / categorySpending[category].allocated) * 100
      );
    }

    // Update quarterly breakdown
    const supportDate = new Date(data.supportStartDate);
    const quarter = Math.ceil((supportDate.getMonth() + 1) / 3);
    const quarterKey = `q${quarter}` as keyof typeof quarterlyBreakdown[string];
    
    if (quarterlyBreakdown[category]) {
      quarterlyBreakdown[category][quarterKey] += amount;
    }

    // Update provider summary
    if (!providerSummary[provider]) {
      providerSummary[provider] = {
        totalPaid: 0,
        invoiceCount: 0,
        categories: [],
        avgAmount: 0
      };
    }
    
    providerSummary[provider].totalPaid += amount;
    providerSummary[provider].invoiceCount += 1;
    
    if (!providerSummary[provider].categories.includes(data.supportCategory)) {
      providerSummary[provider].categories.push(data.supportCategory);
    }
    
    providerSummary[provider].avgAmount = Math.round(
      providerSummary[provider].totalPaid / providerSummary[provider].invoiceCount * 100
    ) / 100;
  });

  // Calculate total utilization
  const totalBudget = Object.values(allocations).reduce((sum, amount) => sum + amount, 0);
  const totalSpent = Object.values(categorySpending).reduce((sum, cat) => sum + cat.totalSpent, 0);
  const totalUtilization = {
    totalBudget,
    totalSpent: Math.round(totalSpent * 100) / 100,
    utilizationRate: Math.round((totalSpent / totalBudget) * 100),
    remainingBudget: Math.round((totalBudget - totalSpent) * 100) / 100
  };

  return {
    categorySpending,
    quarterlyBreakdown,
    providerSummary,
    totalUtilization
  };
}

/**
 * Generates CSV data for invoice audit export
 */
export function generateAuditCSV(invoices: Invoice[], budgetAnalysis: BudgetImpactAnalysis): string {
  const processedInvoices = invoices.filter(inv => inv.extractedData);
  
  // CSV Headers
  const headers = [
    'Invoice ID',
    'File Name',
    'Upload Date',
    'Status',
    'Provider Name',
    'Provider ABN',
    'Support Category',
    'Support Description',
    'Support Start Date',
    'Support End Date',
    'Support Amount',
    'Support Unit',
    'Price Per Unit',
    'Total Amount',
    'GST Amount',
    'Invoice Number',
    'Invoice Date',
    'Participant Name',
    'NDIS Number',
    'Submission Reference',
    'Budget Category',
    'Extraction Confidence',
    'Manual Review Required'
  ].join(',');

  // CSV Rows
  const rows = processedInvoices.map(invoice => {
    const data = invoice.extractedData!;
    const budgetCategory = CATEGORY_MAPPING[data.supportCategory] || 'other';
    
    return [
      invoice.id,
      `"${invoice.fileName}"`,
      new Date(invoice.uploadedAt).toLocaleDateString('en-AU'),
      invoice.status,
      `"${data.providerName}"`,
      data.providerABN || '',
      `"${data.supportCategory}"`,
      `"${data.supportDescription}"`,
      data.supportStartDate,
      data.supportEndDate,
      data.supportAmount,
      data.supportUnit,
      data.supportPricePerUnit,
      data.totalAmountPaid,
      data.gstAmount || 0,
      data.invoiceNumber || '',
      data.invoiceDate,
      `"${data.participantName}"`,
      data.participantNDISNumber || '',
      invoice.submissionReference || '',
      budgetCategory,
      data.extractionConfidence || 0,
      data.requiresManualReview ? 'Yes' : 'No'
    ].join(',');
  });

  return [headers, ...rows].join('\n');
}

/**
 * Generates budget summary CSV
 */
export function generateBudgetSummaryCSV(budgetAnalysis: BudgetImpactAnalysis): string {
  const headers = [
    'Category',
    'Allocated Budget',
    'Total Spent',
    'Remaining Budget',
    'Utilization Rate (%)',
    'Invoice Count',
    'Q1 Spending',
    'Q2 Spending',
    'Q3 Spending',
    'Q4 Spending'
  ].join(',');

  const rows = Object.entries(budgetAnalysis.categorySpending).map(([category, data]) => {
    const quarterly = budgetAnalysis.quarterlyBreakdown[category];
    return [
      category,
      data.allocated,
      data.totalSpent,
      data.remaining,
      data.utilizationRate,
      data.invoiceCount,
      quarterly.q1,
      quarterly.q2,
      quarterly.q3,
      quarterly.q4
    ].join(',');
  });

  return [headers, ...rows].join('\n');
}

/**
 * Generates provider summary CSV
 */
export function generateProviderSummaryCSV(budgetAnalysis: BudgetImpactAnalysis): string {
  const headers = [
    'Provider Name',
    'Total Paid',
    'Invoice Count',
    'Average Amount',
    'Categories Serviced'
  ].join(',');

  const rows = Object.entries(budgetAnalysis.providerSummary).map(([provider, data]) => [
    `"${provider}"`,
    data.totalPaid,
    data.invoiceCount,
    data.avgAmount,
    `"${data.categories.join('; ')}"`
  ].join(','));

  return [headers, ...rows].join('\n');
}

/**
 * Generates comprehensive Excel-style export data
 */
export function generateComprehensiveExport(invoices: Invoice[], budgetAnalysis: BudgetImpactAnalysis) {
  return {
    summary: {
      exportDate: new Date().toISOString(),
      totalInvoices: invoices.length,
      processedInvoices: invoices.filter(inv => inv.extractedData).length,
      totalValue: budgetAnalysis.totalUtilization.totalSpent,
      budgetUtilization: budgetAnalysis.totalUtilization.utilizationRate
    },
    auditData: generateAuditCSV(invoices, budgetAnalysis),
    budgetSummary: generateBudgetSummaryCSV(budgetAnalysis),
    providerSummary: generateProviderSummaryCSV(budgetAnalysis),
    analysis: budgetAnalysis
  };
}

/**
 * Downloads CSV file
 */
export function downloadCSV(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Downloads comprehensive export as ZIP (simulated)
 */
export function downloadComprehensiveExport(invoices: Invoice[], budgetAnalysis: BudgetImpactAnalysis) {
  const exportData = generateComprehensiveExport(invoices, budgetAnalysis);
  const timestamp = new Date().toISOString().split('T')[0];

  // Download individual CSV files
  downloadCSV(exportData.auditData, `ndis-audit-report-${timestamp}.csv`);
  downloadCSV(exportData.budgetSummary, `budget-summary-${timestamp}.csv`);
  downloadCSV(exportData.providerSummary, `provider-summary-${timestamp}.csv`);

  // Download summary JSON
  const summaryBlob = new Blob([JSON.stringify(exportData.summary, null, 2)], { type: 'application/json' });
  const summaryUrl = URL.createObjectURL(summaryBlob);
  const summaryLink = document.createElement('a');
  summaryLink.href = summaryUrl;
  summaryLink.download = `export-summary-${timestamp}.json`;
  summaryLink.click();
  URL.revokeObjectURL(summaryUrl);

  return exportData;
}
