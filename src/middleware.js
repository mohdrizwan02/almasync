import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const DEBUG_MODE = process.env.NODE_ENV === "development";

async function verifyToken(token, secret) {
  try {
    if (!token) {
      return null;
    }

    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });

    return payload;
  } catch (error) {
    if (DEBUG_MODE) {
      console.error("❌ Token verification failed:", error.message);
    }
    return null;
  }
}

export async function middleware(request) {
  const path = request.nextUrl.pathname;

  // Get tokens from cookies - support both user and admin tokens
  const accessToken = request.cookies.get("accessToken")?.value;

  const TOKEN_SECRET = process.env.JWT_TOKEN_SECRET;

  const secret = new TextEncoder().encode(TOKEN_SECRET);

  let user = null;

  if (accessToken) {
    const payload = await verifyToken(accessToken, secret);
    if (payload) {
      user = {
        userId: payload.id,
        uid: payload.uid,
        role: payload.role,
        email: payload.email,
        sessionId: payload.sessionId,
        firstName: payload.firstName,
        lastName: payload.lastName,
      };
    }
  }

  const userRoutes = [
    "/alumni-directory",
    "/student-directory",
    "/job-portal",
    "/internship-portal",
    "/mentorships",
    "/workshops-webinars",
    "/messaging",
    "/profile",
    "/notifications",
    "/feed",
  ];

  const adminRoutes = [
    "/admin",
    "/admin/alumni",
    "/admin/alumni-directory",
    "/admin/alumni-analytics",
    "/admin/students",
    "/admin/student-directory",
    "/admin/student-analytics",
    "/admin/jobs",
    "/admin/job-analytics",
    "/admin/internships",
    "/admin/internship-analytics",
    "/admin/mentorships",
    "/admin/mentorship-analytics",
  ];

  const isPublicPath =
    path === "/login" ||
    path === "/register" ||
    path === "/login/admin" ||
    path === "/reset-password" ||
    path === "/forgot-password" ||
    path.startsWith("/reset-password");

  // Determine route type
  const isAdminRoute =
    adminRoutes.some((route) => path.startsWith(route)) ||
    path.startsWith("/admin");

  let isUserRoute = userRoutes.some((route) => path.startsWith(route));
  isUserRoute = isUserRoute || path === "/";

  if (DEBUG_MODE) {
    console.log(`🔍 Processing path: ${path}`);
    console.log(
      `📍 Route type: Public=${isPublicPath}, Admin=${isAdminRoute}, User=${isUserRoute}`
    );
    if (user) {
      console.log(`� User authenticated: ${user.userId} (${user.role})`);
    }
  }

  if (user) {
    if (DEBUG_MODE) {
      console.log(
        `✅ Authenticated user: ${user.userId}, Role: ${user.role}, Path: ${path}`
      );
    }

    // Redirect authenticated users away from login pages
    if (isPublicPath) {
      const redirectPath = user.role === "admin" ? "/admin" : "/";
      if (DEBUG_MODE) {
        console.log(
          `🔄 Redirecting authenticated ${user.role} from ${path} to ${redirectPath}`
        );
      }
      return NextResponse.redirect(new URL(redirectPath, request.url));
    }

    if (isAdminRoute && user.role !== "admin") {
      if (DEBUG_MODE) {
        console.log(
          `❌ Access denied: ${user.role} tried to access admin route ${path}`
        );
      }
      return NextResponse.redirect(new URL("/", request.url));
    }

    if (isUserRoute && !["student", "alumni"].includes(user.role)) {
      if (DEBUG_MODE) {
        console.log(
          `❌ Access denied: ${user.role} tried to access user route ${path}`
        );
      }
      return NextResponse.redirect(new URL("/admin", request.url));
    }

    // Add user information to request headers for API consumption
    const response = NextResponse.next();
    response.headers.set("x-user-id", user.userId);
    response.headers.set("x-user-uid", user.uid || "");
    response.headers.set("x-user-role", user.role);
    response.headers.set("x-user-email", user.email || "");
    response.headers.set("x-session-id", user.sessionId || "");
    response.headers.set("x-token-id", user.tokenId || "");

    if (DEBUG_MODE) {
      console.log("📤 User headers added to request");
    }

    return response;
  } else {
    // Handle unauthenticated users
    if (!isPublicPath) {
      const loginUrl = isAdminRoute ? "/login-admin" : "/login";

      if (DEBUG_MODE) {
        console.log(
          `🔐 Unauthenticated access to ${path}, redirecting to ${loginUrl}`
        );
      }

      return NextResponse.redirect(new URL(loginUrl, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Dashboard
    "/",

    // User routes
    "/alumni-directory",
    "/student-directory",
    "/job-portal",
    "/internship-portal",
    "/mentorships",
    "/workshops-webinars",
    "/messaging",
    "/profile",
    "/notifications",
    "/feed",

    // Admin routes
    "/admin",
    "/admin/alumni",
    "/admin/alumni-analytics",
    "/admin/students",
    "/admin/student-analytics",
    "/admin/jobs",
    "/admin/job-analytics",
    "/admin/internships",
    "/admin/internship-analytics",
    "/admin/mentorships",
    "/admin/mentorship-analytics",
    "/admin/register-admin",

    // Auth routes for redirection handling
    "/login",
    "/register",
    "/login/admin",
    "/reset-password",
    "/forgot-password",
    "/unauthorized",

    // Test routes
    "/middleware-test",
  ],
};
