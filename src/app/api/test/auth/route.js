import { NextResponse } from "next/server";
import { requireAdmin, requireAuth, getUser } from "@/lib/auth-helpers";

/**
 * GET /api/test/auth - Test authentication functions
 */
export async function GET(request) {
  try {
    // Test admin authentication
    const adminCheck = await requireAdmin(request);

    return NextResponse.json({
      success: true,
      message: "Auth helpers working correctly",
      data: {
        isAdmin: adminCheck.success,
        adminData: adminCheck.success ? adminCheck.admin : null,
        error: adminCheck.success ? null : adminCheck.message,
      },
    });
  } catch (error) {
    console.error("❌ Auth test error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Auth test failed",
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      },
      { status: 500 }
    );
  }
}
