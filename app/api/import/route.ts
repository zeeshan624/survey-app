import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { processExcelImport } from "@/lib/excel/streamParser";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import ImportJob from "@/lib/models/ImportJob";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  await connectDB();

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "Excel file zaroori hai" }, { status: 400 });
  }

  // File ko temporarily server ke disk par save karte hain
  const uploadDir = path.join(process.cwd(), "tmp-uploads");
  await mkdir(uploadDir, { recursive: true });

  const filePath = path.join(uploadDir, `${Date.now()}-${file.name}`);
  const bytes = await file.arrayBuffer();
  await writeFile(filePath, Buffer.from(bytes));

  // Import job banate hain progress track karne ke liye
  const job = await ImportJob.create({
    fileName: file.name,
    status: "pending",
  });

  // Background me process karte hain (response turant bhej dete hain,
  // taake 60MB file process hone tak browser hang na ho)
  processExcelImport(filePath, job._id.toString()).catch((err) => {
    console.error("Excel import fail hua:", err);
  });

  return NextResponse.json({
    success: true,
    message: "Import shuru ho gaya hai, progress check karte rahein",
    jobId: job._id,
  });
}
