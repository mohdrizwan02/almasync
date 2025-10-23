import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { registerSchema } from "@/schemas/register.schema";
import { emailService } from "@/lib/emailService";

// POST /api/auth/register - Register a new user
export async function POST(request) {
  try {
    await connectDB();

    // Parse request body
    const body = await request.json();

    // Validate input data using Zod schema
    const validationResult = registerSchema.safeParse(body);

    console.log(validationResult);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      firstName,
      lastName,
      email,
      password,
      uid,
      degree,
      department,
      admissionYear,
      passoutYear,
    } = validationResult.data;

    // Check if user already exists (email or uid)
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { uid: uid.toLowerCase() }],
    });

    if (existingUser) {
      const field =
        existingUser.email === email.toLowerCase() ? "email" : "UID";
      return NextResponse.json(
        {
          success: false,
          message: `User with this ${field} already exists`,
        },
        { status: 409 }
      );
    }

    // Determine role based on passout year
    const currentYear = new Date().getFullYear();
    const role = passoutYear <= currentYear ? "alumni" : "student";

    // Create new user
    const newUser = new User({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      password, // Will be hashed by the pre-save middleware
      uid: uid.toLowerCase().trim(),
      degree,
      department,
      admissionYear,
      passoutYear,
      role,
      college: "BVRIT", // Default college as per your register page logic
      isActive: false, // Admin must activate
      isProfileVerified: false, // Admin must verify
      isProfileComplete: false,
      loginAttempts: {
        count: 0,
      },
      refreshTokens: [],
      activeSessions: [],
    });

    // Save user to database
    await newUser.save();

    // Send registration welcome email with verification notice
    let emailSent = false;
    let emailError = null;

    // Validate required fields for email
    if (
      !newUser.email ||
      !newUser.firstName ||
      !newUser.lastName ||
      !newUser.role
    ) {
      console.warn(`⚠️ Missing required fields for email service:`, {
        email: !!newUser.email,
        firstName: !!newUser.firstName,
        lastName: !!newUser.lastName,
        role: !!newUser.role,
      });
      emailError = "Missing required user information for email";
    } else {
      try {
        console.log(
          `📧 Attempting to send registration email to: ${newUser.email}`
        );

        const emailResult = await emailService.sendRegistrationEmail(
          newUser.email,
          newUser.firstName,
          newUser.lastName,
          newUser.role
        );

        if (emailResult.success) {
          console.log(
            `✅ Registration email sent successfully to: ${newUser.email}`
          );
          console.log(`📧 Message ID: ${emailResult.messageId}`);
          emailSent = true;
        } else {
          console.warn(`⚠️ Email sending failed: ${emailResult.message}`);
          throw new Error(emailResult.message || "Email sending failed");
        }
      } catch (error) {
        // Log error but don't fail registration if email fails
        console.error(
          `⚠️ Failed to send registration email to ${newUser.email}:`,
          error.message
        );
        emailError = error.message;

        // In production, you might want to add this to a queue for retry
        // For now, we just log the error and continue

        // Additional logging for debugging
        console.error("Email service error details:", {
          userId: newUser._id,
          userEmail: newUser.email,
          userName: `${newUser.firstName} ${newUser.lastName}`,
          userRole: newUser.role,
          errorType: error.constructor.name,
          errorMessage: error.message,
          timestamp: new Date().toISOString(),
        });
      }
    } // Remove password from response
    const userResponse = {
      _id: newUser._id,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      email: newUser.email,
      uid: newUser.uid,
      role: newUser.role,
      degree: newUser.degree,
      department: newUser.department,
      admissionYear: newUser.admissionYear,
      passoutYear: newUser.passoutYear,
      college: newUser.college,
      isActive: newUser.isActive,
      isProfileVerified: newUser.isProfileVerified,
      isProfileComplete: newUser.isProfileComplete,
      createdAt: newUser.createdAt,
    };

    // Prepare response message
    let responseMessage =
      "Registration successful! Please check your email for further instructions. Your account is pending admin verification.";

    if (!emailSent) {
      responseMessage +=
        " Note: Welcome email could not be sent, but your registration is complete.";
    }

    return NextResponse.json(
      {
        success: true,
        message: responseMessage,
        data: {
          user: userResponse,
          emailSent: emailSent,
          ...(emailError && { emailError: "Email delivery failed" }),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);

    // Handle MongoDB validation errors
    if (error.name === "ValidationError") {
      const validationErrors = {};
      Object.keys(error.errors).forEach((key) => {
        validationErrors[key] = error.errors[key].message;
      });

      return NextResponse.json(
        {
          success: false,
          message: "Validation error",
          errors: validationErrors,
        },
        { status: 400 }
      );
    }

    // Handle MongoDB duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      const value = error.keyValue[field];

      return NextResponse.json(
        {
          success: false,
          message: `User with this ${field} already exists`,
          field: field,
          value: value,
        },
        { status: 409 }
      );
    }

    // Handle other errors
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error. Please try again later.",
      },
      { status: 500 }
    );
  }
}
