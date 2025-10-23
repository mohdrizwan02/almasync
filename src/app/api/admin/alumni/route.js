import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { requireAdmin } from "@/lib/auth-helpers";

export async function GET(request) {
  try {
    // Require admin authentication
    const adminData = await requireAdmin(request);
    if (!adminData.success) {
      return NextResponse.json(
        { success: false, message: adminData.message },
        { status: adminData.status }
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);

    // Pagination parameters
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    // Search parameters
    const search = searchParams.get("search") || "";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";

    // Filter parameters
    const graduationYear = searchParams.get("graduationYear");
    const department = searchParams.get("department");
    const branch = searchParams.get("branch");
    const gender = searchParams.get("gender");
    const location = searchParams.get("location");
    const verificationStatus = searchParams.get("verificationStatus"); // verified, unverified, all
    const currentCompany = searchParams.get("currentCompany");
    const skills = searchParams.get("skills"); // comma-separated

    // Date range filters
    const registeredAfter = searchParams.get("registeredAfter");
    const registeredBefore = searchParams.get("registeredBefore");

    // Build the query for alumni only
    let query = { role: "alumni" };

    // Search functionality - search in multiple fields
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { rollNumber: { $regex: search, $options: "i" } },
        { currentCompany: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
        { bio: { $regex: search, $options: "i" } },
      ];
    }

    // Apply filters
    if (graduationYear) {
      query.graduationYear = graduationYear;
    }

    if (department) {
      query.department = { $regex: department, $options: "i" };
    }

    if (branch) {
      query.branch = { $regex: branch, $options: "i" };
    }

    if (gender) {
      query.gender = gender;
    }

    if (location) {
      query.location = { $regex: location, $options: "i" };
    }

    if (currentCompany) {
      query.currentCompany = { $regex: currentCompany, $options: "i" };
    }

    // Verification status filter
    if (verificationStatus === "verified") {
      query.isVerified = true;
    } else if (verificationStatus === "unverified") {
      query.isVerified = false;
    }
    // If "all" or not specified, don't add verification filter

    // Skills filter
    if (skills) {
      const skillsArray = skills.split(",").map((skill) => skill.trim());
      query.skills = {
        $in: skillsArray.map((skill) => new RegExp(skill, "i")),
      };
    }

    // Date range filters
    if (registeredAfter || registeredBefore) {
      query.createdAt = {};
      if (registeredAfter) {
        query.createdAt.$gte = new Date(registeredAfter);
      }
      if (registeredBefore) {
        query.createdAt.$lte = new Date(registeredBefore);
      }
    }

    // Build sort object
    let sort = {};
    if (sortBy === "name") {
      sort = {
        firstName: sortOrder === "asc" ? 1 : -1,
        lastName: sortOrder === "asc" ? 1 : -1,
      };
    } else if (sortBy === "graduationYear") {
      sort = { graduationYear: sortOrder === "asc" ? 1 : -1 };
    } else if (sortBy === "verificationStatus") {
      sort = { isVerified: sortOrder === "asc" ? 1 : -1 };
    } else {
      sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };
    }

    // Execute the query with pagination
    const [alumni, totalCount, stats] = await Promise.all([
      User.find(query)
        .select("-password -resetPasswordToken -resetPasswordExpiry")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
      // Get statistics
      User.aggregate([
        { $match: { role: "alumni" } },
        {
          $group: {
            _id: null,
            totalAlumni: { $sum: 1 },
            verifiedAlumni: {
              $sum: { $cond: [{ $eq: ["$isVerified", true] }, 1, 0] },
            },
            unverifiedAlumni: {
              $sum: { $cond: [{ $eq: ["$isVerified", false] }, 1, 0] },
            },
            graduationYears: { $addToSet: "$graduationYear" },
            departments: { $addToSet: "$department" },
            branches: { $addToSet: "$branch" },
            locations: { $addToSet: "$location" },
            companies: { $addToSet: "$currentCompany" },
          },
        },
      ]),
    ]);

    // Get aggregated filter options for frontend dropdowns
    const [graduationYears, departments, branches, locations, companies] =
      await Promise.all([
        User.distinct("graduationYear", {
          role: "alumni",
          graduationYear: { $ne: null, $ne: "" },
        }),
        User.distinct("department", {
          role: "alumni",
          department: { $ne: null, $ne: "" },
        }),
        User.distinct("branch", {
          role: "alumni",
          branch: { $ne: null, $ne: "" },
        }),
        User.distinct("location", {
          role: "alumni",
          location: { $ne: null, $ne: "" },
        }),
        User.distinct("currentCompany", {
          role: "alumni",
          currentCompany: { $ne: null, $ne: "" },
        }),
      ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return NextResponse.json({
      success: true,
      data: {
        alumni,
        pagination: {
          currentPage: page,
          totalPages,
          totalCount,
          limit,
          hasNextPage,
          hasPrevPage,
          from: skip + 1,
          to: Math.min(skip + limit, totalCount),
        },
        statistics: stats[0] || {
          totalAlumni: 0,
          verifiedAlumni: 0,
          unverifiedAlumni: 0,
          graduationYears: [],
          departments: [],
          branches: [],
          locations: [],
          companies: [],
        },
        filters: {
          graduationYears: graduationYears
            .filter((year) => year)
            .sort((a, b) => b - a),
          departments: departments.filter((dept) => dept).sort(),
          branches: branches.filter((branch) => branch).sort(),
          locations: locations.filter((loc) => loc).sort(),
          companies: companies.filter((company) => company).sort(),
        },
        appliedFilters: {
          search,
          graduationYear,
          department,
          branch,
          gender,
          location,
          verificationStatus,
          currentCompany,
          skills,
          registeredAfter,
          registeredBefore,
          sortBy,
          sortOrder,
        },
      },
    });
  } catch (error) {
    console.error("❌ Alumni directory API error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch alumni directory",
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      },
      { status: 500 }
    );
  }
}

