import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Product } from "@/models";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session || !session.user || (session.user as any).role !== "CompanyAdmin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectToDatabase();
  const product = await Product.findOne({ _id: id, companyId: (session.user as any).companyId });
  if (!product) return NextResponse.json({ message: "Product not found" }, { status: 404 });

  const newStatus = product.status === "published" ? "draft" : "published";
  product.status = newStatus;
  await product.save();

  return NextResponse.json({ message: `Product ${newStatus}`, status: newStatus }, { status: 200 });
}
