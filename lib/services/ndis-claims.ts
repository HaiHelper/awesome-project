import { 
  NDISClaimData, 
  NDISClaimValidation, 
  NDISClaimSubmission,
  VALIDATION_RULES,
  NDIS_SUPPORT_CATEGORIES 
} from '@/lib/types/ndis-claims';

/**
 * Validates NDIS claim data for completeness and accuracy
 */
export function validateNDISClaim(claimData: Partial<NDISClaimData>): NDISClaimValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  const missingFields: string[] = [];
  
  // Check required fields
  VALIDATION_RULES.requiredFields.forEach(field => {
    if (!claimData[field as keyof NDISClaimData]) {
      missingFields.push(field);
      errors.push(`${field.replace(/([A-Z])/g, ' $1').toLowerCase()} is required`);
    }
  });
  
  // Validate ABN requirement
  if (!claimData.providerABN && !claimData.isABNExempt) {
    errors.push('Provider ABN is required unless exempt');
  }
  
  if (claimData.isABNExempt && !claimData.abnExemptDocumentation) {
    warnings.push('ABN exemption documentation should be provided');
  }
  
  // Validate dates
  if (claimData.supportStartDate && claimData.supportEndDate) {
    const startDate = new Date(claimData.supportStartDate);
    const endDate = new Date(claimData.supportEndDate);
    
    if (startDate > endDate) {
      errors.push('Support start date cannot be after end date');
    }
    
    if (endDate > new Date()) {
      warnings.push('Support end date is in the future');
    }
  }
  
  // Validate support category
  if (claimData.supportCategory && !NDIS_SUPPORT_CATEGORIES.includes(claimData.supportCategory as any)) {
    errors.push('Invalid support category');
  }
  
  // Validate amounts
  if (claimData.supportAmount && claimData.supportPricePerUnit) {
    const calculatedTotal = claimData.supportAmount * claimData.supportPricePerUnit;
    if (claimData.totalAmountPaid && Math.abs(calculatedTotal - claimData.totalAmountPaid) > 0.01) {
      warnings.push('Total amount paid does not match calculated amount (quantity × price per unit)');
    }
  }
  
  if (claimData.supportAmount && claimData.supportAmount > VALIDATION_RULES.maxSupportAmount) {
    warnings.push(`Support amount (${claimData.supportAmount}) exceeds typical maximum`);
  }
  
  // Validate description length
  if (claimData.supportDescription && claimData.supportDescription.length > VALIDATION_RULES.maxDescriptionLength) {
    errors.push(`Support description exceeds ${VALIDATION_RULES.maxDescriptionLength} characters`);
  }
  
  // Calculate confidence score
  const totalChecks = VALIDATION_RULES.requiredFields.length + 5; // Additional validation checks
  const passedChecks = totalChecks - errors.length;
  const confidenceScore = Math.round((passedChecks / totalChecks) * 100);
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    missingFields,
    confidenceScore
  };
}

/**
 * Generates NDIS claim submission data
 */
export function generateNDISClaim(claimData: NDISClaimData): NDISClaimSubmission {
  const validationResult = validateNDISClaim(claimData);
  
  return {
    id: generateClaimId(),
    claimData,
    submissionDate: new Date().toISOString(),
    status: validationResult.isValid ? 'validated' : 'draft',
    validationResult
  };
}

/**
 * Formats claim data for NDIS API submission
 */
export function formatForNDISAPI(claim: NDISClaimSubmission) {
  const { claimData } = claim;
  
  return {
    // NDIS API format (this would match actual NDIS API structure)
    paymentRequest: {
      provider: {
        name: claimData.providerName,
        abn: claimData.providerABN,
        abnExempt: claimData.isABNExempt,
        gstRegistered: claimData.isGSTRegistered
      },
      participant: {
        name: claimData.participantName,
        ndisNumber: claimData.participantNDISNumber
      },
      support: {
        category: claimData.supportCategory,
        description: claimData.supportDescription,
        startDate: claimData.supportStartDate,
        endDate: claimData.supportEndDate,
        quantity: claimData.supportAmount,
        unit: claimData.supportUnit,
        unitPrice: claimData.supportPricePerUnit,
        totalAmount: claimData.totalAmountPaid,
        gstAmount: claimData.gstAmount
      },
      invoice: {
        number: claimData.invoiceNumber,
        date: claimData.invoiceDate,
        receiptNumber: claimData.receiptNumber
      },
      payrollRecords: claimData.payrollRecords || []
    },
    metadata: {
      submissionId: claim.id,
      submissionDate: claim.submissionDate,
      validationScore: claim.validationResult.confidenceScore
    }
  };
}

