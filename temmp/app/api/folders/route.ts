import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Folder from "@/lib/models/Folder";

export async function GET() {
  await connectDB();
  const folders = await Folder.find().sort({ createdAt: -1 });
  return NextResponse.json({ folders });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();

  if (!body.name) {
    return NextResponse.json({ error: "Folder ka naam zaroori hai" }, { status: 400 });
  }

  const folder = await Folder.create({
    name: body.name,
    description: body.description || "",
    dtsLinked: body.dtsLinked ?? true,
  });

  return NextResponse.json({ folder }, { status: 201 });
}