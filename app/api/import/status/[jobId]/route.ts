import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import ImportJob from "@/lib/models/ImportJob";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  await connectDB();
  const { jobId } = await params;

  const job = await ImportJob.findById(jobId);
  if (!job) {
    return NextResponse.json({ error: "Job nahi mila" }, { status: 404 });
  }

  return NextResponse.json({ job });
}
