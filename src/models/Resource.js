import mongoose from "mongoose";

const ResourceSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: {
        values: ["pdf", "video", "link", "post"],
        message: "Resource type must be one of: pdf, video, link, post",
      },
      required: [true, "Resource type is required"],
    },

    title: {
      type: String,
      required: [true, "Resource title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },

    content: {
      type: String,
      required: [true, "Resource content is required"],
      trim: true,
      maxlength: [10000, "Content cannot exceed 10000 characters"],
    },

    tags: {
      type: [String],
      validate: {
        validator: function (tags) {
          return tags.every((tag) => tag.length <= 50);
        },
        message: "Each tag cannot exceed 50 characters",
      },
      default: [],
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Uploader reference is required"],
    },

    uploadedByRole: {
      type: String,
      enum: {
        values: ["alumni", "college"],
        message: "Uploader role must be either alumni or college",
      },
      required: [true, "Uploader role is required"],
    },

    // Additional fields for better resource management
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },

    // File-specific fields (for PDF and other file types)
    fileUrl: {
      type: String,
      trim: true,
      validate: {
        validator: function (url) {
          if (!url) return true; // Allow empty URLs
          const urlPattern = /^https?:\/\/.+/;
          return urlPattern.test(url);
        },
        message: "Please provide a valid URL starting with http:// or https://",
      },
      maxlength: [500, "File URL cannot exceed 500 characters"],
    },

    fileName: {
      type: String,
      trim: true,
      maxlength: [255, "File name cannot exceed 255 characters"],
    },

    fileSize: {
      type: Number,
      min: [0, "File size cannot be negative"],
    },

    mimeType: {
      type: String,
      trim: true,
      maxlength: [100, "MIME type cannot exceed 100 characters"],
    },

    // Video-specific fields
    videoDuration: {
      type: Number,
      min: [0, "Video duration cannot be negative"],
    },

    videoThumbnail: {
      type: String,
      trim: true,
      maxlength: [500, "Thumbnail URL cannot exceed 500 characters"],
    },

    // Link-specific fields
    externalUrl: {
      type: String,
      trim: true,
      validate: {
        validator: function (url) {
          if (!url) return true; // Allow empty URLs
          const urlPattern = /^https?:\/\/.+/;
          return urlPattern.test(url);
        },
        message: "Please provide a valid URL starting with http:// or https://",
      },
      maxlength: [500, "External URL cannot exceed 500 characters"],
    },

    // Analytics and engagement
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
        duration: {
          type: Number, // Duration in seconds
          min: [0, "View duration cannot be negative"],
        },
      },
    ],

    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    downloads: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        downloadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // Resource status and moderation
    status: {
      type: String,
      enum: {
        values: ["active", "pending", "rejected", "archived"],
        message: "Status must be one of: active, pending, rejected, archived",
      },
      default: "pending",
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    verifiedAt: {
      type: Date,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: [500, "Rejection reason cannot exceed 500 characters"],
    },

    // Categorization
    category: {
      type: String,
      enum: {
        values: [
          "academic",
          "career",
          "technical",
          "research",
          "tutorial",
          "documentation",
          "presentation",
          "other",
        ],
        message:
          "Category must be one of: academic, career, technical, research, tutorial, documentation, presentation, other",
      },
      default: "other",
    },

    difficulty: {
      type: String,
      enum: {
        values: ["beginner", "intermediate", "advanced"],
        message: "Difficulty must be one of: beginner, intermediate, advanced",
      },
    },

    // Access control
    visibility: {
      type: String,
      enum: {
        values: ["public", "alumni-only", "college-only"],
        message: "Visibility must be one of: public, alumni-only, college-only",
      },
      default: "public",
    },

    // Related resources
    relatedResources: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Resource",
      },
    ],

    // Comments system
    allowComments: {
      type: Boolean,
      default: true,
    },

    comments: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        text: {
          type: String,
          required: [true, "Comment text is required"],
          trim: true,
          maxlength: [1000, "Comment cannot exceed 1000 characters"],
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
        isEdited: {
          type: Boolean,
          default: false,
        },
        editedAt: {
          type: Date,
        },
      },
    ],
  },
  {
    timestamps: true,
    collection: "resources",
  }
);