/**
 * Simulates NDIS API submission (for development)
 */
export async function submitToNDISAPI(claim: NDISClaimSubmission): Promise<{
  success: boolean;
  reference?: string;
  errors?: string[];
}> {
  // This would be replaced with actual NDIS API integration
  await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API delay
  
  if (!claim.validationResult.isValid) {
    return {
      success: false,
      errors: claim.validationResult.errors
    };
  }
  
  // Simulate success/failure based on confidence score
  const success = claim.validationResult.confidenceScore >= 85;
  
  return {
    success,
    reference: success ? `NDIS-${Date.now()}` : undefined,
    errors: success ? undefined : ['Claim requires manual review by NDIS']
  };
}

/**
 * Enhanced invoice data extraction simulation
 */
export function simulateInvoiceExtraction(
  fileName: string, 
  fileType: 'pdf' | 'image'
): Promise<Partial<NDISClaimData>> {
  return new Promise((resolve) => {
    // Simulate AI processing delay
    setTimeout(() => {
      // Generate realistic mock data based on file name
      const mockData: Partial<NDISClaimData> = {
        providerName: generateMockProviderName(fileName),
        providerABN: generateMockABN(),
        supportStartDate: generateMockDate(-7),
        supportEndDate: generateMockDate(-1),
        supportCategory: getRandomSupportCategory(),
        supportDescription: generateMockDescription(fileName),
        supportAmount: Math.round(Math.random() * 10 + 1), // 1-10 hours
        supportUnit: 'hours',
        supportPricePerUnit: Math.round((Math.random() * 100 + 50) * 100) / 100, // $50-150
        participantName: 'Sarah Johnson',
        invoiceNumber: `INV-${Math.random().toString().substr(2, 8)}`,
        invoiceDate: generateMockDate(-3),
        isGSTRegistered: Math.random() > 0.3,
        extractionConfidence: Math.round(Math.random() * 30 + 70), // 70-100%
        requiresManualReview: Math.random() < 0.2 // 20% chance
      };
      
      // Calculate total amount
      if (mockData.supportAmount && mockData.supportPricePerUnit) {
        mockData.totalAmountPaid = Math.round(
          mockData.supportAmount * mockData.supportPricePerUnit * 100
        ) / 100;
        
        if (mockData.isGSTRegistered) {
          mockData.gstAmount = Math.round(mockData.totalAmountPaid * 0.1 * 100) / 100;
          mockData.gstIncluded = true;
        }
      }
      
      resolve(mockData);
    }, Math.random() * 3000 + 2000); // 2-5 second delay
  });
}

// Helper functions
function generateClaimId(): string {
  return `CLAIM-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function generateMockProviderName(fileName: string): string {
  const providers = [
    'Melbourne Support Services',
    'Inclusive Care Provider',
    'Community Living Solutions',
    'Independence Support Co',
    'Allied Health Professionals',
    'Disability Support Network',
    'Therapeutic Services Group',
    'Personal Care Assistance'
  ];
  
  // Try to match provider name to file content
  if (fileName.toLowerCase().includes('physio')) return 'Melbourne Physiotherapy Clinic';
  if (fileName.toLowerCase().includes('transport')) return 'Accessible Transport Services';
  if (fileName.toLowerCase().includes('support')) return 'Community Support Services';
  
  return providers[Math.floor(Math.random() * providers.length)];
}

function generateMockABN(): string {
  return `${Math.floor(Math.random() * 90 + 10)} ${Math.floor(Math.random() * 900 + 100)} ${Math.floor(Math.random() * 900 + 100)} ${Math.floor(Math.random() * 900 + 100)}`;
}

function generateMockDate(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
}

function getRandomSupportCategory(): string {
  return NDIS_SUPPORT_CATEGORIES[Math.floor(Math.random() * NDIS_SUPPORT_CATEGORIES.length)];
}

function generateMockDescription(fileName: string): string {
  const descriptions = [
    'Personal care assistance and daily living support',
    'Transport to medical appointments and community activities',
    'Physiotherapy session for mobility improvement',
    'Support coordination and plan management',
    'Therapeutic intervention and assessment',
    'Community participation activities',
    'Household task assistance',
    'Social skills development program'
  ];
  
  if (fileName.toLowerCase().includes('physio')) {
    return 'Physiotherapy assessment and treatment session for mobility improvement';
  }
  if (fileName.toLowerCase().includes('transport')) {
    return 'Transport assistance to medical appointments and community activities';
  }
  
  return descriptions[Math.floor(Math.random() * descriptions.length)];
}
