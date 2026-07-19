import { NextRequest, NextResponse } from "next/server";
import { searchEmployees } from "@/lib/employeeData";

// Employee data ab hardcoded hai (lib/employeeData.ts) - koi DB call nahi hoti,
// isliye mobile hotspot / MongoDB DNS issues is list par asar nahi dalte.

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";

  const employees = searchEmployees(search);
  return NextResponse.json({ employees });
}
