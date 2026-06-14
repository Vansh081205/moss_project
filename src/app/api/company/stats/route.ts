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
    
    // Count total products belonging to this company
    const productCount = await Product.countDocuments({ companyId: (session.user as any).companyId });

    return NextResponse.json({
      productCount,
      documentationCount: productCount * 3, // Mock metric until document system is fully built
      healthScore: 100 // Mock metric until diagnostic logs are stored
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: "Failed to fetch company stats" }, { status: 500 });
  }
}
