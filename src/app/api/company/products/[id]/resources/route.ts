import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Product, ProductResource } from "@/models";

// GET — list all resources for a product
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
  const resources = await ProductResource.find({ productId: id }).sort({ createdAt: -1 });
  return NextResponse.json(resources, { status: 200 });
}

// POST — add a resource (URL or uploaded file URL)
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session || !session.user || (session.user as any).role !== "CompanyAdmin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { title, type, url, fileType } = await req.json();
  if (!type || !url) {
    return NextResponse.json({ message: "type and url are required" }, { status: 400 });
  }

  await connectToDatabase();

  // Verify product belongs to this company
  const product = await Product.findOne({ _id: id, companyId: (session.user as any).companyId });
  if (!product) return NextResponse.json({ message: "Product not found or unauthorized" }, { status: 403 });

  const resource = await ProductResource.create({
    productId: id,
    title: title || url,
    type,
    url,
    fileType: fileType || "unknown",
    processingStatus: "pending",
  });

  return NextResponse.json(resource, { status: 201 });
}

// DELETE — remove a resource
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session || !session.user || (session.user as any).role !== "CompanyAdmin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const { resourceId } = await req.json();
  await connectToDatabase();
  await ProductResource.findByIdAndDelete(resourceId);
  return NextResponse.json({ success: true }, { status: 200 });
}
