import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { CommunityFix, Product } from "@/models";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");
  await connectToDatabase();
  const query = productId ? { productId } : {};
  const fixes = await CommunityFix.find(query)
    .populate("productId", "name brand")
    .sort({ upvotes: -1 })
    .limit(50);
  return NextResponse.json(fixes, { status: 200 });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session || !session.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { productId, issue, rootCause, successfulFix } = await req.json();
  if (!productId || !issue || !rootCause || !successfulFix) {
    return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
  }
  await connectToDatabase();
  const fix = await CommunityFix.create({ productId, issue, rootCause, successfulFix, anonymous: true });
  return NextResponse.json(fix, { status: 201 });
}

export async function PATCH(req: Request) {
  const { fixId } = await req.json();
  if (!fixId) return NextResponse.json({ message: "fixId required" }, { status: 400 });
  await connectToDatabase();
  const fix = await CommunityFix.findByIdAndUpdate(fixId, { $inc: { upvotes: 1 } }, { new: true });
  return NextResponse.json(fix, { status: 200 });
}
