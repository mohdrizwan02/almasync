import mongoose from "mongoose";

const JobSchema = new mongoose.Schema(
  {
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Job poster is required"],
    },

    applicants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // For analytics - users who liked this job
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // For analytics - users who viewed this job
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
      required: [true, "Job title is required"],
      trim: true,
      maxlength: [100, "Job title cannot exceed 100 characters"],
    },

    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: [100, "Company name cannot exceed 100 characters"],
    },

    location: {
      type: String,
      required: [true, "Job location is required"],
      trim: true,
    },

    // full-time part-time contract temporary
    type: {
      type: String,
      enum: {
        values: ["full-time", "part-time", "contract", "temporary"],
        message:
          "Job type must be one of: full-time, part-time, contract, temporary",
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
      maxlength: [5000, "Job description cannot exceed 5000 characters"],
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
      max: [50, "Experience cannot exceed 50 years"],
    },

    salary: {
      min: {
        type: Number,
        min: [0, "Minimum salary cannot be negative"],
      },
      max: {
        type: Number,
        min: [0, "Maximum salary cannot be negative"],
        validate: {
          validator: function () {
            return !this.salary.min || this.salary.max >= this.salary.min;
          },
          message:
            "Maximum salary must be greater than or equal to minimum salary",
        },
      },
      currency: {
        type: String,
        default: "INR",
        enum: ["INR", "USD", "EUR", "GBP", "CAD", "AUD"],
      },
      type: {
        type: String,
        enum: {
          values: ["monthly", "yearly", "hourly"],
          message: "Salary type must be one of: monthly, yearly, hourly",
        },
        default: "yearly",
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

    // Job status
    status: {
      type: String,
      enum: {
        values: ["active", "closed", "paused"],
        message: "Job status must be one of: active, closed, paused",
      },
      default: "active",
    },
  },
  {
    timestamps: true,
    collection: "jobs",
  }
);

// Indexes for better performance
JobSchema.index({ location: 1 });
JobSchema.index({ type: 1 });
JobSchema.index({ workType: 1 });
JobSchema.index({ skills: 1 });
JobSchema.index({ isVerified: 1 });
JobSchema.index({ status: 1 });
JobSchema.index({ createdAt: -1 });
JobSchema.index({ postedBy: 1 });
JobSchema.index({ company: 1 });
JobSchema.index({ industry: 1 });

// Compound indexes for common queries
JobSchema.index({ status: 1, isVerified: 1, createdAt: -1 });
JobSchema.index({ location: 1, type: 1, workType: 1 });

// Virtual for applicant count
JobSchema.virtual("applicantCount").get(function () {
  return this.applicants.length;
});

// Virtual for likes count
JobSchema.virtual("likesCount").get(function () {
  return this.likes.length;
});

// Virtual for views count
JobSchema.virtual("viewsCount").get(function () {
  return this.views.length;
});

// Pre-save middleware to update verifiedAt when isVerified changes
JobSchema.pre("save", function (next) {
  if (this.isModified("isVerified") && this.isVerified && !this.verifiedAt) {
    this.verifiedAt = new Date();
  }
  next();
});

// Export the model, handling Next.js development mode re-compilation
const Job = mongoose.models.jobs || mongoose.model("jobs", JobSchema);

export default Job;
