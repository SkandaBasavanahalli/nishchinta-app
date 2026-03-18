export interface EmployeeRecord {
  employeeId: string;
  employeeName: string;
  department: string;
  basicSalary: number;
  daysPresent: number;
  daysInMonth: number;
  grossSalary: number;
  adjustedBasic: number;
  adjustedGross: number;
  pfEligibleBasic: number;
  employeePF: number;
  employerPF: number;
  esiEligible: boolean;
  esi: number;
  adminCharges: number;
  totalContribution: number;
}

export function calculateEmployeePF(employee: EmployeeRecord): EmployeeRecord {
  const attendanceRatio = employee.daysPresent / employee.daysInMonth;
  const adjustedBasic = Math.round(employee.basicSalary * attendanceRatio);
  const adjustedGross = Math.round(employee.grossSalary * attendanceRatio);
  // EPFO statutory cap
  const pfEligibleBasic = Math.min(adjustedBasic, 15000); 
  const employeePF = Math.round(pfEligibleBasic * 0.12); // 12% employee
  // Employer Cost: 3.67% EPF + 8.33% EPS + 0.5% EDLI + 0.5% Admin = 13% total
  const employerPF = Math.round(pfEligibleBasic * 0.13); 
  const esiEligible = adjustedGross <= 21000;
  // Total ESI 4% (0.75% employee + 3.25% employer)
  const esi = esiEligible ? Math.round(adjustedGross * 0.04) : 0;
  // Admin charges are already included in the 13% employer cost, but we keep it 0 here to not double count
  const adminCharges = 0;
  const totalContribution = employeePF + employerPF + esi + adminCharges;
  
  return { 
    ...employee, 
    adjustedBasic, 
    adjustedGross, 
    pfEligibleBasic, 
    employeePF, 
    employerPF, 
    esiEligible, 
    esi, 
    adminCharges, 
    totalContribution 
  };
}

export function calculateTotals(employees: EmployeeRecord[]) {
  return {
    totalEmployeePF: employees.reduce((sum, e) => sum + e.employeePF, 0),
    totalEmployerPF: employees.reduce((sum, e) => sum + e.employerPF, 0),
    totalESI: employees.reduce((sum, e) => sum + e.esi, 0),
    totalAdminCharges: employees.reduce((sum, e) => sum + e.adminCharges, 0),
    grandTotal: employees.reduce((sum, e) => sum + e.totalContribution, 0),
    esiExemptCount: employees.filter(e => !e.esiEligible).length
  };
}

export function parseAttendanceCSV(csvText: string): EmployeeRecord[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  return lines.slice(1).map(line => {
    const values = line.split(',').map(v => v.trim());
    return {
      employeeId: values[headers.indexOf('employee id')] || values[0],
      employeeName: values[headers.indexOf('employee name')] || values[1],
      department: values[headers.indexOf('department')] || values[2],
      basicSalary: parseFloat(values[headers.indexOf('basic salary')] || values[3]) || 0,
      daysPresent: parseFloat(values[headers.indexOf('days present')] || values[4]) || 0,
      daysInMonth: parseFloat(values[headers.indexOf('days in month')] || values[5]) || 31,
      grossSalary: parseFloat(values[headers.indexOf('gross salary')] || values[6]) || 0,
      adjustedBasic: 0, 
      adjustedGross: 0, 
      pfEligibleBasic: 0,
      employeePF: 0, 
      employerPF: 0, 
      esiEligible: false,
      esi: 0, 
      adminCharges: 0, 
      totalContribution: 0
    };
  }).filter(e => e.employeeName && e.basicSalary > 0)
    .map(calculateEmployeePF);
}
