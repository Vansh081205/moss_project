import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { ServiceBulletin, OwnedProduct, Notification } from "@/models";

export async function GET(req: Request) {
  const session = await auth();
  if (!session || !session.user || (session.user as any).role !== "CompanyAdmin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  await connectToDatabase();
  const bulletins = await ServiceBulletin.find({ companyId: (session.user as any).companyId })
    .populate("productIds", "name modelNumber")
    .sort({ publishedAt: -1 });
  return NextResponse.json(bulletins, { status: 200 });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session || !session.user || (session.user as any).role !== "CompanyAdmin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { title, body, severity, type, productIds } = await req.json();
  if (!title || !body) {
    return NextResponse.json({ message: "title and body required" }, { status: 400 });
  }

  await connectToDatabase();

  const bulletin = await ServiceBulletin.create({
    companyId: (session.user as any).companyId,
    productIds: productIds || [],
    title,
    body,
    severity: severity || "info",
    type: type || "bulletin",
  });

  // Notify all owners of affected products
  if (productIds?.length > 0) {
    const ownedProducts = await OwnedProduct.find({ productId: { $in: productIds } });
    const userIds = [...new Set(ownedProducts.map((op: any) => op.userId.toString()))];
    const notifications = userIds.map(userId => ({
      userId,
      title: `${type === "recall" ? "🚨 Recall Notice" : "📋 Service Bulletin"}: ${title}`,
      message: body.slice(0, 200),
      type: type === "recall" ? "recall" : "info",
      link: "/dashboard",
    }));
    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }
  }

  return NextResponse.json(bulletin, { status: 201 });
}
