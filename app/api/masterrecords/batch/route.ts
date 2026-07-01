import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import MasterRecord from "@/lib/models/MasterRecord";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const ids = searchParams.get("ids");

  if (!ids) {
    return NextResponse.json({ records: [] });
  }

  const dtsIds = ids.split(",").map((id) => id.trim()).filter(Boolean);
  const records = await MasterRecord.find({ dts_id: { $in: dtsIds } });

  return NextResponse.json({ records });
}