import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import SurveyResponse from "@/lib/models/SurveyResponse";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const surveyId = searchParams.get("surveyId");
  const dts_id = searchParams.get("dts_id");

  if (!surveyId || !dts_id) {
    return NextResponse.json({ exists: false });
  }

  const existing = await SurveyResponse.findOne({ surveyId, dts_id }).sort({
    updatedAt: -1,
  });

  return NextResponse.json({
    exists: !!existing,
    lastUpdated: existing?.updatedAt || null,
  });
}