import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({
      success: true,
      message: "MongoDB se connection kaamyab hai ✅",
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: "MongoDB connection fail hua ❌",
        error: error.message,
      },
      { status: 500 }
    );
  }
}