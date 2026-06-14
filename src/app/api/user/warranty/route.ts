import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { OwnedProduct, WarrantyPolicy } from "@/models";
import mongoose from "mongoose";

// Local in-memory/mock storage for claims in the MVP, since there is no separate Claim collection in our main models.
// Let's store them linked in the database or inside this simple mock store.
let mockClaims: Array<{ id: string, ownedProductId: string, issue: string, notes: string, status: "pending" | "approved" | "rejected", createdAt: string }> = [];

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const ownedProducts = await OwnedProduct.find({ userId: (session.user as any).id }).populate("productId");
    const productIds = ownedProducts.map(op => op.productId._id);
    const policies = await WarrantyPolicy.find({ productId: { $in: productIds } });

    // Filter claims owned by user
    const ownedProductIds = ownedProducts.map(op => op._id.toString());
    const claims = mockClaims.filter(c => ownedProductIds.includes(c.ownedProductId));

    return NextResponse.json({
      policies,
      claims
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Failed to fetch warranty information" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { ownedProductId, issue, notes } = await req.json();
    if (!ownedProductId || !issue) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    await connectToDatabase();
    const owned = await OwnedProduct.findOne({ _id: ownedProductId, userId: (session.user as any).id });
    if (!owned) {
      return NextResponse.json({ message: "Product ownership not verified" }, { status: 404 });
    }

    const claim = {
      id: `CLAIM-${Math.floor(Math.random() * 900000 + 100000)}`,
      ownedProductId,
      issue,
      notes: notes || "",
      status: "pending" as const,
      createdAt: new Date().toISOString()
    };

    mockClaims.push(claim);

    // Decrease product health score slightly since there is an active hardware issue reported!
    const currentScore = owned.healthScore || 100;
    await OwnedProduct.updateOne({ _id: ownedProductId }, { $set: { healthScore: Math.max(50, currentScore - 15) } });

    return NextResponse.json(claim, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Failed to submit warranty claim" }, { status: 500 });
  }
}
