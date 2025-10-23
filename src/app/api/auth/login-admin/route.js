import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { loginSchema } from "@/schemas/auth.schema";
import { generateAccessToken, generateRefreshToken } from "@/lib/jwt";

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

async function generateTokenPair(userPayload, rememberMe = false, sessionId) {
  const tokenId = uuidv4();

  // Add session and token IDs to payload
  const accessTokenPayload = {
    ...userPayload,
    sessionId,
    tokenType: "access",
  };

  const refreshTokenPayload = {
    ...userPayload,
    sessionId,
    tokenId,
    tokenType: "refresh",
  };

  const accessToken = await generateAccessToken(accessTokenPayload);
  const refreshToken = await generateRefreshToken(
    refreshTokenPayload,
    rememberMe
  );

  return {
    accessToken,
    refreshToken,
    refreshTokenId: tokenId,
    sessionId,
    tokenType: "Bearer",
    expiresIn: 3600, // 1 hour in seconds
  };
}

function getCookieOptions(type, rememberMe = false) {
  const isProduction = process.env.NODE_ENV === "production";

  const baseOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
  };

  if (type === "access") {
    return {
      ...baseOptions,
      maxAge: 60 * 60, // 1 hour
    };
  }

  if (type === "refresh") {
    return {
      ...baseOptions,
      maxAge: rememberMe ? 30 * 24 * 60 * 60 : 7 * 24 * 60 * 60, // 30 days or 7 days
    };
  }

  return baseOptions;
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

// POST /api/auth/login - User login
export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();

    const validationResult = loginSchema.safeParse(body);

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

    const { email, password, rememberMe = false } = validationResult.data;

    const user = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { uid: email.toLowerCase() }],
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid credentials",
        },
        { status: 401 }
      );
    }

    if (user.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Access denied. You do not have the necessary permissions to access this resource.",
        },
        { status: 403 }
      );
    }
    // Check if account is verified by admin
    if (!user.isProfileVerified) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Account verification pending. Your account is awaiting admin approval. Please check your email for more details.",
        },
        { status: 403 }
      );
    }

    // Check if account is locked
    if (user.isAccountLocked()) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Account temporarily locked due to too many failed login attempts. Please try again later.",
        },
        { status: 429 }
      );
    }

    // Verify password
    const passwordCorrect = await user.isPasswordCorrect(password);
    if (!passwordCorrect) {
      // Increment login attempts
      await user.incrementLoginAttempts();
      return NextResponse.json(
        {
          success: false,
          message: "Invalid password",
        },
        { status: 401 }
      );
    }

    // Reset login attempts on successful login
    if (user.loginAttempts.count > 0) {
      await user.resetLoginAttempts();
    }

    // Create user payload for JWT
    const userPayload = createUserPayload(user);

    // Create session ID first
    const sessionId = uuidv4();

    // Generate token pair with session ID
    const tokenData = await generateTokenPair(
      userPayload,
      rememberMe,
      sessionId
    );

    // Get client information
    const userAgent = request.headers.get("user-agent") || "Unknown Device";
    const ipAddress = getClientIP(request);

    // Store refresh token in database with session link
    const refreshTokenData = {
      token: tokenData.refreshToken,
      tokenId: tokenData.refreshTokenId,
      expiresAt: new Date(
        Date.now() +
          (rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000)
      ),
      userAgent: userAgent,
      ipAddress: ipAddress,
      rememberMe: rememberMe,
    };
    await user.addRefreshToken(refreshTokenData);

    // Add session tracking
    await user.addSession({
      sessionId,
      deviceInfo: userAgent,
      ipAddress: ipAddress,
    });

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
      message: "User has been successfully logged in",
      data: {
        user: userData,
        tokens: {
          accessToken: tokenData.accessToken,
          refreshToken: tokenData.refreshToken,
          tokenType: tokenData.tokenType,
          expiresIn: tokenData.expiresIn,
        },
        sessionId: sessionId,
      },
    });

    // Set cookies
    const cookieStore = cookies();

    // Set access token cookie
    cookieStore.set({
      name: "accessToken",
      value: tokenData.accessToken,
      ...getCookieOptions("access"),
    });

    // Set refresh token cookie
    cookieStore.set({
      name: "refreshToken",
      value: tokenData.refreshToken,
      ...getCookieOptions("refresh", rememberMe),
    });

    // Set session ID cookie
    cookieStore.set({
      name: "sessionId",
      value: sessionId,
      ...getCookieOptions("refresh", rememberMe),
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);

    // Handle specific errors
    if (error.name === "ValidationError") {
      return NextResponse.json(
        {
          success: false,
          message: "Validation error",
          errors: error.errors,
        },
        { status: 400 }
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

// GET /api/auth/login - Get login status or info
