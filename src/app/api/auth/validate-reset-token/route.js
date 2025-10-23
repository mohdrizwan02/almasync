import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { validateResetTokenSchema } from "@/schemas/auth.schema";

export async function POST(request) {
  console.log(
    "🔐 POST /api/auth/validate-reset-token - Validating password reset token"
  );

  try {
    await connectDB();

    const body = await request.json();
    console.log("📝 Request body received:", {
      hasToken: !!body.token,
    });

    // Validate request data
    const validation = validateResetTokenSchema.safeParse(body);
    if (!validation.success) {
      console.log("❌ Validation failed:", validation.error.errors);
      return NextResponse.json(
        {
          success: false,
          message: "Invalid token format",
          errors: validation.error.errors,
        },
        { status: 400 }
      );
    }

    const { token } = validation.data;

    // Find user by reset token
    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetTokenExpiry: { $gt: new Date() },
    });

    if (!user) {
      console.log("❌ Invalid or expired token");
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or expired reset token",
        },
        { status: 401 }
      );
    }

    console.log("✅ Valid reset token found for user:", {
      uid: user.uid,
      email: user.email,
      tokenExpiry: user.passwordResetTokenExpiry,
    });

    // Token is valid
    return NextResponse.json({
      success: true,
      message: "Reset token is valid",
      data: {
        email: user.email,
        expiresAt: user.passwordResetTokenExpiry,
      },
    });
  } catch (error) {
    console.error("❌ Error in validate-reset-token:", error);
    console.error("🔍 Error stack:", error.stack);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error. Please try again later.",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}
