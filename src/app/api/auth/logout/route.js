import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { verifyToken } from "@/lib/jwt";

// Helper function to get client IP
function getClientIP(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const cfConnectingIp = request.headers.get("cf-connecting-ip");

  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  if (realIp) {
    return realIp;
  }
  if (cfConnectingIp) {
    return cfConnectingIp;
  }

  return "unknown";
}

// POST /api/auth/logout - Logout user
export async function POST(request) {
  try {
    await connectDB();

    const cookieStore = await cookies();

    // Get tokens from cookies
    const refreshToken = cookieStore.get("refreshToken")?.value;
    const sessionId = cookieStore.get("sessionId")?.value;

    let user = null;
    let tokenId = null;

    // If we have a refresh token, verify it and get user info
    if (refreshToken) {
      const tokenVerification = await verifyToken(refreshToken);

      if (
        tokenVerification.valid &&
        tokenVerification.payload.tokenType === "refresh"
      ) {
        const { payload } = tokenVerification;
        user = await User.findById(payload.id);
        tokenId = payload.tokenId;
      }
    }

    // If we have user and token info, revoke the refresh token and remove session
    if (user && tokenId) {
      // Revoke the specific refresh token
      await user.revokeRefreshToken(tokenId);

      // Remove the session
      if (sessionId) {
        await user.removeSession(sessionId);
      }
    }

    // Create response
    const response = NextResponse.json({
      success: true,
      message: "Logged out successfully",
      data: {
        loggedOut: true,
        timestamp: new Date().toISOString(),
      },
    });

    // Clear all authentication cookies
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0,
      path: "/",
    };

    cookieStore.set({
      name: "accessToken",
      value: "",
      ...cookieOptions,
    });

    cookieStore.set({
      name: "refreshToken",
      value: "",
      ...cookieOptions,
    });

    cookieStore.set({
      name: "sessionId",
      value: "",
      ...cookieOptions,
    });

    return response;
  } catch (error) {
    console.error("Logout error:", error);

    // Even if there's an error, we should still clear cookies
    const cookieStore = await cookies();
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0,
      path: "/",
    };

    cookieStore.set({
      name: "accessToken",
      value: "",
      ...cookieOptions,
    });

    cookieStore.set({
      name: "refreshToken",
      value: "",
      ...cookieOptions,
    });

    cookieStore.set({
      name: "sessionId",
      value: "",
      ...cookieOptions,
    });

    return NextResponse.json({
      success: true,
      message: "Logged out successfully (with cleanup)",
      data: {
        loggedOut: true,
        timestamp: new Date().toISOString(),
      },
    });
  }
}

// DELETE /api/auth/logout - Alternative logout method
export async function DELETE(request) {
  return POST(request);
}

// GET /api/auth/logout - Get logout endpoint info
export async function GET(request) {
  return NextResponse.json({
    success: true,
    message: "Logout endpoint is available",
    data: {
      description:
        "Use this endpoint to logout and clear authentication tokens",
      methods: ["POST", "DELETE"],
      actions: [
        "Revoke refresh token",
        "Remove active session",
        "Clear authentication cookies",
      ],
    },
  });
}
