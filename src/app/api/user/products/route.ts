import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { OwnedProduct, Product } from "@/models";

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    
    // Fetch user's owned products and populate the actual product details
    const ownedProducts = await OwnedProduct.find({ userId: (session.user as any).id })
      .populate("productId", "name modelNumber category description")
      .sort({ purchaseDate: -1 });

    return NextResponse.json(ownedProducts, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: "Failed to fetch owned products" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { productId, serialNumber, purchaseDate } = await req.json();

    if (!productId || !serialNumber) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    await connectToDatabase();
    
    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return NextResponse.json({ message: "Product not found in global catalog" }, { status: 404 });
    }

    // Check if serial number is already registered
    const existing = await OwnedProduct.findOne({ serialNumber });
    if (existing) {
      return NextResponse.json({ message: "Serial number already registered" }, { status: 400 });
    }

    const owned = await OwnedProduct.create({
      userId: (session.user as any).id,
      productId: product._id,
      serialNumber,
      purchaseDate: purchaseDate ? new Date(purchaseDate) : new Date(),
      status: "active"
    });

    return NextResponse.json(owned, { status: 201 });
  } catch (error: any) {
    console.error("Product registration error:", error);
    return NextResponse.json({ message: "Failed to register product" }, { status: 500 });
  }
}
