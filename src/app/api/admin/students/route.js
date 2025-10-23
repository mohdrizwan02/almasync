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
    const admissionYear = searchParams.get("admissionYear");
    const currentYear = searchParams.get("currentYear"); // 1st, 2nd, 3rd, 4th year
    const department = searchParams.get("department");
    const branch = searchParams.get("branch");
    const gender = searchParams.get("gender");
    const location = searchParams.get("location");
    const verificationStatus = searchParams.get("verificationStatus"); // verified, unverified, all
    const cgpa = searchParams.get("cgpa"); // filter by minimum CGPA
    const skills = searchParams.get("skills"); // comma-separated
    const batch = searchParams.get("batch"); // batch year

    // Date range filters
    const registeredAfter = searchParams.get("registeredAfter");
    const registeredBefore = searchParams.get("registeredBefore");

    // Build the query for students only
    let query = { role: "student" };

    // Search functionality - search in multiple fields
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { rollNumber: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
        { bio: { $regex: search, $options: "i" } },
      ];
    }

    // Apply filters
    if (admissionYear) {
      query.admissionYear = admissionYear;
    }

    if (currentYear) {
      query.year = currentYear;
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

    if (batch) {
      query.batch = batch;
    }

    // Verification status filter
    if (verificationStatus === "verified") {
      query.isVerified = true;
    } else if (verificationStatus === "unverified") {
      query.isVerified = false;
    }
    // If "all" or not specified, don't add verification filter

    // CGPA filter (minimum CGPA)
    if (cgpa) {
      query.cgpa = { $gte: parseFloat(cgpa) };
    }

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
    } else if (sortBy === "year") {
      sort = { year: sortOrder === "asc" ? 1 : -1 };
    } else if (sortBy === "cgpa") {
      sort = { cgpa: sortOrder === "asc" ? 1 : -1 };
    } else if (sortBy === "admissionYear") {
      sort = { admissionYear: sortOrder === "asc" ? 1 : -1 };
    } else if (sortBy === "verificationStatus") {
      sort = { isVerified: sortOrder === "asc" ? 1 : -1 };
    } else {
      sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };
    }

    // Execute the query with pagination
    const [students, totalCount, stats] = await Promise.all([
      User.find(query)
        .select("-password -resetPasswordToken -resetPasswordExpiry")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
      // Get statistics
      User.aggregate([
        { $match: { role: "student" } },
        {
          $group: {
            _id: null,
            totalStudents: { $sum: 1 },
            verifiedStudents: {
              $sum: { $cond: [{ $eq: ["$isVerified", true] }, 1, 0] },
            },
            unverifiedStudents: {
              $sum: { $cond: [{ $eq: ["$isVerified", false] }, 1, 0] },
            },
            admissionYears: { $addToSet: "$admissionYear" },
            currentYears: { $addToSet: "$year" },
            departments: { $addToSet: "$department" },
            branches: { $addToSet: "$branch" },
            batches: { $addToSet: "$batch" },
            locations: { $addToSet: "$location" },
            avgCgpa: { $avg: "$cgpa" },
          },
        },
      ]),
    ]);

    // Get aggregated filter options for frontend dropdowns
    const [
      admissionYears,
      currentYears,
      departments,
      branches,
      batches,
      locations,
    ] = await Promise.all([
      User.distinct("admissionYear", {
        role: "student",
        admissionYear: { $ne: null, $ne: "" },
      }),
      User.distinct("year", { role: "student", year: { $ne: null, $ne: "" } }),
      User.distinct("department", {
        role: "student",
        department: { $ne: null, $ne: "" },
      }),
      User.distinct("branch", {
        role: "student",
        branch: { $ne: null, $ne: "" },
      }),
      User.distinct("batch", {
        role: "student",
        batch: { $ne: null, $ne: "" },
      }),
      User.distinct("location", {
        role: "student",
        location: { $ne: null, $ne: "" },
      }),
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return NextResponse.json({
      success: true,
      data: {
        students,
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
          totalStudents: 0,
          verifiedStudents: 0,
          unverifiedStudents: 0,
          admissionYears: [],
          currentYears: [],
          departments: [],
          branches: [],
          batches: [],
          locations: [],
          avgCgpa: 0,
        },
        filters: {
          admissionYears: admissionYears
            .filter((year) => year)
            .sort((a, b) => b - a),
          currentYears: currentYears.filter((year) => year).sort(),
          departments: departments.filter((dept) => dept).sort(),
          branches: branches.filter((branch) => branch).sort(),
          batches: batches.filter((batch) => batch).sort((a, b) => b - a),
          locations: locations.filter((loc) => loc).sort(),
        },
        appliedFilters: {
          search,
          admissionYear,
          currentYear,
          department,
          branch,
          gender,
          location,
          verificationStatus,
          cgpa,
          skills,
          batch,
          registeredAfter,
          registeredBefore,
          sortBy,
          sortOrder,
        },
      },
    });
  } catch (error) {
    console.error("❌ Student directory API error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch student directory",
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      },
      { status: 500 }
    );
  }
}

