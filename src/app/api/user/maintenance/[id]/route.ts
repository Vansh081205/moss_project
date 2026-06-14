import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { MaintenanceTask } from "@/models";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session || !session.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { status } = await req.json();
  await connectToDatabase();
  const task = await MaintenanceTask.findByIdAndUpdate(
    id,
    { $set: { status: status || "completed" } },
    { new: true }
  );
  if (!task) return NextResponse.json({ message: "Task not found" }, { status: 404 });
  return NextResponse.json(task, { status: 200 });
}
