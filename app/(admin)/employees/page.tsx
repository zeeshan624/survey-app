"use client";

import { useMemo, useState } from "react";
import { EMPLOYEES } from "@/lib/employeeData";

export default function EmployeesPage() {
  const [search, setSearch] = useState("");

  const employees = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return EMPLOYEES;
    return EMPLOYEES.filter(
      (e) =>
        e.employee_id.toLowerCase().includes(q) ||
        e.employee_name.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
          Employees (Master Data)
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Ye list hardcoded hai (server/database se nahi aati). Naya
          employee add karne ke liye developer se{" "}
          <span className="font-mono">lib/employeeData.ts</span> update
          karwayein.
        </p>

        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Employee ID ya naam search karein"
          className="mt-5 w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm"
        />

        {/* List */}
        <div className="mt-4 overflow-hidden rounded-lg border border-gray-200 bg-white">
          {employees.length === 0 ? (
            <p className="p-4 text-sm text-gray-500">Koi employee nahi mila.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs text-gray-500">
                <tr>
                  <th className="px-4 py-2">Employee ID</th>
                  <th className="px-4 py-2">Naam</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {employees.map((emp) => (
                  <tr key={emp.employee_id}>
                    <td className="px-4 py-2 font-mono text-xs">
                      {emp.employee_id}
                    </td>
                    <td className="px-4 py-2">{emp.employee_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
