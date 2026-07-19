import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import SurveyField from "@/lib/models/SurveyField";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const folderId = searchParams.get("folderId");
  const query = folderId ? { folderId } : {};
  const fields = await SurveyField.find(query).sort({ order: 1 });
  return NextResponse.json({ fields });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();

  if (!body.folderId || !body.label || !body.type) {
    return NextResponse.json(
      { error: "folderId, label aur type zaroori hain" },
      { status: 400 }
    );
  }

  const key = body.key || body.label.toLowerCase().trim().replace(/\s+/g, "_");

  const field = await SurveyField.create({
    folderId: body.folderId,
    key,
    label: body.label,
    type: body.type,
    options: body.options || [],
    required: body.required ?? false,
    order: body.order ?? 0,
    conditional: body.conditional || { enabled: false },
  });

  return NextResponse.json({ field }, { status: 201 });
}