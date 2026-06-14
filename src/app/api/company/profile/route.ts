import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Company } from "@/models";

export async function GET() {
  const session = await auth();
  if (!session || !session.user || (session.user as any).role !== "CompanyAdmin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  await connectToDatabase();
  const company = await Company.findById((session.user as any).companyId);
  if (!company) return NextResponse.json({ message: "Company not found" }, { status: 404 });
  return NextResponse.json(company, { status: 200 });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session || !session.user || (session.user as any).role !== "CompanyAdmin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { name, description, logoUrl, website, supportEmail, industry } = await req.json();
  await connectToDatabase();
  const company = await Company.findByIdAndUpdate(
    (session.user as any).companyId,
    { $set: { name, description, logoUrl, website, supportEmail, industry } },
    { new: true }
  );
  return NextResponse.json(company, { status: 200 });
}
