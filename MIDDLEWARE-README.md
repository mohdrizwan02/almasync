# JWT Middleware & Role-Based Access Control

This document explains the JWT middleware implementation for AlmaSync that provides authentication and role-based access control.

## 🏗️ System Overview

The middleware system provides:

- **JWT Token Authentication** - Validates access tokens from cookies
- **Role-Based Access Control** - Restricts access based on user roles
- **Automatic Redirects** - Redirects unauthorized users to appropriate login pages
- **User Information Injection** - Adds user data to request headers for API routes

## 🔧 Components

### 1. Middleware (`src/middleware.js`)

The main middleware that runs on every request to protected routes.

**Key Features:**

- Extracts JWT access token from cookies
- Verifies token signature and expiration
- Extracts user information (ID, UID, email, role)
- Implements role-based route protection
- Adds user headers for API route consumption

**Route Categories:**

- **Public Routes** - No authentication required
- **User Routes** - Requires student/alumni/admin role
- **Admin Routes** - Requires admin role only

### 2. Auth Utilities (`src/lib/auth-utils.js`)

Helper functions for server-side authentication in API routes.

**Available Functions:**

- `getAuthenticatedUser()` - Get user from middleware headers
- `requireAuth()` - Require any authenticated user
- `requireRole(roles)` - Require specific role(s)
- `requireAdmin()` - Require admin role
- `hasRole(role)` - Check if user has role
- `isAdmin()`, `isStudent()`, `isAlumni()` - Role checkers

### 3. User API Route (`src/app/api/auth/user/route.js`)

Provides authenticated user information for frontend consumption.

## 🛣️ Route Protection

### Public Routes (No Auth Required)

```javascript
const publicRoutes = [
  "/login",
  "/register",
  "/login-admin",
  "/reset-password",
  "/forgot-password",
];
```

### User Routes (Student/Alumni/Admin Access)

```javascript
const userRoutes = [
  "/", // Dashboard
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
```

### Admin Routes (Admin Only)

```javascript
const adminRoutes = [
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
];
```

## 🔐 Authentication Flow

### 1. Token Verification

```javascript
// Extract token from cookies
const accessToken = request.cookies.get("accessToken")?.value;

// Verify JWT token
const { payload } = await jwtVerify(accessToken, secret);

// Extract user info
const { userId, uid, email, role } = payload;
```

### 2. Role-Based Access

```javascript
// Admin route protection
if (isAdminRoute && userRole !== "admin") {
  return redirect("/login");
}

// User route protection
if (isUserRoute && !["student", "alumni", "admin"].includes(userRole)) {
  return redirect("/login");
}
```

### 3. User Header Injection

```javascript
// Add user info to request headers
const requestHeaders = new Headers(request.headers);
requestHeaders.set("x-user-id", userId);
requestHeaders.set("x-user-uid", userUid);
requestHeaders.set("x-user-email", userEmail);
requestHeaders.set("x-user-role", userRole);
```

## 🚀 Usage Examples

### In API Routes

#### Basic Authentication

```javascript
import { requireAuth } from "@/lib/auth-utils";

export async function GET(request) {
  const authResult = requireAuth(request);
  if (authResult.error) {
    return authResult.error;
  }

  const user = authResult.user;
  // Use authenticated user info
}
```

#### Role-Based Protection

```javascript
import { requireAdmin, requireRole } from "@/lib/auth-utils";

// Admin only
export async function POST(request) {
  const authResult = requireAdmin();
  if (authResult.error) {
    return authResult.error;
  }

  // Admin-only logic
}

// Multiple roles
export async function PUT(request) {
  const authResult = requireRole(["admin", "alumni"]);
  if (authResult.error) {
    return authResult.error;
  }

  // Admin or alumni logic
}
```

#### Direct User Access

```javascript
import { getAuthenticatedUser, isAdmin } from "@/lib/auth-utils";

export async function GET(request) {
  const user = getAuthenticatedUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isAdmin()) {
    // Admin-specific logic
  }

  // Regular user logic
}
```

### In Frontend Components

#### Using AuthContext

```jsx
import { useAuth } from "@/hooks/useAuth";

function MyComponent() {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <div>Not authenticated</div>;

  return (
    <div>
      <h1>Welcome, {user.fullName}!</h1>
      <p>Role: {user.role}</p>
      {user.role === "admin" && <AdminPanel />}
    </div>
  );
}
```

## 🧪 Testing

### Test Authentication

Visit `/middleware-test` to see the middleware in action:

- Shows user information extracted from JWT token
- Displays role-based access status
- Tests API route authentication

### Manual Testing

1. **No Token**: Visit protected route → Redirect to login
2. **Valid Token**: Visit protected route → Access granted
3. **Invalid Role**: Student visits admin route → Redirect to login
4. **Expired Token**: Visit any route → Redirect to login

## 🔍 Debugging

The middleware includes comprehensive logging:

```javascript
console.log("🔍 Middleware processing path:", path);
console.log("📍 Route analysis:", { isPublic, isAdmin, isUser });
console.log("✅ Token verified successfully:", userInfo);
console.log("✅ Admin access granted");
```

### Common Issues

1. **Redirects not working**: Check route matching in `config.matcher`
2. **Token not found**: Verify cookie name and domain settings
3. **Role access denied**: Check user role in database vs. JWT payload
4. **Headers missing**: Ensure middleware runs before API routes

## 🔒 Security Features

- **JWT Signature Verification** - Prevents token tampering
- **Token Expiration** - Automatic session timeout (1 hour)
- **Role Validation** - Server-side role checking
- **Secure Cookies** - HttpOnly, Secure, SameSite protection
- **Error Handling** - No sensitive information exposure
- **Rate Limiting** - Built into existing auth routes

## 📝 Configuration

### Environment Variables

```env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=production
```

### Middleware Config

The `config.matcher` array defines which routes the middleware processes:

```javascript
export const config = {
  matcher: [
    "/",
    "/protected-route/:path*",
    "/admin/:path*",
    "/api/protected/:path*",
  ],
};
```

## 🔄 Integration with Existing System

The middleware integrates seamlessly with:

- **JWT Utils** (`src/lib/jwt.js`) - Token generation/verification
- **User Model** (`src/models/User.js`) - User data and roles
- **Auth Routes** (`src/app/api/auth/`) - Login/logout/refresh
- **AuthContext** (`src/contexts/AuthContext.jsx`) - Frontend state
- **Navbar** (`src/components/Navbar.jsx`) - User display

This comprehensive middleware system provides secure, role-based access control across the entire AlmaSync application.
