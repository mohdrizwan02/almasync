import mongoose from "mongoose";

const InternshipSchema = new mongoose.Schema(
  {
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Internship poster is required"],
    },

    applicants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // For analytics - users who liked this internship
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // For analytics - users who viewed this internship
    views: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        viewedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    isVerified: {
      type: Boolean,
      default: false,
    },

    verifiedAt: {
      type: Date,
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    isPostedByCollege: {
      type: Boolean,
      default: false,
    },

    title: {
      type: String,
      required: [true, "Internship title is required"],
      trim: true,
      maxlength: [100, "Internship title cannot exceed 100 characters"],
    },

    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: [100, "Company name cannot exceed 100 characters"],
    },

    location: {
      type: String,
      required: [true, "Internship location is required"],
      trim: true,
    },

    // full-time part-time
    type: {
      type: String,
      enum: {
        values: ["full-time", "part-time"],
        message: "Internship type must be either full-time or part-time",
      },
      default: "full-time",
    },

    // onsite remote hybrid
    workType: {
      type: String,
      enum: {
        values: ["onsite", "remote", "hybrid"],
        message: "Work type must be one of: onsite, remote, hybrid",
      },
      default: "onsite",
    },

    description: {
      type: String,
      trim: true,
      maxlength: [5000, "Internship description cannot exceed 5000 characters"],
    },

    responsibilities: [
      {
        type: String,
        trim: true,
        maxlength: [500, "Each responsibility cannot exceed 500 characters"],
      },
    ],

    benefits: [
      {
        type: String,
        trim: true,
        maxlength: [500, "Each benefit cannot exceed 500 characters"],
      },
    ],

    eligibility: [
      {
        type: String,
        trim: true,
        maxlength: [
          500,
          "Each eligibility criterion cannot exceed 500 characters",
        ],
      },
    ],

    skills: [
      {
        type: String,
        trim: true,
        maxlength: [50, "Each skill cannot exceed 50 characters"],
      },
    ],

    workingDays: {
      type: Number,
      min: [1, "Working days must be at least 1"],
      max: [7, "Working days cannot exceed 7"],
    },

    experienceRequired: {
      type: Number,
      min: [0, "Experience cannot be negative"],
      max: [
        5,
        "Experience for internships typically should not exceed 5 years",
      ],
      default: 0,
    },

    duration: {
      type: String,
      trim: true,
      required: [true, "Internship duration is required"],
      maxlength: [50, "Duration cannot exceed 50 characters"],
    },

    stipend: {
      amount: {
        type: Number,
        min: [0, "Stipend amount cannot be negative"],
      },
      currency: {
        type: String,
        default: "INR",
        enum: ["INR", "USD", "EUR", "GBP", "CAD", "AUD"],
      },
      type: {
        type: String,
        enum: {
          values: ["monthly", "lump-sum", "per-hour"],
          message: "Stipend type must be one of: monthly, lump-sum, per-hour",
        },
        default: "monthly",
      },
    },

    deadline: {
      type: Date,
      validate: {
        validator: function (deadline) {
          return !deadline || deadline > new Date();
        },
        message: "Application deadline must be in the future",
      },
    },

    // For better categorization
    industry: {
      type: String,
      trim: true,
      maxlength: [50, "Industry name cannot exceed 50 characters"],
    },

    // Internship status
    status: {
      type: String,
      enum: {
        values: ["active", "closed", "paused"],
        message: "Internship status must be one of: active, closed, paused",
      },
      default: "active",
    },

    // Additional internship-specific fields
    startDate: {
      type: Date,
      validate: {
        validator: function (startDate) {
          return !startDate || startDate >= new Date();
        },
        message: "Internship start date must be in the future",
      },
    },

    endDate: {
      type: Date,
      validate: {
        validator: function (endDate) {
          return !endDate || !this.startDate || endDate > this.startDate;
        },
        message: "Internship end date must be after start date",
      },
    },

    // Learning outcomes
    learningOutcomes: [
      {
        type: String,
        trim: true,
        maxlength: [200, "Each learning outcome cannot exceed 200 characters"],
      },
    ],

    // Prerequisites
    prerequisites: [
      {
        type: String,
        trim: true,
        maxlength: [200, "Each prerequisite cannot exceed 200 characters"],
      },
    ],

    // Certificate provision
    providesCertificate: {
      type: Boolean,
      default: false,
    },

    // Pre-placement offer possibility
    ppoAvailable: {
      type: Boolean,
      default: false,
    },

    // Number of positions available
    positions: {
      type: Number,
      min: [1, "At least 1 position must be available"],
      default: 1,
    },
  },
  {
    timestamps: true,
    collection: "internships",
  }
);

// Indexes for better performance
InternshipSchema.index({ location: 1 });
InternshipSchema.index({ type: 1 });
InternshipSchema.index({ workType: 1 });
InternshipSchema.index({ skills: 1 });
InternshipSchema.index({ isVerified: 1 });
InternshipSchema.index({ status: 1 });
InternshipSchema.index({ createdAt: -1 });
InternshipSchema.index({ postedBy: 1 });
InternshipSchema.index({ company: 1 });
InternshipSchema.index({ industry: 1 });
InternshipSchema.index({ duration: 1 });

// Compound indexes for common queries
InternshipSchema.index({ status: 1, isVerified: 1, createdAt: -1 });
InternshipSchema.index({ location: 1, type: 1, workType: 1 });
InternshipSchema.index({ startDate: 1, endDate: 1 });

// Virtual for applicant count
InternshipSchema.virtual("applicantCount").get(function () {
  return this.applicants.length;
});

// Virtual for likes count
InternshipSchema.virtual("likesCount").get(function () {
  return this.likes.length;
});

// Virtual for views count
InternshipSchema.virtual("viewsCount").get(function () {
  return this.views.length;
});

// Virtual for available positions
InternshipSchema.virtual("availablePositions").get(function () {
  return Math.max(0, this.positions - this.applicants.length);
});

// Virtual to check if internship is full
InternshipSchema.virtual("isFull").get(function () {
  return this.applicants.length >= this.positions;
});

// Method to check if internship is currently active and accepting applications
InternshipSchema.methods.isAcceptingApplications = function () {
  const now = new Date();

  // Check if status is active
  if (this.status !== "active") return false;

  // Check if deadline has passed
  if (this.deadline && this.deadline < now) return false;

  // Check if positions are full
  if (this.isFull) return false;

  return true;
};

// Pre-save middleware to update verifiedAt when isVerified changes
InternshipSchema.pre("save", function (next) {
  if (this.isModified("isVerified") && this.isVerified && !this.verifiedAt) {
    this.verifiedAt = new Date();
  }

  // Auto-close if deadline passed or positions filled
  if (this.status === "active") {
    const now = new Date();

    if ((this.deadline && this.deadline < now) || this.isFull) {
      this.status = "closed";
    }
  }

  next();
});

// Post-save middleware for logging
InternshipSchema.post("save", function (doc) {
  console.log(`Internship ${doc.title} updated by ${doc.postedBy}`);
});

// Export the model, handling Next.js development mode re-compilation
const Internship =
  mongoose.models.internships ||
  mongoose.model("internships", InternshipSchema);

export default Internship;
