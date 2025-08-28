import { differenceInDays, addDays, format } from 'date-fns';

export interface PlanPeriod {
  start: string;
  end: string;
  label: string;
  daysInPeriod: number;
}

export interface NDISPlanQuarters {
  q1: PlanPeriod;
  q2: PlanPeriod;
  q3: PlanPeriod;
  q4: PlanPeriod;
}

/**
 * Calculate NDIS plan quarters based on custom start and end dates
 * Splits the plan period into 4 equal quarters by days
 */
export function calculateNDISQuarters(
  planStartDate: string,
  planEndDate: string
): NDISPlanQuarters {
  const startDate = new Date(planStartDate);
  const endDate = new Date(planEndDate);
  
  // Calculate total days in the plan
  const totalDays = differenceInDays(endDate, startDate) + 1; // +1 to include end date
  const daysPerQuarter = Math.floor(totalDays / 4);
  const remainderDays = totalDays % 4;
  
  const quarters: NDISPlanQuarters = {
    q1: {
      start: startDate.toISOString(),
      end: addDays(startDate, daysPerQuarter - 1 + (remainderDays > 0 ? 1 : 0)).toISOString(),
      label: 'Quarter 1',
      daysInPeriod: daysPerQuarter + (remainderDays > 0 ? 1 : 0)
    },
    q2: {
      start: '',
      end: '',
      label: 'Quarter 2',
      daysInPeriod: daysPerQuarter + (remainderDays > 1 ? 1 : 0)
    },
    q3: {
      start: '',
      end: '',
      label: 'Quarter 3',
      daysInPeriod: daysPerQuarter + (remainderDays > 2 ? 1 : 0)
    },
    q4: {
      start: '',
      end: '',
      label: 'Quarter 4',
      daysInPeriod: daysPerQuarter
    }
  };
  
  // Calculate Q2 start/end
  const q2Start = addDays(new Date(quarters.q1.end), 1);
  quarters.q2.start = q2Start.toISOString();
  quarters.q2.end = addDays(q2Start, quarters.q2.daysInPeriod - 1).toISOString();
  
  // Calculate Q3 start/end
  const q3Start = addDays(new Date(quarters.q2.end), 1);
  quarters.q3.start = q3Start.toISOString();
  quarters.q3.end = addDays(q3Start, quarters.q3.daysInPeriod - 1).toISOString();
  
  // Calculate Q4 start/end
  const q4Start = addDays(new Date(quarters.q3.end), 1);
  quarters.q4.start = q4Start.toISOString();
  quarters.q4.end = endDate.toISOString(); // Use original end date to ensure accuracy
  
  return quarters;
}

/**
 * Determine which quarter a given date falls into based on NDIS plan quarters
 */
export function getCurrentQuarter(
  currentDate: string,
  quarters: NDISPlanQuarters
): number {
  const date = new Date(currentDate);
  
  if (date >= new Date(quarters.q1.start) && date <= new Date(quarters.q1.end)) return 1;
  if (date >= new Date(quarters.q2.start) && date <= new Date(quarters.q2.end)) return 2;
  if (date >= new Date(quarters.q3.start) && date <= new Date(quarters.q3.end)) return 3;
  if (date >= new Date(quarters.q4.start) && date <= new Date(quarters.q4.end)) return 4;
  
  // If date is outside plan period, determine closest quarter
  if (date < new Date(quarters.q1.start)) return 1;
  if (date > new Date(quarters.q4.end)) return 4;
  
  return 1; // Default fallback
}

/**
 * Format quarter period for display
 */
export function formatQuarterPeriod(quarter: PlanPeriod): string {
  const start = format(new Date(quarter.start), 'dd MMM yyyy');
  const end = format(new Date(quarter.end), 'dd MMM yyyy');
  return `${start} - ${end}`;
}

/**
 * Calculate days remaining in current quarter
 */
export function getDaysRemainingInQuarter(
  currentDate: string,
  quarters: NDISPlanQuarters
): number {
  const currentQuarter = getCurrentQuarter(currentDate, quarters);
  const quarterKey = `q${currentQuarter}` as keyof NDISPlanQuarters;
  const quarter = quarters[quarterKey];
  
  const today = new Date(currentDate);
  const quarterEnd = new Date(quarter.end);
  
  return Math.max(0, differenceInDays(quarterEnd, today));
}

/**
 * Check if a date range is valid for an NDIS plan (typically 12 months)
 */
export function validatePlanDateRange(
  startDate: string,
  endDate: string
): { isValid: boolean; message?: string } {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (start >= end) {
    return { isValid: false, message: 'End date must be after start date' };
  }
  
  const days = differenceInDays(end, start) + 1;
  
  if (days < 90) {
    return { isValid: false, message: 'Plan period must be at least 90 days' };
  }
  
  if (days > 730) {
    return { isValid: false, message: 'Plan period cannot exceed 2 years' };
  }
  
  return { isValid: true };
}
