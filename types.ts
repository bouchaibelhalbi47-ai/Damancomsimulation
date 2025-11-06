
export interface EmployeeBreakdown {
  socialBenefits: number;
  amo: number;
}

export interface EmployerBreakdown {
  familyAllowance: number;
  socialBenefits: number;
  amo: number;
  amoBase: number;
  amoSolidarity: number;
  tfp: number;
}

export interface CalculationResult {
  grossSalary: number;
  cappedSalary: number;
  employeeShare: {
    total: number;
    breakdown: EmployeeBreakdown;
  };
  employerShare: {
    total: number;
    breakdown: EmployerBreakdown;
  };
  totalContribution: number;
  netSalaryAfterCnss: number;
  fullName?: string;
  cnssNumber?: string;
  daysWorked?: number;
  motif?: string;
}

export interface EmployeeInput {
  id: number;
  fullName: string;
  cnssNumber: string;
  grossSalary: string;
  daysWorked: string;
  motif: string;
  error?: string;
}
