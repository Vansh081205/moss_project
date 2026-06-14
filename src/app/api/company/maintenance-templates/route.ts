import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Product, OwnedProduct, MaintenanceTask } from "@/models";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

// Simple in-memory or mock DB store for pending extractions to keep state in the MVP
// In a production system, this could be stored in a "PendingMaintenanceTemplate" collection
let pendingExtractions: Record<string, Array<{ id: string, taskName: string, intervalMonths: number, description: string, status: "pending" | "approved" | "rejected" }>> = {};

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");

    if (!productId) {
      return NextResponse.json({ message: "Missing product ID" }, { status: 400 });
    }

    const tasks = pendingExtractions[productId] || [];
    return NextResponse.json(tasks, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Failed to fetch templates" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user || (session.user as any).role !== "CompanyAdmin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { productId, manualText } = await req.json();

    if (!productId) {
      return NextResponse.json({ message: "Product ID is required" }, { status: 400 });
    }

    await connectToDatabase();
    const product = await Product.findById(productId);
    if (!product) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    let extractedTasks = [
      { id: "task-1", taskName: "Air Filter Cleaning / Replacement", intervalMonths: 6, description: "Check filter for lint or dust. Vacuum clean or replace with compatible filter part to maintain proper ventilation airflow.", status: "pending" as const },
      { id: "task-2", taskName: "Deep Lubrication Check", intervalMonths: 12, description: "Apply lithium grease to moving joints and hinge shafts to prevent high friction squeaks.", status: "pending" as const },
      { id: "task-3", taskName: "Battery Voltage Calibration", intervalMonths: 3, description: "Fully charge and discharge cells to re-calibrate internal hardware BMS.", status: "pending" as const }
    ];

    if (product.name.toLowerCase().includes("refrigerator")) {
      extractedTasks = [
        { id: "task-ref-1", taskName: "Condenser Coil Cleaning", intervalMonths: 6, description: "Clean coils at bottom or back of unit to prevent high electrical power draw.", status: "pending" as const },
        { id: "task-ref-2", taskName: "Water Filter Replacement", intervalMonths: 6, description: "Change water inlet filter module to maintain clear drinking water taste.", status: "pending" as const },
        { id: "task-ref-3", taskName: "Door Gasket Inspection", intervalMonths: 12, description: "Verify rubber seals do not leak cold air. Wipe down with mild detergent.", status: "pending" as const }
      ];
    }

    // Try using AI to extract tasks if API Key is configured
    if (process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.includes("your_")) {
      try {
        const llm = new ChatOpenAI({ modelName: "gpt-4o", temperature: 0 });
        const systemPrompt = `You are a technical maintenance extraction engine. Extract periodic maintenance recommendations from the technical manual content.
        Provide a list of 2-4 tasks with interval in months and a description.
        Format your response ONLY as a JSON array:
        [
          {"id": "t1", "taskName": "Clean condenser", "intervalMonths": 6, "description": "Vacuum dust", "status": "pending"}
        ]`;

        const response = await llm.invoke([
          new SystemMessage(systemPrompt),
          new HumanMessage(manualText || `User Manual for ${product.name}. Clean filter every 6 months. Lubricate moving hinges once a year. Check battery cell voltage every quarter.`)
        ]);

        const text = response.content.toString().replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0) {
          extractedTasks = parsed.map((item: any, idx: number) => ({
            id: item.id || `task-ai-${idx}`,
            taskName: item.taskName || "General Checkup",
            intervalMonths: Number(item.intervalMonths) || 6,
            description: item.description || "",
            status: "pending"
          }));
        }
      } catch (err) {
        console.warn("AI extraction failed, using default templates", err);
      }
    }

    pendingExtractions[productId] = extractedTasks;
    return NextResponse.json(extractedTasks, { status: 200 });

  } catch (error: any) {
    console.error("Maintenance template route error:", error);
    return NextResponse.json({ message: "Failed to extract templates" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user || (session.user as any).role !== "CompanyAdmin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { productId, taskId, status, taskName, intervalMonths, description } = await req.json();

    if (!productId || !taskId) {
      return NextResponse.json({ message: "Missing required identifiers" }, { status: 400 });
    }

    const tasks = pendingExtractions[productId];
    if (!tasks) {
      return NextResponse.json({ message: "No templates found for this product" }, { status: 404 });
    }

    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    // Update task status and fields
    tasks[taskIndex] = {
      ...tasks[taskIndex],
      status,
      taskName: taskName || tasks[taskIndex].taskName,
      intervalMonths: intervalMonths ? Number(intervalMonths) : tasks[taskIndex].intervalMonths,
      description: description || tasks[taskIndex].description
    };

    // If approved, automatically schedule for all users who own this product model!
    if (status === "approved") {
      await connectToDatabase();
      const owners = await OwnedProduct.find({ productId });
      
      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + tasks[taskIndex].intervalMonths);

      for (const owner of owners) {
        // Create actual maintenance task in user owned fleet
        await MaintenanceTask.create({
          ownedProductId: owner._id,
          taskName: tasks[taskIndex].taskName,
          dueDate,
          status: "pending"
        });
      }
    }

    return NextResponse.json(tasks[taskIndex], { status: 200 });
  } catch (error: any) {
    console.error("Template update error:", error);
    return NextResponse.json({ message: "Failed to update template" }, { status: 500 });
  }
}
