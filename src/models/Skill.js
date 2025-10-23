import mongoose from "mongoose";

const skillSchema = new mongoose.Schema(
  {
    skills: {
      type: [String],
      required: [true, "Skills array is required"],
      validate: {
        validator: function (skills) {
          return Array.isArray(skills) && skills.length > 0;
        },
        message: "At least one skill must be provided",
      },
    },
  },
  {
    timestamps: true,
    collection: "skills",
  }
);

// Indexes for better query performance
skillSchema.index({ skills: 1 });

// Prevent duplicate skill documents (assuming one document per collection)
skillSchema.index({}, { unique: true, sparse: true });

// Export the model, handling Next.js development mode re-compilation
const Skill = mongoose.models.Skill || mongoose.model("Skill", skillSchema);

export default Skill;
