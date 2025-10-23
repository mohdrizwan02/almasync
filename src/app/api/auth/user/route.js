import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { verifyToken, generateAccessToken } from "@/lib/jwt";

export async function GET(request) {
  try {
    connectDB();
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;

    if (!accessToken) {
      return NextResponse.json({
        data: null,
        success: false,
      });
    }

    const tokenData = await verifyToken(accessToken);

    if (!tokenData.valid) {
      return NextResponse.json({
        success: false,
      });
    }

    const user = await User.findById(tokenData.payload.id).select(
      "_id uid email role firstName lastName profileImage isProfileComplete isProfileVerified college degree department admissionYear passoutYear"
    );

    if (!user) {
      return NextResponse.json({
        success: false,
      });
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        uid: user.uid,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImage: user.profileImage || "",
        isProfileComplete: user.isProfileComplete,
        isProfileVerified: user.isProfileVerified,
      },
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
    });
  }
}
