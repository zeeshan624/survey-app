// import { NextRequest, NextResponse } from "next/server";
// import { connectDB } from "@/lib/db";
// import SurveyResponse from "@/lib/models/SurveyResponse";
// import Survey from "@/lib/models/Survey";

// export async function GET(req: NextRequest) {
//   await connectDB();
//   const { searchParams } = new URL(req.url);
//   const surveyId = searchParams.get("surveyId");
//   const query = surveyId ? { surveyId } : {};
//   const responses = await SurveyResponse.find(query).sort({ updatedAt: -1 });
//   return NextResponse.json({ responses });
// }
// export async function POST(req: NextRequest) {
//   await connectDB();
//   const body = await req.json();

//   if (!body.surveyId || !body.dts_id) {
//     return NextResponse.json(
//       { error: "surveyId aur dts_id zaroori hain" },
//       { status: 400 }
//     );
//   }

//   const survey = await Survey.findById(body.surveyId);
//   if (!survey) {
//     return NextResponse.json({ error: "Survey nahi mila" }, { status: 404 });
//   }

//   let response;

//   if (body.mode === "replace") {
//     response = await SurveyResponse.findOneAndUpdate(
//       { surveyId: body.surveyId, dts_id: body.dts_id },
//       {
//         $set: {
//           folderId: survey.folderId,
//           responses: body.responses,
//         },
//       },
//       { new: true, upsert: true, sort: { updatedAt: -1 } }
//     );
//   } else {
//     response = await SurveyResponse.create({
//       surveyId: body.surveyId,
//       dts_id: body.dts_id,
//       folderId: survey.folderId,
//       responses: body.responses,
//     });
//   }

//   return NextResponse.json({ response }, { status: 201 });
// }

// new data udpate for status remkars 

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import SurveyResponse from "@/lib/models/SurveyResponse";
import Survey from "@/lib/models/Survey";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const surveyId = searchParams.get("surveyId");
  const query = surveyId ? { surveyId } : {};
  const responses = await SurveyResponse.find(query).sort({ updatedAt: -1 });
  return NextResponse.json({ responses });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();

  if (!body.surveyId || !body.dts_id) {
    return NextResponse.json(
      { error: "surveyId aur dts_id zaroori hain" },
      { status: 400 }
    );
  }

  const survey = await Survey.findById(body.surveyId);
  if (!survey) {
    return NextResponse.json({ error: "Survey nahi mila" }, { status: 404 });
  }

  let response;
  if (body.mode === "replace") {
    response = await SurveyResponse.findOneAndUpdate(
      { surveyId: body.surveyId, dts_id: body.dts_id },
      {
        $set: {
          folderId: survey.folderId,
          responses: body.responses,
          // Naya data submit hua hai - dobara review ke liye pending
          status: "pending",
          completedAt: null,
          completionRemarks: "",
        },
      },
      { new: true, upsert: true, sort: { updatedAt: -1 } }
    );
  } else {
    response = await SurveyResponse.create({
      surveyId: body.surveyId,
      dts_id: body.dts_id,
      folderId: survey.folderId,
      responses: body.responses,
      status: "pending",
    });
  }

  return NextResponse.json({ response }, { status: 201 });
}
