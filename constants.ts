
// All values are based on regulations as of mid-2024.
// These may change and should be verified with official CNSS sources for accuracy.

/**
 * The maximum monthly salary amount on which certain contributions are based.
 * Value in Moroccan Dirham (MAD).
 */
export const SALARY_CAP = 6000.00;

// --- Employee Contribution Rates ---

/**
 * Rate for Social Benefits (Prestations Sociales, incl. IPE).
 * Calculated on the capped salary.
 */
export const EMPLOYEE_SOCIAL_BENEFITS_RATE = 0.0448;

/**
 * Rate for Mandatory Health Insurance (Assurance Maladie Obligatoire - AMO).
 * Calculated on the full gross salary.
 */
export const EMPLOYEE_AMO_RATE = 0.0226;


// --- Employer Contribution Rates ---

/**
 * Rate for Family Allowances (Allocations Familiales - AF).
 * Calculated on the full gross salary.
 */
export const EMPLOYER_FAMILY_ALLOWANCE_RATE = 0.0640;

/**
 * Rate for Social Benefits (Prestations Sociales, incl. IPE).
 * Calculated on the capped salary.
 */
export const EMPLOYER_SOCIAL_BENEFITS_RATE = 0.0898;

/**
 * Base rate for Mandatory Health Insurance (Assurance Maladie Obligatoire - AMO).
 * Calculated on the full gross salary.
 */
export const EMPLOYER_AMO_BASE_RATE = 0.0226;

/**
 * Rate for the solidarity contribution to AMO (Participation AMO Solidaire).
 * Calculated on the full gross salary.
 */
export const EMPLOYER_AMO_SOLIDARITY_RATE = 0.0185;

/**
 * Rate for Professional Training Tax (Taxe de Formation Professionnelle - TFP).
 * Calculated on the full gross salary.
 */
export const EMPLOYER_TFP_RATE = 0.0160;
