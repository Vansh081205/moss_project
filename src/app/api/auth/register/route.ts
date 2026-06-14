import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";
import { User, Company } from "@/models";

export async function POST(req: Request) {
  try {
    const { name, email, password, role, companyName } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
    }

    await connectToDatabase();

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ message: "User already exists" }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    let companyId = null;

    // If role is company, create the company first
    if (role === "company") {
      if (!companyName) {
        return NextResponse.json({ message: "Company name is required for manufacturers" }, { status: 400 });
      }
      
      const newCompany = await Company.create({
        name: companyName,
      });
      
      companyId = newCompany._id;
    }

    // Create the user
    await User.create({
      name,
      email,
      password: hashedPassword,
      role: role === "company" ? "CompanyAdmin" : "User",
      companyId,
    });

    return NextResponse.json({ message: "User created successfully" }, { status: 201 });

  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
