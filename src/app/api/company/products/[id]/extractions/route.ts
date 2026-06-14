import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { KnowledgeExtraction } from "@/models";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session || !session.user || (session.user as any).role !== "CompanyAdmin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  await connectToDatabase();
  const extraction = await KnowledgeExtraction.findOne({ productId: id });
  if (!extraction) return NextResponse.json({ message: "No extraction found. Run AI processing first." }, { status: 404 });
  return NextResponse.json(extraction, { status: 200 });
}
