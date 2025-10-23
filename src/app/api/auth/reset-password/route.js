import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { resetPasswordWithTokenSchema } from "@/schemas/auth.schema";

export async function POST(request) {
  console.log(
    "🔐 POST /api/auth/reset-password - Token-based password reset execution"
  );

  try {
    await connectDB();

    const body = await request.json();
    console.log("📝 Request body received:", {
      hasToken: !!body.token,
      hasNewPassword: !!body.newPassword,
    });

    // Validate request data
    const validation = resetPasswordWithTokenSchema.safeParse(body);
    if (!validation.success) {
      console.log("❌ Validation failed:", validation.error.errors);
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data",
          errors: validation.error.errors,
        },
        { status: 400 }
      );
    }

    const { token, newPassword } = validation.data;

    // Find user by reset token
    const user = await User.findOne({
      passwordResetToken: token,
    });

    if (!user) {
      console.log("❌ User not found for reset token");
      return NextResponse.json(
        {
          success: false,
          message: "Invalid reset token.",
        },
        { status: 404 }
      );
    }

    console.log("👤 User found:", {
      uid: user.uid,
      email: user.email,
      hasResetToken: !!user.passwordResetToken,
      tokenExpiry: user.passwordResetTokenExpiry,
    });

    // Verify the reset token
    const tokenVerification = user.verifyPasswordResetToken(token);
    if (!tokenVerification.valid) {
      console.log("❌ Token verification failed:", tokenVerification.reason);

      if (tokenVerification.reason === "Reset token expired") {
        // Clear expired token data
        user.clearPasswordResetData();
        await user.save();

        return NextResponse.json(
          {
            success: false,
            message:
              "Password reset session has expired. Please request a new password reset.",
          },
          { status: 401 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          message: "Invalid reset token.",
        },
        { status: 400 }
      );
    }

    console.log("✅ Password reset token is valid");

    // Check if new password is different from current password
    const isSamePassword = await user.isPasswordCorrect(newPassword);
    if (isSamePassword) {
      console.log("❌ New password is same as current password");
      return NextResponse.json(
        {
          success: false,
          message: "New password must be different from your current password.",
        },
        { status: 400 }
      );
    }

    // Update password (will be hashed by pre-save middleware)
    user.password = newPassword;

    // Clear all password reset data
    user.clearPasswordResetData();

    // Reset login attempts since password was successfully changed
    await user.resetLoginAttempts();

    // Optionally revoke all refresh tokens to force re-login on all devices
    await user.revokeAllRefreshTokens();

    // Clear all active sessions to force re-login
    await user.clearAllSessions();

    await user.save();

    console.log("✅ Password reset completed successfully");
    console.log("🔄 All sessions cleared - user will need to log in again");

    return NextResponse.json({
      success: true,
      message:
        "Password has been reset successfully. You can now log in with your new password.",
      data: {
        email: user.email,
        resetAt: new Date().toISOString(),
        requiresReLogin: true,
      },
    });
  } catch (error) {
    console.error("❌ Error in reset-password:", error);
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
