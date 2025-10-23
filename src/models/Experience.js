import mongoose from "mongoose";

const ExperienceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },

    experience: [
      {
        company: {
          type: String,
          required: [true, "Company name is required"],
          trim: true,
          maxlength: [100, "Company name cannot exceed 100 characters"],
        },

        position: {
          type: String,
          required: [true, "Position title is required"],
          trim: true,
          maxlength: [100, "Position title cannot exceed 100 characters"],
        },

        location: {
          type: String,
          trim: true,
          maxlength: [100, "Location cannot exceed 100 characters"],
        },

        currentlyWorking: {
          type: Boolean,
          default: false,
        },

        // internship or job or freelance or other
        type: {
          type: String,
          enum: {
            values: ["internship", "job", "freelance", "other"],
            message:
              "Experience type must be one of: internship, job, freelance, other",
          },
          required: [true, "Experience type is required"],
        },

        // remote or onsite or hybrid
        workType: {
          type: String,
          enum: {
            values: ["remote", "onsite", "hybrid"],
            message: "Work type must be one of: remote, onsite, hybrid",
          },
          default: "onsite",
        },

        start: {
          type: Date,
          required: [true, "Start date is required"],
        },

        end: {
          type: Date,
          validate: {
            validator: function () {
              // If currently working, end date is optional
              // If not currently working, end date is required
              if (this.currentlyWorking) {
                return true; // End date can be null if currently working
              }
              return this.end != null; // End date required if not currently working
            },
            message: "End date is required when not currently working",
          },
        },

        description: {
          type: String,
          trim: true,
          maxlength: [2000, "Description cannot exceed 2000 characters"],
        },

        skills: [
          {
            type: String,
            trim: true,
            maxlength: [50, "Each skill cannot exceed 50 characters"],
          },
        ],

        // For better analytics
        salary: {
          type: Number,
          min: [0, "Salary cannot be negative"],
        },

        salaryCurrency: {
          type: String,
          default: "INR",
          enum: {
            values: ["INR", "USD", "EUR", "GBP", "CAD", "AUD"],
            message: "Currency must be one of: INR, USD, EUR, GBP, CAD, AUD",
          },
        },

        salaryType: {
          type: String,
          enum: {
            values: ["monthly", "yearly", "hourly", "project"],
            message:
              "Salary type must be one of: monthly, yearly, hourly, project",
          },
          default: "monthly",
        },

        achievements: [
          {
            type: String,
            trim: true,
            maxlength: [500, "Each achievement cannot exceed 500 characters"],
          },
        ],

        // Industry for better categorization
        industry: {
          type: String,
          trim: true,
          maxlength: [50, "Industry name cannot exceed 50 characters"],
        },

        // Additional fields for better tracking
        employmentStatus: {
          type: String,
          enum: {
            values: [
              "full-time",
              "part-time",
              "contract",
              "temporary",
              "volunteer",
            ],
            message:
              "Employment status must be one of: full-time, part-time, contract, temporary, volunteer",
          },
          default: "full-time",
        },

        companySize: {
          type: String,
          enum: {
            values: ["startup", "small", "medium", "large", "enterprise"],
            message:
              "Company size must be one of: startup, small, medium, large, enterprise",
          },
        },

        referenceContact: {
          name: {
            type: String,
            trim: true,
            maxlength: [100, "Reference name cannot exceed 100 characters"],
          },
          email: {
            type: String,
            trim: true,
            lowercase: true,
            validate: {
              validator: function (email) {
                if (!email) return true; // Allow empty email
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                return emailRegex.test(email);
              },
              message: "Please provide a valid email address",
            },
          },
          phone: {
            type: String,
            trim: true,
            maxlength: [20, "Phone number cannot exceed 20 characters"],
          },
        },
      },
    ],
  },
  {
    timestamps: true,
    collection: "experiences",
  }
);

// Indexes for better query performance
ExperienceSchema.index({ user: 1 });
ExperienceSchema.index({ "experience.company": 1 });
ExperienceSchema.index({ "experience.type": 1 });
ExperienceSchema.index({ "experience.currentlyWorking": 1 });
ExperienceSchema.index({ "experience.industry": 1 });
ExperienceSchema.index({ "experience.skills": 1 });
ExperienceSchema.index({ "experience.workType": 1 });

// Compound indexes for common queries
ExperienceSchema.index({ user: 1, "experience.currentlyWorking": 1 });
ExperienceSchema.index({ user: 1, "experience.type": 1 });

// Virtual to get current experiences
ExperienceSchema.virtual("currentExperiences").get(function () {
  return this.experience.filter((exp) => exp.currentlyWorking);
});

// Virtual to get total experience duration in months
ExperienceSchema.virtual("totalExperienceMonths").get(function () {
  let totalMonths = 0;

  this.experience.forEach((exp) => {
    const startDate = new Date(exp.start);
    const endDate = exp.currentlyWorking ? new Date() : new Date(exp.end);

    const monthDiff =
      (endDate.getFullYear() - startDate.getFullYear()) * 12 +
      (endDate.getMonth() - startDate.getMonth());

    totalMonths += monthDiff;
  });

  return totalMonths;
});

// Virtual to get all unique skills
ExperienceSchema.virtual("allSkills").get(function () {
  const skills = this.experience.reduce((acc, exp) => {
    return acc.concat(exp.skills || []);
  }, []);
  return [...new Set(skills)]; // Remove duplicates
});

// Virtual to get all unique industries
ExperienceSchema.virtual("allIndustries").get(function () {
  const industries = this.experience
    .map((exp) => exp.industry)
    .filter((industry) => industry);
  return [...new Set(industries)]; // Remove duplicates and nulls
});

// Method to add new experience
ExperienceSchema.methods.addExperience = function (expData) {
  this.experience.push(expData);
  return this.save();
};

// Method to update specific experience
ExperienceSchema.methods.updateExperience = function (expIndex, updates) {
  if (this.experience[expIndex]) {
    Object.assign(this.experience[expIndex], updates);
    return this.save();
  }
  throw new Error("Experience not found");
};

// Method to mark experience as ended
ExperienceSchema.methods.endExperience = function (
  expIndex,
  endDate = new Date()
) {
  if (this.experience[expIndex]) {
    this.experience[expIndex].currentlyWorking = false;
    this.experience[expIndex].end = endDate;
    return this.save();
  }
  throw new Error("Experience not found");
};

// Pre-save middleware for additional validation
ExperienceSchema.pre("save", function (next) {
  // Validate each experience entry
  for (let exp of this.experience) {
    // Check date logic
    if (exp.end && exp.start && exp.end < exp.start) {
      return next(new Error("End date must be after start date"));
    }

    // If currently working, end date should not be set or should be null
    if (exp.currentlyWorking && exp.end) {
      exp.end = null;
    }

    // Validate required fields based on currentlyWorking status
    if (!exp.currentlyWorking && !exp.end) {
      return next(new Error("End date is required when not currently working"));
    }
  }

  next();
});

// Post-save middleware to log experience changes
ExperienceSchema.post("save", function (doc) {
  console.log(`Experience updated for user: ${doc.user}`);
});

// Export the model, handling Next.js development mode re-compilation
const Experience =
  mongoose.models.experiences ||
  mongoose.model("experiences", ExperienceSchema);

export default Experience;
