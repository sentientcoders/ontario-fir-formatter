/**
 * ontario-fir-formatter
 * A zero-dependency TypeScript utility for parsing, validating, and decoding
 * Ontario Ministry of Municipal Affairs and Housing (MMAH) Financial Information
 * Return (FIR) SLC (Schedule, Line, Column) codes and municipal metrics.
 *
 * Maintained by Sentient Coders Inc. (https://taxwatchdog.ca/data/)
 */

export interface ParsedSLC {
  schedule: string;
  line: string;
  column: string;
  normalizedCode: string;
  formattedCode: string;
  isConsolidated: boolean;
}

export interface DecodedCategory {
  scheduleName: string;
  lineDescription: string | null;
  columnDescription: string | null;
}

// Official Ontario MMAH FIR Schedule definitions
export const SCHEDULE_MAP: Record<string, string> = {
  '02': 'Municipal Data',
  '10': 'Consolidated Statement of Operations: Revenues',
  '12': 'Grants, User Fees and Service Charges',
  '20': 'Taxation Information',
  '22': 'Municipal and School Board Taxation',
  '40': 'Consolidated Statement of Operations: Expenditures',
  '42': 'Additional Operating Information',
  '51': 'Consolidated Schedule of Tangible Capital Assets',
  '53': 'Consolidated Statement of Change in Net Financial Assets (Net Debt)',
  '54': 'Consolidated Statement of Cash Flow',
  '60': 'Continuity of Reserves and Reserve Funds',
  '61': 'Development Charges Reserve Funds',
  '62': 'Development Charges Rates',
  '70': 'Consolidated Statement of Financial Position',
  '71': 'Statement of Remeasurement Gains and Losses',
  '72': 'Continuity of Taxes Receivable',
  '74': 'Long Term Liabilities and Commitments',
  '76': 'Government Business Enterprises (GBE)',
  '77': 'Other Entities (DSSAB, Health Units, Homes for the Aged)',
  '80': 'Statistical Information',
  '81': 'Annual Debt Repayment Limit',
  '83': 'Notes',
};

// Common line item mappings for Schedule 10 (Revenues)
export const SCH_10_LINE_MAP: Record<string, string> = {
  '0299': 'Total Property Taxation',
  '0899': 'Total User Fees and Service Charges',
  '0999': 'Total Revenues',
  '9910': 'Annual Surplus / Deficit',
};

// Common line item mappings for Schedule 40 (Expenditures)
// Preserves legacy v1.0.x keys for backwards compatibility alongside functional lines
export const SCH_40_LINE_MAP: Record<string, string> = {
  '0250': 'Corporate Management',
  '0299': 'Total Property Taxation / General Government',
  '0410': 'Fire Protection Services',
  '0420': 'Police Services',
  '0421': 'Court Security',
  '0430': 'Conservation Authority',
  '0460': 'Provincial Offences Act (POA)',
  '0499': 'Total Protection Services',
  '0611': 'Roads - Paved',
  '0632': 'Transit - Accessible',
  '0640': 'Parking',
  '0699': 'Total Transportation Services',
  '0899': 'Total User Fees / Environmental Services',
  '0999': 'Total Revenues',
  '1099': 'Total Health Services',
  '1199': 'Total Police Services',
  '1299': 'Total Fire / Social and Family Services',
  '3199': 'Total Transportation Services',
  '3299': 'Total Environmental Services',
  '9910': 'Annual Surplus / Deficit',
};

// Official Schedule 40 Object-of-Expenditure Column definitions
export const SCH_40_COLUMN_MAP: Record<string, string> = {
  '01': 'Salaries, Wages, and Employee Benefits',
  '02': 'Interest on Long-Term Debt',
  '03': 'Materials',
  '04': 'Contracted Services',
  '05': 'Rents, Financial Expenses, and Accretion Expense',
  '06': 'External Transfers',
  '07': 'Amortization',
  '11': 'Total Expenses Before Allocation of Program Support',
  '12': 'Allocation of Program Support',
  '13': 'Total Expenses After Allocation of Program Support',
};

function leftPadZero(value: string, targetLength: number): string {
  let out = value;
  while (out.length < targetLength) {
    out = '0' + out;
  }
  return out;
}

/**
 * Parses a raw FIR SLC string (e.g., "40029901", "40 0299 01", or "40-299-1")
 * into its atomic Schedule, Line, and Column components.
 */
