import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { forgotPasswordRequestSchema } from "@/schemas/auth.schema";
import { emailService } from "@/lib/emailService";

export async function POST(request) {
  console.log(
    "🔐 POST /api/auth/forgot-password - Password reset link request"
  );

  try {
    await connectDB();

    const body = await request.json();
    console.log("📝 Request body received:", {
      email: body.email,
    });

    // Validate request data
    const validation = forgotPasswordRequestSchema.safeParse(body);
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

    const { email } = validation.data;

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      console.log("❌ User not found for email:", email);
      // Don't reveal that user doesn't exist for security
      return NextResponse.json({
        success: true,
        message:
          "If an account with that email exists, a password reset link has been sent.",
      });
    }

    console.log("👤 User found:", {
      uid: user.uid,
      email: user.email,
      name: `${user.firstName} ${user.lastName}`,
    });

    // Check if user can request password reset (rate limiting)
    const canRequest = user.canRequestPasswordReset();
    if (!canRequest.canRequest) {
      console.log("🚫 Rate limit exceeded:", canRequest);

      if (canRequest.reason === "Rate limit exceeded") {
        return NextResponse.json(
          {
            success: false,
            message: `Please wait ${canRequest.remainingTime} seconds before requesting another password reset.`,
          },
          { status: 429 }
        );
      }

      if (canRequest.reason === "Daily limit exceeded") {
        return NextResponse.json(
          {
            success: false,
            message:
              "Daily password reset limit exceeded. Please try again tomorrow or contact support.",
          },
          { status: 429 }
        );
      }
    }

    // Generate secure reset token
    const resetToken = user.generatePasswordResetToken();
    console.log(
      "🔑 Reset token generated:",
      resetToken.substring(0, 10) + "..."
    );

    // Increment password reset attempts for rate limiting
    await user.incrementPasswordResetAttempts();

    // Save user with token data
    await user.save();
    console.log("💾 User saved with reset token data");

    // Send password reset email with secure link
    console.log("📧 Attempting to send password reset email...");
    const emailResult = await emailService.sendPasswordResetEmail(
      user.email,
      user.firstName,
      user.lastName,
      resetToken,
      user.passwordResetTokenExpiry
    );

    if (emailResult.success) {
      console.log(
        "✅ Password reset email sent successfully:",
        emailResult.messageId
      );

      return NextResponse.json({
        success: true,
        message: "Password reset link has been sent to your email address.",
        data: {
          email: user.email,
          expiresIn: 3600, // 1 hour in seconds
        },
      });
    } else {
      console.log("⚠️ Email sending failed but token generated:", emailResult);

      // Even if email fails, we still generated the token
      return NextResponse.json({
        success: true,
        message:
          "Password reset link has been generated (email delivery may be delayed)",
        data: {
          email: user.email,
          expiresIn: 3600,
        },
        emailWarning:
          "Email delivery may be delayed. Please check your spam folder.",
      });
    }
  } catch (error) {
    console.error("❌ Error in forgot-password:", error);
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
