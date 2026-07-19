import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import SurveyResponse from "@/lib/models/SurveyResponse";
import MasterRecord from "@/lib/models/MasterRecord";

// GET /api/dts-lookup?dts_id=XYZ
// Ek DTS ID ke against - saari surveys me jo bhi work (pending ya
// completed) maujood hai, wo sab ek hi jagah return karta hai.
export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const dtsId = searchParams.get("dts_id");

  if (!dtsId) {
    return NextResponse.json({ error: "dts_id zaroori hai" }, { status: 400 });
  }

  const masterRecord = await MasterRecord.findOne({ dts_id: dtsId });

  const responses = await SurveyResponse.find({ dts_id: dtsId })
    .populate({
      path: "surveyId",
      select: "title description folderId fields",
      populate: [
        { path: "folderId", select: "name" },
        { path: "fields", select: "key label type" },
      ],
    })
    .sort({ status: 1, updatedAt: -1 }); // pending pehle dikhein

  const items = responses
    .filter((r) => r.surveyId) // agar survey delete ho chuki ho to skip
    .map((r: any) => {
      // response ke andar jo bhi keys hain, unhe field label ke sath
      // resolve karte hain taake frontend ko readable data mile
      const fieldMap: Record<string, { label: string; type: string }> = {};
      for (const f of r.surveyId.fields || []) {
        fieldMap[f.key] = { label: f.label, type: f.type };
      }

      const readableResponses = Object.entries(r.responses || {}).map(
        ([key, value]) => ({
          key,
          label: fieldMap[key]?.label || key,
          type: fieldMap[key]?.type || "text",
          value,
        })
      );

      return {
        responseId: r._id,
        surveyId: r.surveyId._id,
        surveyTitle: r.surveyId.title,
        folderName: r.surveyId.folderId?.name || "",
        status: r.status,
        completionRemarks: r.completionRemarks || "",
        updatedAt: r.updatedAt,
        responses: readableResponses,
      };
    });

  return NextResponse.json({
    dts_id: dtsId,
    masterRecord: masterRecord || null,
    pendingCount: items.filter((i) => i.status === "pending").length,
    completedCount: items.filter((i) => i.status === "completed").length,
    items,
  });
}
