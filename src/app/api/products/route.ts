import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Product, Company } from "@/models";

// GET — public marketplace (only published products)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    await connectToDatabase();

    const query: any = { status: "published" };
    if (category) query.category = { $regex: category, $options: "i" };
    if (search) query.$or = [
      { name: { $regex: search, $options: "i" } },
      { brand: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } },
    ];

    const products = await Product.find(query)
      .populate("companyId", "name logoUrl")
      .sort({ createdAt: -1 });
    return NextResponse.json(products, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: "Failed to fetch products" }, { status: 500 });
  }
}

// POST — create product (CompanyAdmin only)
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user || (session.user as any).role !== "CompanyAdmin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { name, modelNumber, category, description, warrantyMonths, releaseDate } = await req.json();
    if (!name || !modelNumber || !category) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    await connectToDatabase();

    const company = await Company.findById((session.user as any).companyId);
    if (!company) {
      return NextResponse.json({ message: "Company not found" }, { status: 404 });
    }

    const product = await Product.create({
      name,
      modelNumber,
      category,
      brand: company.name,
      description,
      companyId: company._id,
      releaseDate: releaseDate ? new Date(releaseDate) : undefined,
      status: "draft", // always starts as draft
      specifications: {
        warrantyMonths: String(Number(warrantyMonths) || 12),
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    console.error("Product creation error:", error);
    return NextResponse.json({ message: error.message || "Failed to create product" }, { status: 500 });
  }
}