// Indexes for better performance
ResourceSchema.index({ type: 1 });
ResourceSchema.index({ uploadedBy: 1 });
ResourceSchema.index({ uploadedByRole: 1 });
ResourceSchema.index({ tags: 1 });
ResourceSchema.index({ status: 1 });
ResourceSchema.index({ isVerified: 1 });
ResourceSchema.index({ category: 1 });
ResourceSchema.index({ visibility: 1 });
ResourceSchema.index({ createdAt: -1 });

// Compound indexes for common queries
ResourceSchema.index({ status: 1, visibility: 1, createdAt: -1 });
ResourceSchema.index({ type: 1, category: 1 });
ResourceSchema.index({ uploadedByRole: 1, isVerified: 1 });

// Text index for search functionality
ResourceSchema.index({
  title: "text",
  content: "text",
  tags: "text",
  description: "text",
});

// Virtual for views count
ResourceSchema.virtual("viewsCount").get(function () {
  return this.views.length;
});

// Virtual for likes count
ResourceSchema.virtual("likesCount").get(function () {
  return this.likes.length;
});

// Virtual for downloads count
ResourceSchema.virtual("downloadsCount").get(function () {
  return this.downloads.length;
});

// Virtual for comments count
ResourceSchema.virtual("commentsCount").get(function () {
  return this.comments.length;
});

// Virtual for engagement score (combination of views, likes, downloads)
ResourceSchema.virtual("engagementScore").get(function () {
  const views = this.viewsCount * 1;
  const likes = this.likesCount * 3;
  const downloads = this.downloadsCount * 2;
  const comments = this.commentsCount * 2;

  return views + likes + downloads + comments;
});

// Method to add a view
ResourceSchema.methods.addView = function (userId, duration = 0) {
  // Check if user already viewed recently (within last hour)
  const recentView = this.views.find(
    (view) =>
      view.user.toString() === userId.toString() &&
      Date.now() - view.viewedAt.getTime() < 3600000 // 1 hour
  );

  if (!recentView) {
    this.views.push({ user: userId, duration });
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to toggle like
ResourceSchema.methods.toggleLike = function (userId) {
  const likeIndex = this.likes.indexOf(userId);

  if (likeIndex > -1) {
    this.likes.splice(likeIndex, 1);
  } else {
    this.likes.push(userId);
  }

  return this.save();
};

// Method to add download record
ResourceSchema.methods.addDownload = function (userId) {
  this.downloads.push({ user: userId });
  return this.save();
};

// Method to add comment
ResourceSchema.methods.addComment = function (userId, text) {
  if (!this.allowComments) {
    throw new Error("Comments are not allowed on this resource");
  }

  this.comments.push({ user: userId, text });
  return this.save();
};

// Method to verify resource
ResourceSchema.methods.verify = function (verifierId) {
  this.isVerified = true;
  this.verifiedBy = verifierId;
  this.verifiedAt = new Date();
  this.status = "active";
  return this.save();
};

// Method to reject resource
ResourceSchema.methods.reject = function (reason) {
  this.status = "rejected";
  this.rejectionReason = reason;
  return this.save();
};

// Pre-save middleware
ResourceSchema.pre("save", function (next) {
  // Auto-verify if uploaded by college
  if (this.uploadedByRole === "college" && this.isNew) {
    this.isVerified = true;
    this.status = "active";
  }

  // Validate type-specific fields
  if (this.type === "link" && !this.externalUrl) {
    return next(new Error("External URL is required for link type resources"));
  }

  if (this.type === "pdf" && !this.fileUrl) {
    return next(new Error("File URL is required for PDF type resources"));
  }

  next();
});

// Post-save middleware for logging
ResourceSchema.post("save", function (doc) {
  console.log(`Resource ${doc.title} updated by ${doc.uploadedBy}`);
});

// Export the model, handling Next.js development mode re-compilation
const Resource =
  mongoose.models.Resource || mongoose.model("Resource", ResourceSchema);

export default Resource;
