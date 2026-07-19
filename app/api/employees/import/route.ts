import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { connectDB } from "@/lib/db";
import Employee from "@/lib/models/Employee";

// Employee list chhoti hoti hai (kuch dus/sau ke qareeb), is liye simple
// synchronous import kaafi hai - alag background job system ki zaroorat
// nahi. File buffer se seedha parse karte hain (disk par kuch nahi
// likhte, is liye Vercel par bhi bilkul chalega).
export async function POST(req: NextRequest) {
  await connectDB();

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "Excel file zaroori hai" }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as any);
  const worksheet = workbook.worksheets[0];

  if (!worksheet) {
    return NextResponse.json({ error: "Sheet nahi mili" }, { status: 400 });
  }

  function getCellText(cellValue: any): string {
    if (cellValue == null) return "";
    if (typeof cellValue === "string") return cellValue.trim();
    if (typeof cellValue === "number") return String(cellValue);
    if (typeof cellValue === "object") {
      if (Array.isArray(cellValue.richText)) {
        return cellValue.richText.map((rt: any) => rt.text).join("").trim();
      }
      if (cellValue.text) return String(cellValue.text).trim();
      if (cellValue.result != null) return String(cellValue.result).trim();
    }
    return String(cellValue).trim();
  }

  let headers: string[] = [];
  const batch: any[] = [];
  const errors: string[] = [];

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) {
      row.eachCell((cell, colNumber) => {
        const rawHeader = getCellText(cell.value).toLowerCase().replace(/\s+/g, "_");
        headers[colNumber] = rawHeader;
      });
      return;
    }

    const record: Record<string, string> = {};
    row.eachCell((cell, colNumber) => {
      const key = headers[colNumber];
      if (key) record[key] = getCellText(cell.value);
    });

    // Column names me thodi flexibility rakhte hain
    const employee_id = record.employee_id || record.emp_id || record.id;
    const employee_name = record.employee_name || record.name || record.emp_name;

    if (!employee_id || !employee_name) {
      errors.push(`Row ${rowNumber}: employee_id ya employee_name khaali hai, skip kiya gaya`);
      return;
    }

    batch.push({
      updateOne: {
        filter: { employee_id },
        update: { $set: { employee_id, employee_name } },
        upsert: true,
      },
    });
  });

  if (batch.length > 0) {
    await Employee.bulkWrite(batch);
  }

  return NextResponse.json({
    success: true,
    imported: batch.length,
    errors,
  });
}
