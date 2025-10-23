import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secretKey = process.env.JWT_TOKEN_SECRET;
const key = new TextEncoder().encode(secretKey);

export async function generateAccessToken(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(key);
}

export async function generateRefreshToken(payload, rememberMe = false) {
  const expirationTime = rememberMe ? "30d" : "7d";

  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expirationTime)
    .sign(key);
}

export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    });
    return { valid: true, payload };
  } catch (error) {
    return { valid: false, error: error.message };
  }
}

export function setTokenCookie(name, token, maxAge) {
  const cookieStore = cookies();

  cookieStore.set({
    name,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge,
    path: "/",
  });
}

export function getTokenFromCookie(name) {
  const cookieStore = cookies();
  return cookieStore.get(name)?.value;
}

export function removeTokenCookie(name) {
  const cookieStore = cookies();

  cookieStore.set({
    name,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
}