// Update alumni verification status
export async function PUT(request) {
  try {
    // Require admin authentication
    const adminData = await requireAdmin(request);
    if (!adminData.success) {
      return NextResponse.json(
        { success: false, message: adminData.message },
        { status: adminData.status }
      );
    }

    await connectDB();

    const { alumniId, isVerified } = await request.json();

    if (!alumniId) {
      return NextResponse.json(
        { success: false, message: "Alumni ID is required" },
        { status: 400 }
      );
    }

    // Update the alumni verification status
    const updatedAlumni = await User.findOneAndUpdate(
      { _id: alumniId, role: "alumni" },
      { isVerified: isVerified },
      {
        new: true,
        select: "-password -resetPasswordToken -resetPasswordExpiry",
      }
    );

    if (!updatedAlumni) {
      return NextResponse.json(
        { success: false, message: "Alumni not found" },
        { status: 404 }
      );
    }

    // Send verification email if verified
    if (isVerified) {
      try {
        const { emailService } = await import("@/lib/emailService");

        await emailService.sendProfileVerificationEmail(
          updatedAlumni.email,
          updatedAlumni.firstName,
          updatedAlumni.lastName,
          updatedAlumni.role,
          adminData.admin.firstName + " " + adminData.admin.lastName
        );
      } catch (emailError) {
        console.error("❌ Email sending failed:", emailError);
        // Don't fail the verification if email fails
      }
    }

    return NextResponse.json({
      success: true,
      message: `Alumni ${isVerified ? "verified" : "unverified"} successfully`,
      data: updatedAlumni,
    });
  } catch (error) {
    console.error("❌ Alumni verification update error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to update alumni verification status",
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      },
      { status: 500 }
    );
  }
}

// Bulk update alumni verification status
export async function PATCH(request) {
  try {
    // Require admin authentication
    const adminData = await requireAdmin(request);
    if (!adminData.success) {
      return NextResponse.json(
        { success: false, message: adminData.message },
        { status: adminData.status }
      );
    }

    await connectDB();

    const { alumniIds, isVerified } = await request.json();

    if (!alumniIds || !Array.isArray(alumniIds) || alumniIds.length === 0) {
      return NextResponse.json(
        { success: false, message: "Alumni IDs array is required" },
        { status: 400 }
      );
    }

    // Update multiple alumni
    const updateResult = await User.updateMany(
      { _id: { $in: alumniIds }, role: "alumni" },
      { isVerified: isVerified }
    );

    // Get updated alumni for email notifications
    if (isVerified) {
      const updatedAlumni = await User.find(
        { _id: { $in: alumniIds }, role: "alumni" },
        { email: 1, firstName: 1, lastName: 1, role: 1 }
      );

      // Send verification emails
      try {
        const { emailService } = await import("@/lib/emailService");
        const adminName =
          adminData.admin.firstName + " " + adminData.admin.lastName;

        const emailPromises = updatedAlumni.map((alumni) =>
          emailService.sendProfileVerificationEmail(
            alumni.email,
            alumni.firstName,
            alumni.lastName,
            alumni.role,
            adminName
          )
        );

        await Promise.allSettled(emailPromises);
      } catch (emailError) {
        console.error("❌ Bulk email sending failed:", emailError);
        // Don't fail the verification if emails fail
      }
    }

    return NextResponse.json({
      success: true,
      message: `${updateResult.modifiedCount} alumni ${isVerified ? "verified" : "unverified"} successfully`,
      data: {
        modifiedCount: updateResult.modifiedCount,
        matchedCount: updateResult.matchedCount,
      },
    });
  } catch (error) {
    console.error("❌ Bulk alumni verification update error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to update alumni verification status",
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      },
      { status: 500 }
    );
  }
}
