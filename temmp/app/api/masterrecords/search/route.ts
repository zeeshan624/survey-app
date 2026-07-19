import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import MasterRecord from "@/lib/models/MasterRecord";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const dts_id = searchParams.get("dts_id");

  if (!dts_id) {
    return NextResponse.json({ error: "dts_id zaroori hai" }, { status: 400 });
  }

  const record = await MasterRecord.findOne({ dts_id: dts_id.trim() });

  if (!record) {
    return NextResponse.json({ record: null }, { status: 404 });
  }

  return NextResponse.json({ record });
}