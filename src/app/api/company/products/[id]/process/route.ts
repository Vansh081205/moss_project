import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Product, ProductResource, KnowledgeExtraction } from "@/models";
import { extractKnowledge } from "@/services/ai/extractor";

export async function POST(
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
  if (!product) return NextResponse.json({ message: "Product not found" }, { status: 403 });

  // Gather all text content from resources
  const resources = await ProductResource.find({ productId: id });
  if (resources.length === 0) {
    return NextResponse.json({ message: "No resources uploaded yet. Add PDFs, URLs, or text content first." }, { status: 400 });
  }

  // Build combined text from extractedText fields + URLs as context
  const combinedText = resources
    .map(r => `[${r.type.toUpperCase()}] ${r.title || r.url}\n${r.extractedText || r.url}`)
    .join("\n\n---\n\n");

  // Mark resources as processing
  await ProductResource.updateMany({ productId: id }, { processingStatus: "processing" });

  try {
    const result = await extractKnowledge(product.name, combinedText);

    // Upsert KnowledgeExtraction document
    await KnowledgeExtraction.findOneAndUpdate(
      { productId: id },
      {
        $set: {
          productId: id,
          approved: false,
          components: result.components,
          commonIssues: result.commonIssues,
          maintenanceSchedule: result.maintenanceSchedule,
          spareParts: result.spareParts,
          safetyNotes: result.safetyNotes,
          repairProcedures: result.repairProcedures,
          warrantyInfo: result.warrantyInfo,
          rawSummary: result.rawSummary,
        }
      },
      { upsert: true, new: true }
    );

    // Mark resources as done
    await ProductResource.updateMany({ productId: id }, { processingStatus: "done" });

    return NextResponse.json({ message: "Extraction complete", summary: result.rawSummary }, { status: 200 });
  } catch (err: any) {
    await ProductResource.updateMany({ productId: id }, { processingStatus: "failed" });
    return NextResponse.json({ message: "Extraction failed", error: err.message }, { status: 500 });
  }
}