// Update student verification status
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

    const { studentId, isVerified } = await request.json();

    if (!studentId) {
      return NextResponse.json(
        { success: false, message: "Student ID is required" },
        { status: 400 }
      );
    }

    // Update the student verification status
    const updatedStudent = await User.findOneAndUpdate(
      { _id: studentId, role: "student" },
      { isVerified: isVerified },
      {
        new: true,
        select: "-password -resetPasswordToken -resetPasswordExpiry",
      }
    );

    if (!updatedStudent) {
      return NextResponse.json(
        { success: false, message: "Student not found" },
        { status: 404 }
      );
    }

    // Send verification email if verified
    if (isVerified) {
      try {
        const { emailService } = await import("@/lib/emailService");

        await emailService.sendProfileVerificationEmail(
          updatedStudent.email,
          updatedStudent.firstName,
          updatedStudent.lastName,
          updatedStudent.role,
          adminData.admin.firstName + " " + adminData.admin.lastName
        );
      } catch (emailError) {
        console.error("❌ Email sending failed:", emailError);
        // Don't fail the verification if email fails
      }
    }

    return NextResponse.json({
      success: true,
      message: `Student ${isVerified ? "verified" : "unverified"} successfully`,
      data: updatedStudent,
    });
  } catch (error) {
    console.error("❌ Student verification update error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to update student verification status",
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      },
      { status: 500 }
    );
  }
}

// Bulk update student verification status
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

    const { studentIds, isVerified } = await request.json();

    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return NextResponse.json(
        { success: false, message: "Student IDs array is required" },
        { status: 400 }
      );
    }

    // Update multiple students
    const updateResult = await User.updateMany(
      { _id: { $in: studentIds }, role: "student" },
      { isVerified: isVerified }
    );

    // Get updated students for email notifications
    if (isVerified) {
      const updatedStudents = await User.find(
        { _id: { $in: studentIds }, role: "student" },
        { email: 1, firstName: 1, lastName: 1, role: 1 }
      );

      // Send verification emails
      try {
        const { emailService } = await import("@/lib/emailService");
        const adminName =
          adminData.admin.firstName + " " + adminData.admin.lastName;

        const emailPromises = updatedStudents.map((student) =>
          emailService.sendProfileVerificationEmail(
            student.email,
            student.firstName,
            student.lastName,
            student.role,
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
      message: `${updateResult.modifiedCount} students ${isVerified ? "verified" : "unverified"} successfully`,
      data: {
        modifiedCount: updateResult.modifiedCount,
        matchedCount: updateResult.matchedCount,
      },
    });
  } catch (error) {
    console.error("❌ Bulk student verification update error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to update student verification status",
        error:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Internal server error",
      },
      { status: 500 }
    );
  }
}
