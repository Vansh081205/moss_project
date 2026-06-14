import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { KnowledgeExtraction, SparePart, WarrantyPolicy, OwnedProduct, MaintenanceTask } from "@/models";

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
  const extraction = await KnowledgeExtraction.findOne({ productId: id });
  if (!extraction) return NextResponse.json({ message: "No extraction found" }, { status: 404 });

  // Mark as approved
  extraction.approved = true;
  await extraction.save();

  // 1. Upsert SpareParts from extraction
  for (const sp of extraction.spareParts) {
    await SparePart.findOneAndUpdate(
      { productId: id, partNumber: sp.partNumber },
      { $set: { productId: id, name: sp.name, partNumber: sp.partNumber, category: sp.category, description: sp.estimatedPrice } },
      { upsert: true }
    );
  }

  // 2. Upsert WarrantyPolicy from extraction
  if (extraction.warrantyInfo) {
    const months = parseInt(extraction.warrantyInfo.match(/(\d+)/)?.[1] || "12");
    await WarrantyPolicy.findOneAndUpdate(
      { productId: id },
      { $set: { productId: id, durationMonths: months, coverageDetails: extraction.warrantyInfo } },
      { upsert: true }
    );
  }

  // 3. Push maintenance tasks to all existing OwnedProduct owners
  const ownedProducts = await OwnedProduct.find({ productId: id });
  for (const owned of ownedProducts) {
    for (const task of extraction.maintenanceSchedule) {
      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + (task.intervalMonths || 6));
      // Only create if doesn't already exist
      const existing = await MaintenanceTask.findOne({ ownedProductId: owned._id, taskName: task.taskName });
      if (!existing) {
        await MaintenanceTask.create({
          ownedProductId: owned._id,
          taskName: task.taskName,
          dueDate,
          intervalMonths: task.intervalMonths,
        });
      }
    }
  }

  return NextResponse.json({ message: "Extraction approved and data published", extraction }, { status: 200 });
}
