import mongoose from "mongoose";

const CertificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },

    certification: [
      {
        name: {
          type: String,
          required: [true, "Certification name is required"],
          trim: true,
          maxlength: [100, "Certification name cannot exceed 100 characters"],
        },

        organization: {
          type: String,
          required: [true, "Issuing organization is required"],
          trim: true,
          maxlength: [100, "Organization name cannot exceed 100 characters"],
        },

        start: {
          type: Date,
          required: [true, "Start date is required"],
        },

        end: {
          type: Date,
          validate: {
            validator: function (endDate) {
              return !endDate || endDate >= this.start;
            },
            message: "End date must be after start date",
          },
        },

        id: {
          type: String,
          trim: true,
          maxlength: [100, "Certification ID cannot exceed 100 characters"],
        },

        url: {
          type: String,
          trim: true,
          validate: {
            validator: function (url) {
              if (!url) return true; // Allow empty URLs
              const urlPattern = /^https?:\/\/.+/;
              return urlPattern.test(url);
            },
            message:
              "Please provide a valid URL starting with http:// or https://",
          },
          maxlength: [500, "URL cannot exceed 500 characters"],
        },

        skills: [
          {
            type: String,
            trim: true,
            maxlength: [50, "Each skill cannot exceed 50 characters"],
          },
        ],

        // Additional fields for better tracking
        isActive: {
          type: Boolean,
          default: true,
        },

        credentialId: {
          type: String,
          trim: true,
          maxlength: [100, "Credential ID cannot exceed 100 characters"],
        },

        // Verification status
        verified: {
          type: Boolean,
          default: false,
        },
      },
    ],
  },
  {
    timestamps: true,
    collection: "certifications",
  }
);

// Indexes for better performance
CertificationSchema.index({ user: 1 });
CertificationSchema.index({ "certification.organization": 1 });
CertificationSchema.index({ "certification.name": 1 });
CertificationSchema.index({ "certification.skills": 1 });
CertificationSchema.index({ "certification.isActive": 1 });

// Compound index for user-specific queries
CertificationSchema.index({ user: 1, "certification.isActive": 1 });

// Virtual to get active certifications count
CertificationSchema.virtual("activeCertificationsCount").get(function () {
  return this.certification.filter((cert) => cert.isActive).length;
});

// Virtual to get total skills from all certifications
CertificationSchema.virtual("allSkills").get(function () {
  const skills = this.certification.reduce((acc, cert) => {
    return acc.concat(cert.skills || []);
  }, []);
  return [...new Set(skills)]; // Remove duplicates
});

// Method to add a new certification
CertificationSchema.methods.addCertification = function (certData) {
  this.certification.push(certData);
  return this.save();
};

// Method to update a specific certification
CertificationSchema.methods.updateCertification = function (
  certIndex,
  updates
) {
  if (this.certification[certIndex]) {
    Object.assign(this.certification[certIndex], updates);
    return this.save();
  }
  throw new Error("Certification not found");
};

// Method to deactivate a certification
CertificationSchema.methods.deactivateCertification = function (certIndex) {
  if (this.certification[certIndex]) {
    this.certification[certIndex].isActive = false;
    return this.save();
  }
  throw new Error("Certification not found");
};

// Pre-save middleware to validate certification data
CertificationSchema.pre("save", function (next) {
  // Ensure each certification has required fields
  for (let cert of this.certification) {
    if (!cert.name || !cert.organization || !cert.start) {
      return next(
        new Error(
          "Each certification must have name, organization, and start date"
        )
      );
    }
  }
  next();
});

// Export the model, handling Next.js development mode re-compilation
const Certification =
  mongoose.models.certifications ||
  mongoose.model("certifications", CertificationSchema);

export default Certification;
