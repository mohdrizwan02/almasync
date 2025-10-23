import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { verifyToken, generateAccessToken } from "@/lib/jwt";
import { success } from "zod";

// Helper function to create user payload for JWT
function createUserPayload(user) {
  return {
    id: user._id.toString(),
    uid: user.uid,
    email: user.email,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
    isProfileComplete: user.isProfileComplete,
    isProfileVerified: user.isProfileVerified,
  };
}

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

// POST /api/auth/refresh - Refresh access token
export async function POST(request) {
  try {
    await connectDB();

    // Get refresh token from cookies or request body
    const cookieStore = await cookies();
    let refreshToken = cookieStore.get("refreshToken")?.value;

    if (!refreshToken) {
      const body = await request.json();
      refreshToken = body.refreshToken;
    }

    if (!refreshToken) {
      return NextResponse.json(
        {
          success: false,
          message: "Refresh token not provided",
        },
        { status: 401 }
      );
    }

    // Verify refresh token
    const tokenVerification = await verifyToken(refreshToken);

    if (!tokenVerification.valid) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or expired refresh token",
        },
        { status: 401 }
      );
    }

    const { payload } = tokenVerification;

    // Check if token type is refresh
    if (payload.tokenType !== "refresh") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid token type",
        },
        { status: 401 }
      );
    }

    // Find user
    const user = await User.findById(payload.id);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        { status: 404 }
      );
    }

    // Check if refresh token exists and is valid in database
    const isTokenValid = user.isRefreshTokenValid(payload.tokenId);

    if (!isTokenValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Refresh token has been revoked or expired",
        },
        { status: 401 }
      );
    }

    if (!user.isProfileVerified) {
      return NextResponse.json(
        {
          success: false,
          message: "Account is not verified",
        },
        { status: 403 }
      );
    }

    // Create new user payload
    const userPayload = createUserPayload(user);

    // Generate new access token with same session ID
    const newAccessToken = await generateAccessToken({
      ...userPayload,
      sessionId: payload.sessionId,
      tokenType: "access",
    });

    // Update session access time
    await user.updateSessionAccess(payload.sessionId);

    // Update last active
    user.lastActive = new Date();
    await user.save();

    // Get user data without sensitive fields
    const userData = {
      _id: user._id,
      uid: user.uid,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isProfileVerified: user.isProfileVerified,
      isProfileComplete: user.isProfileComplete,

      lastActive: user.lastActive,
    };

    // Create response
    const response = NextResponse.json({
      success: true,
      message: "Access token refreshed successfully",
      data: {
        user: userData,
        accessToken: newAccessToken,
        tokenType: "Bearer",
        expiresIn: 3600, // 1 hour
      },
    });

    // Set new access token cookie
    cookieStore.set({
      name: "accessToken",
      value: newAccessToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60, // 1 hour
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Refresh token error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error. Please try again later.",
      },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const cookieStore = await cookies();
    let refreshToken = cookieStore.get("refreshToken")?.value;

    if (refreshToken) {
      return NextResponse.json({
        success: true,
        message: "Refresh token is present",
      });
    } else {
      return NextResponse.json({
        success: false,
        message: "Refresh token is not present",
      });
    }
  } catch (error) {
    console.error("Error checking refresh token:", error);
    return NextResponse.json({
      success: false,
      message: "Internal server error",
    });
  }
}
