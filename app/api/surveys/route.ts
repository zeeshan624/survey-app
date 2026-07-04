// import { NextRequest, NextResponse } from "next/server";
// import { connectDB } from "@/lib/db";
// import Survey from "@/lib/models/Survey";

// export async function GET() {
//   await connectDB();
//   const surveys = await Survey.find()
//     .populate("folderId", "name dtsLinked")
//     .sort({ createdAt: -1 });
//   return NextResponse.json({ surveys });
// }

// export async function POST(req: NextRequest) {
//   await connectDB();
//   const body = await req.json();

//   if (!body.title || !body.folderId) {
//     return NextResponse.json(
//       { error: "Title aur folder zaroori hain" },
//       { status: 400 }
//     );
//   }

//   const survey = await Survey.create({
//     title: body.title,
//     description: body.description || "",
//     folderId: body.folderId,
//     masterFields: body.masterFields || [
//       "dts_id",
//       "dts_name",
//       "feeder_id",
//       "feeder_name",
//     ],
//     fields: body.fields || [],
//     status: "draft",
//   });

//   return NextResponse.json({ survey }, { status: 201 });
// }


import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Survey from "@/lib/models/Survey";

export async function GET() {
  await connectDB();
  const surveys = await Survey.find()
    .populate("folderId", "name dtsLinked")
    .sort({ createdAt: -1 });
  return NextResponse.json({ surveys });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();

  if (!body.title || !body.folderId) {
    return NextResponse.json(
      { error: "Title aur folder zaroori hain" },
      { status: 400 }
    );
  }

  // Frontend se jo status aaye wahi use karein (draft ya active)
  // agar kuch na bheja jaye to default "draft" rahega
  const allowedStatuses = ["draft", "active", "closed"];
  const status = allowedStatuses.includes(body.status) ? body.status : "draft";

  const survey = await Survey.create({
    title: body.title,
    description: body.description || "",
    folderId: body.folderId,
    masterFields: body.masterFields || [
      "dts_id",
      "dts_name",
      "feeder_id",
      "feeder_name",
    ],
    fields: body.fields || [],
    status,
  });
  return NextResponse.json({ survey }, { status: 201 });
}