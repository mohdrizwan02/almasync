import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { adminRegistrationSchema } from "@/schemas/auth.schema";
import { requireAdmin } from "@/lib/auth-helpers";

/**
 * POST /api/auth/register-admin - Create a new admin user
 * This route should only be accessible by existing admin users
 */
export async function POST(request) {
  console.log("🔐 POST /api/auth/register-admin - Creating new admin user");

  try {
    await connectDB();

    // Parse and validate request body
    const body = await request.json();
    console.log("📝 Admin registration data received:", {
      email: body.email,
    });

    // Validate request data
    const validation = adminRegistrationSchema.safeParse(body);
    if (!validation.success) {
      console.log("❌ Validation failed:", validation.error.errors);
      return NextResponse.json(
        {
          success: false,
          message: "Invalid registration data",
          errors: validation.error.errors,
        },
        { status: 400 }
      );
    }

    const { email, password } = validation.data;

    // Check if admin already exists
    const existingAdmin = await User.findOne({
      $or: [{ email: email }, { uid: email.split("@")[0] }],
    });

    if (existingAdmin) {
      console.log("❌ Admin with this email already exists:", email);
      return NextResponse.json(
        {
          success: false,
          message: "Admin with this email already exists",
        },
        { status: 409 }
      );
    }

    // Generate UID from email prefix
    const uid = email.split("@")[0];
    console.log("🔑 Generated UID for new admin:", uid);

    // Create admin user with required fields
    const newAdmin = await User.create({
      uid: uid,
      email: email,
      password: password, // Password will be hashed by the pre-save hook
      firstName: "Admin", // Default first name
      lastName: "User", // Default last name
      role: "admin",

      isProfileVerified: true, // Admin should be verified by default
      isProfileComplete: true, // Admin profile is complete
    });

    if (!newAdmin) {
      console.log("❌ Error occurred while creating the admin");
      return NextResponse.json(
        {
          success: false,
          message: "Error occurred while creating the admin",
        },
        { status: 500 }
      );
    }

    console.log("✅ New admin created successfully:", {
      id: newAdmin._id,
      uid: newAdmin.uid,
      email: newAdmin.email,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Admin has been successfully created",
        data: {
          admin: {
            id: newAdmin._id,
            uid: newAdmin.uid,
            email: newAdmin.email,
            firstName: newAdmin.firstName,
            lastName: newAdmin.lastName,
            role: newAdmin.role,

            isProfileVerified: newAdmin.isProfileVerified,
            isProfileComplete: newAdmin.isProfileComplete,
            createdAt: newAdmin.createdAt,
          },
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("❌ Error in admin registration:", error);
    console.error("🔍 Error stack:", error.stack);

    // Handle mongoose validation errors
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => ({
        field: err.path,
        message: err.message,
      }));

      return NextResponse.json(
        {
          success: false,
          message: "Validation error",
          errors: errors,
        },
        { status: 400 }
      );
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern)[0];
      return NextResponse.json(
        {
          success: false,
          message: `Admin with this ${duplicateField} already exists`,
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/auth/register-admin - Get all admin users (for listing)
 * This route allows existing admins to view all admin accounts
 */
export async function GET(request) {
  console.log("🔐 GET /api/auth/register-admin - Fetching admin users");

  try {
    // Require admin authentication
    const authResult = await requireAdmin(request);
    if (!authResult.success) {
      console.log("❌ Admin authentication required");
      return NextResponse.json(
        { success: false, message: authResult.message },
        { status: authResult.status }
      );
    }

    const currentAdmin = authResult.admin;
    console.log("👑 Admin fetching admin list:", currentAdmin.uid);

    // Connect to database
    await connectDB();

    // Fetch all admin users (excluding sensitive data)
    const admins = await User.find(
      { role: "admin" },
      {
        password: 0, // Exclude password
        passwordResetToken: 0,
        passwordResetTokenExpiry: 0,
      }
    ).sort({ createdAt: -1 });

    console.log(`✅ Found ${admins.length} admin users`);

    return NextResponse.json({
      success: true,
      message: "Admin users fetched successfully",
      data: {
        admins: admins.map((admin) => ({
          id: admin._id,
          uid: admin.uid,
          email: admin.email,
          firstName: admin.firstName,
          lastName: admin.lastName,
          fullName: `${admin.firstName} ${admin.lastName}`,
          role: admin.role,
          isActive: admin.isActive,
          isProfileVerified: admin.isProfileVerified,
          isProfileComplete: admin.isProfileComplete,
          lastActive: admin.lastActive,
          createdAt: admin.createdAt,
        })),
        total: admins.length,
      },
    });
  } catch (error) {
    console.error("❌ Error fetching admin users:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
