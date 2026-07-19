import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { processExcelImport } from "@/lib/excel/streamParser";
import ImportJob from "@/lib/models/ImportJob";

export const runtime = "nodejs";

// Vercel par har serverless function ki ek max execution duration hoti hai.
// Default sirf 10-15s hoti hai jo bade Excel files ke liye kaafi nahi.
// Ye line us duration ko badha deti hai (aapke Vercel plan ki upper limit
// tak - Hobby plan par max 60s, Pro/Enterprise par is se zyada mil sakta
// hai, apne Vercel dashboard > Project Settings > Functions me confirm
// kar lein aur zaroorat ho to yahan number adjust kar lein).
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  await connectDB();

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "Excel file zaroori hai" }, { status: 400 });
  }

  // NOTE: pehle ye file disk par (tmp-uploads folder) likhi jati thi.
  // Vercel serverless functions ka filesystem read-only hota hai (sirf
  // /tmp writable hai, wo bhi ephemeral) - is liye ye localhost par to
  // chalta tha lekin Vercel par "EROFS: read-only file system" error
  // deta tha. Ab hum disk par kuch likhte hi nahi - file buffer seedha
  // memory me rakh kar process karte hain.
  const arrayBuffer = await file.arrayBuffer();
  const fileBuffer = Buffer.from(arrayBuffer);

  // Import job banate hain progress track karne ke liye
  const job = await ImportJob.create({
    fileName: file.name,
    status: "pending",
  });

  // NOTE: pehle ye "background" me (bina await ke) chalaya jata tha taake
  // response turant chala jaye. Vercel par response bhejte hi function
  // freeze/terminate ho sakta hai, is liye background processing beech
  // me hi ruk jati thi aur data update nahi hota tha.
  // Ab hum poora processing yahin await kar rahe hain taake response
  // jaane se pehle import mukammal ho chuka ho. Isi liye upar
  // "maxDuration" badhaya gaya hai taake bade files ke liye time mile.
  try {
    const result = await processExcelImport(fileBuffer, job._id.toString());

    return NextResponse.json({
      success: true,
      message: "Import mukammal ho gaya",
      jobId: job._id,
      ...result,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        message: "Import fail hua",
        jobId: job._id,
        error: err.message,
      },
      { status: 500 }
    );
  }
}
