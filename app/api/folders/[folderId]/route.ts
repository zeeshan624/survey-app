import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Folder from "@/lib/models/Folder";
import SurveyField from "@/lib/models/SurveyField";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ folderId: string }> }
) {
  await connectDB();
  const { folderId } = await params;
  const folder = await Folder.findById(folderId);
  if (!folder) {
    return NextResponse.json({ error: "Folder nahi mila" }, { status: 404 });
  }
  return NextResponse.json({ folder });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ folderId: string }> }
) {
  await connectDB();
  const { folderId } = await params;
  await SurveyField.deleteMany({ folderId });
  await Folder.findByIdAndDelete(folderId);
  return NextResponse.json({ success: true });
}