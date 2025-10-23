import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

/**
 * Extract and verify admin token from request
 * @param {Request} request - The incoming request
 * @returns {Object} - Admin data or error response
 */
export async function requireAdmin(request) {
  try {
    // Debug logging
    if (process.env.NODE_ENV === "development") {
      console.log("🔍 requireAdmin: Checking admin authentication");
    }

    // Get token from cookies
    const accessToken = request.cookies.get("accessToken")?.value;

    if (!accessToken) {
      if (process.env.NODE_ENV === "development") {
        console.log("❌ requireAdmin: No access token found");
      }
      return {
        success: false,
        message: "Admin authentication required - no token",
        status: 401,
      };
    }

    // Verify token
    const TOKEN_SECRET = process.env.JWT_TOKEN_SECRET;
    if (!TOKEN_SECRET) {
      console.error("❌ JWT_TOKEN_SECRET not configured");
      return {
        success: false,
        message: "Authentication service unavailable",
        status: 500,
      };
    }

    const secret = new TextEncoder().encode(TOKEN_SECRET);

    try {
      const { payload } = await jwtVerify(accessToken, secret, {
        algorithms: ["HS256"],
      });

      // Check if user has admin role
      if (payload.role !== "admin") {
        if (process.env.NODE_ENV === "development") {
          console.log(
            `❌ requireAdmin: User role '${payload.role}' is not admin`
          );
        }
        return {
          success: false,
          message: `Admin access required - current role: ${payload.role}`,
          status: 403,
        };
      }

      if (process.env.NODE_ENV === "development") {
        console.log(`✅ requireAdmin: Admin authenticated - ${payload.email}`);
      }

      // Return admin data
      return {
        success: true,
        admin: {
          userId: payload.id,
          uid: payload.uid,
          email: payload.email,
          firstName: payload.firstName,
          lastName: payload.lastName,
          role: payload.role,
          sessionId: payload.sessionId,
        },
      };
    } catch (jwtError) {
      console.error("❌ Token verification failed:", jwtError.message);
      return {
        success: false,
        message: "Invalid or expired token",
        status: 401,
      };
    }
  } catch (error) {
    console.error("❌ Admin authentication error:", error);
    return {
      success: false,
      message: "Authentication failed",
      status: 500,
    };
  }
}

/**
 * Require specific user role
 * @param {Request} request - The incoming request
 * @param {string|string[]} allowedRoles - Role(s) that are allowed
 * @returns {Object} - User data or error response
 */
export async function requireRole(request, allowedRoles) {
  try {
    // Get token from cookies
    const accessToken = request.cookies.get("accessToken")?.value;

    if (!accessToken) {
      return {
        success: false,
        message: "Authentication required",
        status: 401,
      };
    }

    // Verify token
    const TOKEN_SECRET = process.env.JWT_TOKEN_SECRET;
    if (!TOKEN_SECRET) {
      console.error("❌ JWT_TOKEN_SECRET not configured");
      return {
        success: false,
        message: "Authentication service unavailable",
        status: 500,
      };
    }

    const secret = new TextEncoder().encode(TOKEN_SECRET);

    try {
      const { payload } = await jwtVerify(accessToken, secret, {
        algorithms: ["HS256"],
      });

      // Normalize allowedRoles to array
      const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

      // Check if user has required role
      if (!roles.includes(payload.role)) {
        return {
          success: false,
          message: `Access denied. Required roles: ${roles.join(", ")}`,
          status: 403,
        };
      }

      // Return user data
      return {
        success: true,
        user: {
          userId: payload.id,
          uid: payload.uid,
          email: payload.email,
          firstName: payload.firstName,
          lastName: payload.lastName,
          role: payload.role,
          sessionId: payload.sessionId,
        },
      };
    } catch (jwtError) {
      console.error("❌ Token verification failed:", jwtError.message);
      return {
        success: false,
        message: "Invalid or expired token",
        status: 401,
      };
    }
  } catch (error) {
    console.error("❌ Role authentication error:", error);
    return {
      success: false,
      message: "Authentication failed",
      status: 500,
    };
  }
}

/**
 * Extract user data from request without role verification
 * @param {Request} request - The incoming request
 * @returns {Object} - User data or null
 */
export async function getUser(request) {
  try {
    // Get token from cookies
    const accessToken = request.cookies.get("accessToken")?.value;

    if (!accessToken) {
      return { success: false, user: null };
    }

    // Verify token
    const TOKEN_SECRET = process.env.JWT_TOKEN_SECRET;
    if (!TOKEN_SECRET) {
      return { success: false, user: null };
    }

    const secret = new TextEncoder().encode(TOKEN_SECRET);

    try {
      const { payload } = await jwtVerify(accessToken, secret, {
        algorithms: ["HS256"],
      });

      return {
        success: true,
        user: {
          userId: payload.id,
          uid: payload.uid,
          email: payload.email,
          firstName: payload.firstName,
          lastName: payload.lastName,
          role: payload.role,
          sessionId: payload.sessionId,
        },
      };
    } catch (jwtError) {
      return { success: false, user: null };
    }
  } catch (error) {
    return { success: false, user: null };
  }
}

/**
 * Check if user is authenticated (any role)
 * @param {Request} request - The incoming request
 * @returns {Object} - User data or error response
 */
export async function requireAuth(request) {
  try {
    // Get token from cookies
    const accessToken = request.cookies.get("accessToken")?.value;

    if (!accessToken) {
      return {
        success: false,
        message: "Authentication required",
        status: 401,
      };
    }

    // Verify token
    const TOKEN_SECRET = process.env.JWT_TOKEN_SECRET;
    if (!TOKEN_SECRET) {
      console.error("❌ JWT_TOKEN_SECRET not configured");
      return {
        success: false,
        message: "Authentication service unavailable",
        status: 500,
      };
    }

    const secret = new TextEncoder().encode(TOKEN_SECRET);

    try {
      const { payload } = await jwtVerify(accessToken, secret, {
        algorithms: ["HS256"],
      });

      // Return user data without role checking
      return {
        success: true,
        user: {
          userId: payload.id,
          uid: payload.uid,
          email: payload.email,
          firstName: payload.firstName,
          lastName: payload.lastName,
          role: payload.role,
          sessionId: payload.sessionId,
        },
      };
    } catch (jwtError) {
      console.error("❌ Token verification failed:", jwtError.message);
      return {
        success: false,
        message: "Invalid or expired token",
        status: 401,
      };
    }
  } catch (error) {
    console.error("❌ Authentication error:", error);
    return {
      success: false,
      message: "Authentication failed",
      status: 500,
    };
  }
}
