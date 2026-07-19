import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();

  const existing = await User.findOne({ email: body.email });
  if (existing) {
    return NextResponse.json(
      { error: "Email already registered hai" },
      { status: 400 }
    );
  }

  const hashedPassword = await bcrypt.hash(body.password, 12);
  const user = await User.create({
    name: body.name,
    email: body.email,
    password: hashedPassword,
    role: "admin",
  });

  return NextResponse.json({
    success: true,
    user: { name: user.name, email: user.email },
  });
}