import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { AnalyticsEvent, Product, OwnedProduct } from "@/models";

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

  const [events, ownedCount, product] = await Promise.all([
    AnalyticsEvent.find({ productId: id }).sort({ createdAt: -1 }).limit(200),
    OwnedProduct.countDocuments({ productId: id }),
    Product.findById(id),
  ]);

  // Aggregate event types
  const eventCounts: Record<string, number> = {};
  const issueTitles: string[] = [];
  for (const e of events) {
    eventCounts[e.eventType] = (eventCounts[e.eventType] || 0) + 1;
    if (e.eventType === "issue_reported" && e.details?.issue) {
      issueTitles.push(e.details.issue);
    }
  }

  // Top issues frequency
  const issueFreq: Record<string, number> = {};
  for (const i of issueTitles) issueFreq[i] = (issueFreq[i] || 0) + 1;
  const topIssues = Object.entries(issueFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([issue, count]) => ({ issue, count }));

  const resolvedCount = eventCounts["issue_resolved"] || 0;
  const reportedCount = eventCounts["issue_reported"] || 0;
  const resolutionRate = reportedCount > 0 ? Math.round((resolvedCount / reportedCount) * 100) : 100;

  return NextResponse.json({
    productName: product?.name,
    totalOwners: ownedCount,
    totalIssuesReported: reportedCount,
    totalIssuesResolved: resolvedCount,
    resolutionRate,
    topIssues,
    eventCounts,
    recentEvents: events.slice(0, 10),
  }, { status: 200 });
}
