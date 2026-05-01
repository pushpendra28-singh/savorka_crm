const mongoose = require("mongoose");

const solarSectionSchema = new mongoose.Schema(
  {
    titleLine1: { type: String, default: "" },
    titleLine2: { type: String, default: "" },
    coverLabel: { type: String, default: "" },
    coveragePoints: [{ type: String }],
    yearsText: { type: String, default: "" },
    experienceText: { type: String, default: "" },
    mainImage: { type: String, default: "" },
    smallImage: { type: String, default: "" },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    date: { type: String, default: "" },
    category: { type: String, default: "" },
    capacity: { type: String, default: "" },
    kw: { type: String, default: "" },

    cardImage: { type: String, required: true },
    heroImage: { type: String, required: true },
    fullDescription: { type: String, required: true },

    solarSection: {
      type: solarSectionSchema,
      default: () => ({
        titleLine1: "",
        titleLine2: "",
        coverLabel: "",
        coveragePoints: [],
        yearsText: "",
        experienceText: "",
        mainImage: "",
        smallImage: "",
      }),
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);