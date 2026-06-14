import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Product, SparePart, WarrantyPolicy, Recall } from "@/models";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const id = (await params).id;
    // Guard against invalid ObjectId values (e.g. the literal string "new")
    if (!id.match(/^[a-f\d]{24}$/i)) {
      return NextResponse.json({ message: "Invalid product ID" }, { status: 400 });
    }
    await connectToDatabase();

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    const spareParts = await SparePart.find({ productId: id });
    const warranty = await WarrantyPolicy.findOne({ productId: id });
    const recalls = await Recall.find({ productId: id });

    return NextResponse.json({
      product,
      spareParts,
      warranty,
      recalls
    }, { status: 200 });

  } catch (error: any) {
    console.error("Failed to fetch product details API:", error);
    return NextResponse.json({ message: "Failed to fetch product details" }, { status: 500 });
  }
}
