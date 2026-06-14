import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Product } from "@/models";

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user || (session.user as any).role !== "CompanyAdmin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const products = await Product.find({ companyId: (session.user as any).companyId }).sort({ createdAt: -1 });
    
    return NextResponse.json(products, { status: 200 });
  } catch (error: any) {
    console.error("Failed to fetch company products:", error);
    return NextResponse.json({ message: "Failed to fetch company products" }, { status: 500 });
  }
}
