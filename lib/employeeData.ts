// Employee master data - HARDCODED (MongoDB se hata diya gaya hai)
// Naya employee add karna ho to bas neeche list me ek line add karein
// aur deploy kar dein. Koi database/server dependency nahi hai.

export type Employee = {
  employee_id: string;
  employee_name: string;
};

export const EMPLOYEES: Employee[] = [
  { employee_id: "80013909", employee_name: "Rizwan Qureshi" },
  { employee_id: "80023865", employee_name: "Asif Ahmed" },
  { employee_id: "80023083", employee_name: "Ziauddin" },
  { employee_id: "9114", employee_name: "M. Taufique" },
  { employee_id: "14430", employee_name: "Ahsan" },
  { employee_id: "80023544", employee_name: "Tariq Aziz" },
  { employee_id: "80018809", employee_name: "Tanveer Warsi" },
  { employee_id: "12692", employee_name: "Abdul Gulzar" },
  { employee_id: "80023879", employee_name: "Shahzaib" },
  { employee_id: "14365", employee_name: "Aamir Shahzad" },
  { employee_id: "80018246", employee_name: "Nadir Shah" },
  { employee_id: "8023389", employee_name: "Ayaz Yousuf" },
  { employee_id: "80023839", employee_name: "Umair" },
  { employee_id: "12084", employee_name: "Wajib ur Rehman" },
  { employee_id: "15375", employee_name: "Abdul Rasheed" },
  { employee_id: "80025676", employee_name: "Fatir" },
];

// Employee number se naam dhoondne ke liye (survey field auto-fetch ke liye)
export function getEmployeeName(employeeId: string): string | null {
  const trimmed = (employeeId || "").trim();
  if (!trimmed) return null;
  const found = EMPLOYEES.find((e) => e.employee_id === trimmed);
  return found ? found.employee_name : null;
}

// Search/filter ke liye (employees admin page)
export function searchEmployees(query: string): Employee[] {
  const q = (query || "").trim().toLowerCase();
  if (!q) return EMPLOYEES;
  return EMPLOYEES.filter(
    (e) =>
      e.employee_id.toLowerCase().includes(q) ||
      e.employee_name.toLowerCase().includes(q)
  );
}
