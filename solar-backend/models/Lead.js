const mongoose = require("mongoose");

// ─── Activity Log Sub-Schema ─────────────────────────────────────────────────
const activitySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: [
        "created",
        "status_changed",
        "assigned",
        "note_added",
        "merged",
        "source_updated",
        "score_updated",
      ],
      required: true,
    },
    by: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
    byName: String,
    from: String,
    to: String,
    note: String,
  },
  { timestamps: true }
);

// ─── Main Lead Schema ────────────────────────────────────────────────────────
const leadSchema = new mongoose.Schema(
  {
    // ── Common fields ──
    name: { type: String, required: true, trim: true },
    whatsapp: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },

    category: {
      type: String,
      enum: ["Residential", "Housing Society", "Commercial"],
      required: true,
    },

    // ── Residential ──
    pincode: String,
    bill: String,

    // ── Housing Society ──
    societyName: String,
    monthlyBill: String,
    agmStatus: String,
    designation: String,

    // ── Commercial ──
    companyName: String,
    city: String,
    commercialBill: Number,

    // ── Status ──
    status: {
      type: String,
      enum: ["Pending", "Connected", "Rejected", "In Progress", "Converted"],
      default: "Pending",
    },

    // ── Source Attribution ──
    source: {
      type: String,
      enum: [
        "Website Form",
        "Google Ads",
        "Meta Ads",
        "Landing Page",
        "Webhook",
        "Manual",
        "Referral",
        "Organic",
        "WhatsApp",
        "Other",
      ],
      default: "Manual",
    },
    sourceDetails: {
      campaign: String,      // UTM campaign
      medium: String,        // UTM medium
      keyword: String,       // Google Ads keyword
      adSet: String,         // Meta ad set
      landingPage: String,   // Which landing page
      referrer: String,      // HTTP referrer
      utmSource: String,
      utmMedium: String,
      utmCampaign: String,
      utmContent: String,
      utmTerm: String,
      gclid: String,         // Google click ID
      fbclid: String,        // Facebook click ID
      webhookId: String,     // Which webhook fired
      ipAddress: String,
    },

    // ── Assignment ──
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
    assignedToName: String,
    assignedAt: Date,
    territory: String,

    // ── Lead Scoring ──
    score: { type: Number, default: 0, min: 0, max: 100 },
    scoreBreakdown: {
      sourceScore: { type: Number, default: 0 },
      billScore: { type: Number, default: 0 },
      completenessScore: { type: Number, default: 0 },
      engagementScore: { type: Number, default: 0 },
    },

    // ── Duplicate Detection ──
    isDuplicate: { type: Boolean, default: false },
    duplicateOf: { type: mongoose.Schema.Types.ObjectId, ref: "Lead" },
    mergedLeads: [{ type: mongoose.Schema.Types.ObjectId, ref: "Lead" }],

    // ── Notes & Activity ──
    notes: [
      {
        text: String,
        addedBy: String,
        addedById: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    activityLog: [activitySchema],

    // ── Follow-up ──
    followUpDate: Date,
    followUpNote: String,

    // ── Tags ──
    tags: [String],

    // ── Webhook metadata ──
    webhookPayload: mongoose.Schema.Types.Mixed,
    externalId: String, // ID from external system (Google Ads, Meta, etc.)
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
leadSchema.index({ whatsapp: 1 });
leadSchema.index({ email: 1 });
leadSchema.index({ category: 1, status: 1 });
leadSchema.index({ assignedTo: 1 });
leadSchema.index({ source: 1 });
leadSchema.index({ createdAt: -1 });
leadSchema.index({ score: -1 });
leadSchema.index({ externalId: 1 }, { sparse: true });

// ─── Virtual: Bill Amount (normalized across categories) ──────────────────────
leadSchema.virtual("normalizedBill").get(function () {
  if (this.category === "Residential") return parseFloat(this.bill) || 0;
  if (this.category === "Housing Society") return parseFloat(this.monthlyBill) || 0;
  if (this.category === "Commercial") return parseFloat(this.commercialBill) || 0;
  return 0;
});

// ─── Pre-save: Auto scoring ───────────────────────────────────────────────────
leadSchema.pre("save", function () {
  if (this.isNew || this.isModified()) {
    this._calculateScore();
  }
});

leadSchema.methods._calculateScore = function () {
  let score = 0;
  const breakdown = { sourceScore: 0, billScore: 0, completenessScore: 0, engagementScore: 0 };

  // Source score
  const sourceScores = {
    "Google Ads": 25,
    "Meta Ads": 22,
    "Landing Page": 20,
    "Website Form": 18,
    "Webhook": 15,
    "Referral": 20,
    "WhatsApp": 12,
    "Organic": 10,
    "Manual": 5,
    "Other": 5,
  };
  breakdown.sourceScore = sourceScores[this.source] || 5;
  score += breakdown.sourceScore;

  // Bill score (higher bill = higher score)
  const bill = this.normalizedBill;
  if (bill >= 10000) breakdown.billScore = 30;
  else if (bill >= 5000) breakdown.billScore = 22;
  else if (bill >= 2000) breakdown.billScore = 15;
  else if (bill >= 500) breakdown.billScore = 8;
  else if (bill > 0) breakdown.billScore = 4;
  score += breakdown.billScore;

  // Completeness score
  let fields = 0, total = 0;
  const commonFields = ["name", "whatsapp", "email"];
  commonFields.forEach((f) => { total++; if (this[f]) fields++; });

  if (this.category === "Residential") {
    ["pincode", "bill"].forEach((f) => { total++; if (this[f]) fields++; });
  } else if (this.category === "Housing Society") {
    ["societyName", "pincode", "monthlyBill", "designation"].forEach((f) => { total++; if (this[f]) fields++; });
  } else if (this.category === "Commercial") {
    ["companyName", "city", "pincode", "commercialBill"].forEach((f) => { total++; if (this[f]) fields++; });
  }
  breakdown.completenessScore = Math.round((fields / total) * 25);
  score += breakdown.completenessScore;

  // UTM data presence
  if (this.sourceDetails?.utmCampaign) breakdown.engagementScore += 10;
  if (this.sourceDetails?.gclid || this.sourceDetails?.fbclid) breakdown.engagementScore += 10;
  score += breakdown.engagementScore;

  this.score = Math.min(100, score);
  this.scoreBreakdown = breakdown;
};

module.exports = mongoose.model("Lead", leadSchema);


// const mongoose = require("mongoose");

// const leadSchema = new mongoose.Schema({
//   name: String,
//   whatsapp: String,
//   pincode: String,
//   bill: Number,
//   category: String,

//   // NEW FIELD
//   status: {
//     type: String,
//     enum: ["Pending", "Connected", "Rejected"],
//     default: "Pending"
//   }

// }, { timestamps: true });

// module.exports = mongoose.model("Lead", leadSchema);