import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import MasterRecord from "@/lib/models/MasterRecord";

export async function GET() {
  await connectDB();
  const records = await MasterRecord.find().sort({ createdAt: -1 });
  return NextResponse.json({ count: records.length, records });
}