const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: false,
      trim: true,
      lowercase: true,
      default: "",
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      trim: true,
      default: "",
    },
    whatsappConsent: {
      type: Boolean,
      default: false,
    },
    programId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Program",
      default: null,
    },
    workshopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Program",
      default: null,
    },
    source: {
      type: String,
      enum: [
        "program",
        "workshop",
        "contact_form",
        "general",
        "wedding_page",
        "fitness_page",
        "custom_choreography_page",
        "dance_classes_page",
      ],
      default: "general",
    },
    classMode: {
      type: String,
      enum: ["online", "offline"],
      default: null,
    },
    age: {
      type: Number,
      min: 1,
      max: 120,
      default: null,
    },
    level: {
      type: String,
      trim: true,
      default: "",
    },
    country: {
      type: String,
      trim: true,
      default: "",
    },
    state: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["new", "in_progress", "closed"],
      default: "new",
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    notes: {
      type: String,
      default: "",
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    assignedAt: {
      type: Date,
      default: null,
    },
    closedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    closedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

enquirySchema.index({ email: 1, createdAt: -1 });
enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ source: 1, createdAt: -1 });
enquirySchema.index({ assignedTo: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model("Enquiry", enquirySchema);