export function parseSLC(rawSlc: string): ParsedSLC {
  if (typeof rawSlc !== 'string' || !rawSlc.trim()) {
    throw new Error(`Invalid SLC format: ${String(rawSlc)}. Expected a non-empty string.`);
  }

  let schedule = '';
  let line = '';
  let column = '';

  // Support delimited segments like "40-299-1" or "40 0299 01"
  const parts = rawSlc.trim().split(/[\s\-_.:/]+/).filter(Boolean);
  if (parts.length === 3 && /^\d{1,2}$/.test(parts[0]) && /^\d{1,4}$/.test(parts[1]) && /^\d{1,2}$/.test(parts[2])) {
    schedule = leftPadZero(parts[0], 2);
    line = leftPadZero(parts[1], 4);
    column = leftPadZero(parts[2], 2);
  } else {
    const cleanStr = rawSlc.replace(/\D/g, '');
    if (cleanStr.length !== 8) {
      throw new Error(`Invalid SLC format: ${rawSlc}. Expected 8 digits (SSLLLLCC).`);
    }
    schedule = cleanStr.substring(0, 2);
    line = cleanStr.substring(2, 6);
    column = cleanStr.substring(6, 8);
  }

  return {
    schedule,
    line,
    column,
    normalizedCode: `${schedule}${line}${column}`,
    formattedCode: `${schedule}-${line}-${column}`,
    isConsolidated: schedule === '10' || schedule === '40' || schedule === '70',
  };
}

/**
 * Non-throwing variant of parseSLC for batch ETL over unvalidated CSV rows.
 * Returns null instead of throwing when a cell is malformed.
 */
export function tryParseSLC(rawSlc: string): ParsedSLC | null {
  try {
    return parseSLC(rawSlc);
  } catch {
    return null;
  }
}

/**
 * Formats a raw SLC code into canonical "SS-LLLL-CC" display notation.
 */
export function formatSlcCode(rawSlc: string, separator = '-'): string {
  const parsed = parseSLC(rawSlc);
  return `${parsed.schedule}${separator}${parsed.line}${separator}${parsed.column}`;
}

/**
 * Decodes an object-of-expenditure column code for a given FIR schedule.
 */
export function decodeColumn(schedule: string, column: string): string | null {
  const paddedCol = leftPadZero(column.replace(/\D/g, ''), 2);
  if (schedule === '40') {
    return SCH_40_COLUMN_MAP[paddedCol] || null;
  }
  return null;
}

/**
 * Decodes parsed SLC components into human-readable Ontario FIR accounting categories.
 */
export function decodeCategory(schedule: string, line: string, column?: string): DecodedCategory {
  const paddedSchedule = leftPadZero(schedule.replace(/\D/g, ''), 2);
  const paddedLine = leftPadZero(line.replace(/\D/g, ''), 4);
  const scheduleName = SCHEDULE_MAP[paddedSchedule] || 'Uncategorized Schedule';

  let lineDescription: string | null = null;
  if (paddedSchedule === '10') {
    lineDescription = SCH_10_LINE_MAP[paddedLine] || 'Other Revenues';
  } else if (paddedSchedule === '40') {
    lineDescription = SCH_40_LINE_MAP[paddedLine] || 'Other Operations';
  }

  const columnDescription = column ? decodeColumn(paddedSchedule, column) : null;

  return { scheduleName, lineDescription, columnDescription };
}

/**
 * Safely formats raw FIR integer or decimal values into standard CAD currency strings.
 */
export function formatFirCurrency(value: number | string): string {
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  if (typeof numValue !== 'number' || isNaN(numValue) || !isFinite(numValue)) {
    return '$0';
  }
  return new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: 0,
  }).format(numValue);
}

/**
 * Formats large municipal dollar figures into compact CAD notation (e.g., "$18.03B", "$12.50M").
 */
export function formatCompactCurrency(value: number | string): string {
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  if (typeof numValue !== 'number' || isNaN(numValue) || !isFinite(numValue)) {
    return '$0';
  }
  const abs = Math.abs(numValue);
  const sign = numValue < 0 ? '-' : '';
  if (abs >= 1e9) {
    return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  }
  if (abs >= 1e6) {
    return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  }
  if (abs >= 1e4) {
    return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  }
  return formatFirCurrency(numValue);
}

/**
 * Calculates safe per-resident expenditure or debt figures (returns 0 if population <= 0).
 */
export function calculatePerCapita(amount: number | string, population: number | string, decimals = 2): number {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  const numPop = typeof population === 'string' ? parseFloat(population) : population;
  if (
    typeof numAmount !== 'number' ||
    typeof numPop !== 'number' ||
    isNaN(numAmount) ||
    isNaN(numPop) ||
    !isFinite(numAmount) ||
    !isFinite(numPop) ||
    numPop <= 0
  ) {
    return 0;
  }
  const factor = Math.pow(10, decimals);
  return Math.round((numAmount / numPop) * factor) / factor;
}
