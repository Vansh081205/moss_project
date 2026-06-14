import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { OwnedProduct, MaintenanceTask } from "@/models";

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    
    // Find all owned products of this user
    const ownedProducts = await OwnedProduct.find({ userId: (session.user as any).id });
    const ownedProductIds = ownedProducts.map(op => op._id);

    // Find all maintenance tasks linked to those owned products
    const tasks = await MaintenanceTask.find({ ownedProductId: { $in: ownedProductIds } })
      .populate({
        path: "ownedProductId",
        populate: { path: "productId", select: "name modelNumber category" }
      })
      .sort({ dueDate: 1 });

    return NextResponse.json(tasks, { status: 200 });
  } catch (error: any) {
    console.error("Failed to fetch user maintenance tasks:", error);
    return NextResponse.json({ message: "Failed to fetch tasks" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { ownedProductId, taskName, dueDate } = await req.json();

    if (!ownedProductId || !taskName || !dueDate) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    await connectToDatabase();

    // Verify ownership
    const owned = await OwnedProduct.findOne({ _id: ownedProductId, userId: (session.user as any).id });
    if (!owned) {
      return NextResponse.json({ message: "Owned product not found" }, { status: 404 });
    }

    const task = await MaintenanceTask.create({
      ownedProductId,
      taskName,
      dueDate: new Date(dueDate),
      status: "pending"
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: "Failed to create maintenance task" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { taskId, status } = await req.json();

    if (!taskId || !status) {
      return NextResponse.json({ message: "Missing fields" }, { status: 400 });
    }

    await connectToDatabase();

    const task = await MaintenanceTask.findById(taskId).populate("ownedProductId");
    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    const owned = task.ownedProductId as any;
    if (owned.userId.toString() !== (session.user as any).id) {
      return NextResponse.json({ message: "Unauthorized task modification" }, { status: 403 });
    }

    task.status = status;
    await task.save();

    // If marked completed, boost health score slightly (max 100)
    if (status === "completed") {
      const currentScore = owned.healthScore || 90;
      const newScore = Math.min(100, currentScore + 5);
      await OwnedProduct.updateOne({ _id: owned._id }, { $set: { healthScore: newScore } });
    }

    return NextResponse.json(task, { status: 200 });
  } catch (error: any) {
    console.error("Failed to update task:", error);
    return NextResponse.json({ message: "Failed to update task" }, { status: 500 });
  }
}
