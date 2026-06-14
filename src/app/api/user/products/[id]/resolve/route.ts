import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { OwnedProduct, RepairHistory, CommunityFix, AnalyticsEvent, Product } from "@/models";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params; // ownedProductId
  const session = await auth();
  if (!session || !session.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { issue, resolution, ratedSuccess, notes, contributeToCommmunity } = await req.json();
  if (!issue) return NextResponse.json({ message: "issue is required" }, { status: 400 });

  await connectToDatabase();

  const owned = await OwnedProduct.findOne({ _id: id, userId: (session.user as any).id });
  if (!owned) return NextResponse.json({ message: "Owned product not found" }, { status: 404 });

  // Save repair history
  const history = await RepairHistory.create({
    ownedProductId: id,
    userId: (session.user as any).id,
    issue,
    resolution,
    ratedSuccess: ratedSuccess !== false,
    notes,
    contributedToCommunity: !!contributeToCommmunity,
  });

  // Update product health score based on rating
  const delta = ratedSuccess ? +3 : -5;
  const newScore = Math.max(10, Math.min(100, (owned.healthScore || 100) + delta));
  await OwnedProduct.updateOne({ _id: id }, { $set: { healthScore: newScore } });

  // Log analytics event
  const product = await Product.findById(owned.productId);
  if (product) {
    await AnalyticsEvent.create({
      companyId: product.companyId,
      productId: owned.productId,
      eventType: "issue_resolved",
      details: { issue, ratedSuccess, resolution },
    });
  }

  // Contribute to community if opted in
  if (contributeToCommmunity && resolution) {
    await CommunityFix.create({
      productId: owned.productId,
      issue,
      rootCause: notes || issue,
      successfulFix: resolution,
      anonymous: true,
    });
  }

  return NextResponse.json({ history, newHealthScore: newScore }, { status: 201 });
}
