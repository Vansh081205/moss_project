import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Product, Recall, OwnedProduct, Notification } from "@/models";

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    
    let recalls;
    if (session.user && (session.user as any).role === "CompanyAdmin") {
      const companyProducts = await Product.find({ companyId: (session.user as any).companyId }).select("_id");
      const productIds = companyProducts.map(p => p._id);
      recalls = await Recall.find({ productId: { $in: productIds } }).populate("productId", "name modelNumber").sort({ createdAt: -1 });
    } else {
      recalls = await Recall.find().populate("productId", "name modelNumber").sort({ createdAt: -1 });
    }

    return NextResponse.json(recalls, { status: 200 });
  } catch (error: any) {
    console.error("Failed to fetch recalls:", error);
    return NextResponse.json({ message: "Failed to fetch recalls" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user || (session.user as any).role !== "CompanyAdmin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { productId, title, description, severity } = await req.json();

    if (!productId || !title || !description) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    await connectToDatabase();

    const product = await Product.findById(productId);
    if (!product || product.companyId.toString() !== (session.user as any).companyId.toString()) {
      return NextResponse.json({ message: "Product not found or unauthorized" }, { status: 403 });
    }

    // Create recall record
    const recall = await Recall.create({
      productId,
      title,
      description,
      severity: severity || "medium"
    });

    // Notify all users who own this product model
    const owners = await OwnedProduct.find({ productId });
    for (const owner of owners) {
      await Notification.create({
        userId: owner.userId,
        title: `⚠️ UGENT SAFETY RECALL: ${product.name}`,
        message: `Manufacturer ${(session.user as any).name || "Company"} has issued a ${severity || "medium"} severity recall: ${title}. Detail: ${description}. Please review recommendations.`,
        read: false
      });
    }

    return NextResponse.json(recall, { status: 201 });
  } catch (error: any) {
    console.error("Recall creation error:", error);
    return NextResponse.json({ message: "Failed to issue recall" }, { status: 500 });
  }
}
