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

// NAYA: folder ki details (naam, tafseel, aur zaroori tor par dtsLinked)
// ko creation ke baad bhi edit karne ke liye - taake ek folder jo shuru
// me DTS-linked nahi thi, use baad me DTS ke sath link kiya ja sake
// (chahe us folder ki survey already live/active kyun na ho).
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ folderId: string }> }
) {
  await connectDB();
  const { folderId } = await params;
  const body = await req.json();

  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.description !== undefined) updates.description = body.description;
  if (body.dtsLinked !== undefined) updates.dtsLinked = body.dtsLinked;

  const folder = await Folder.findByIdAndUpdate(folderId, updates, { new: true });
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
