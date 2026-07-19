import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import SurveyResponse from "@/lib/models/SurveyResponse";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await connectDB();
  const { id } = await params;
  const body = await req.json();

  if (!body.status || !["pending", "completed"].includes(body.status)) {
    return NextResponse.json(
      { error: "Status 'pending' ya 'completed' hona zaroori hai" },
      { status: 400 }
    );
  }

  // Pehle current record nikal lein taake completedAt check kar sakein
  const existing = await SurveyResponse.findById(id);
  if (!existing) {
    return NextResponse.json({ error: "Response nahi mila" }, { status: 404 });
  }

  // Agar wapis "pending" kiya ja raha hai, aur pehle se "completed" hai,
  // to check karein ke completedAt ko 24 ghante se zyada to nahi ho gaye
  if (body.status === "pending" && existing.status === "completed") {
    const completedAt = existing.completedAt ? new Date(existing.completedAt) : null;
    if (completedAt) {
      const hoursSinceCompleted =
        (Date.now() - completedAt.getTime()) / (1000 * 60 * 60);
      if (hoursSinceCompleted > 24) {
        return NextResponse.json(
          {
            error:
              "Completed hue 24 ghante guzar chuke hain, ab status wapis pending nahi ho sakta",
          },
          { status: 403 }
        );
      }
    }
  }

  const update: any = { status: body.status };

  if (body.status === "completed") {
    // Completed hone par date automatically aaj ki tareekh set ho jati hai
    update.completedAt = new Date();
    update.completionRemarks = body.completionRemarks || "";
  } else {
    // Wapis pending karne par date aur remarks clear ho jate hain
    update.completedAt = null;
    update.completionRemarks = "";
  }

  const response = await SurveyResponse.findByIdAndUpdate(id, update, {
    new: true,
  });

  if (!response) {
    return NextResponse.json({ error: "Response nahi mila" }, { status: 404 });
  }

  return NextResponse.json({ response });
}
