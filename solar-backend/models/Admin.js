const mongoose = require("mongoose");

// ─── Permission definitions ───────────────────────────────────────────────────
const ALL_PERMISSIONS = [
  // Dashboard
  "view_dashboard",
  // Leads
  "view_leads", "create_leads", "edit_leads", "delete_leads", "export_leads",
  // Contacts
  "view_contacts", "create_contacts", "edit_contacts", "delete_contacts",
  // Newsletter
  "view_newsletters", "delete_newsletters", "export_newsletters",
  // Comments
  "view_comments", "delete_comments",
  // Users & Roles
  "view_users", "create_users", "edit_users", "delete_users",
  "view_roles", "create_roles", "edit_roles", "delete_roles",
  // Settings
  "view_settings", "edit_settings",
  // Analytics
  "view_analytics",
  // Projects
  "view_projects", "create_projects", "edit_projects", "delete_projects",
];

// ─── Default role → permissions map ──────────────────────────────────────────
const DEFAULT_ROLE_PERMISSIONS = {
  superadmin: ALL_PERMISSIONS,
  admin: [
    "view_dashboard",
    "view_leads", "create_leads", "edit_leads", "delete_leads", "export_leads",
    "view_contacts", "create_contacts", "edit_contacts", "delete_contacts",
    "view_newsletters", "delete_newsletters", "export_newsletters",
    "view_comments", "delete_comments",
    "view_users", "create_users", "edit_users",
    "view_roles",
    "view_settings",
    "view_analytics",
    "view_projects", "create_projects", "edit_projects",
  ],
  manager: [
    "view_dashboard",
    "view_leads", "create_leads", "edit_leads", "export_leads",
    "view_contacts", "create_contacts", "edit_contacts",
    "view_newsletters",
    "view_comments",
    "view_users",
    "view_analytics",
    "view_projects", "create_projects", "edit_projects",
  ],
  hr: [
    "view_dashboard",
    "view_users", "create_users", "edit_users",
    "view_settings",
    "view_analytics",
  ],
  sales: [
    "view_dashboard",
    "view_leads", "create_leads", "edit_leads",
    "view_contacts", "create_contacts",
    "view_newsletters",
    "view_analytics",
  ],
  project_manager: [
    "view_dashboard",
    "view_projects", "create_projects", "edit_projects", "delete_projects",
    "view_leads",
    "view_users",
    "view_analytics",
  ],
  employee: [
    "view_dashboard",
    "view_leads",
    "view_projects",
  ],
};

// ─── Admin Schema ─────────────────────────────────────────────────────────────
const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["superadmin", "admin", "manager", "hr", "sales", "project_manager", "employee", "custom"],
      default: "employee",
    },
    // For custom roles or overrides — null means "use role defaults"
    permissions: {
      type: [String],
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
    avatar: {
      type: String,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  { timestamps: true }
);

// ─── Virtual: resolved permissions ────────────────────────────────────────────
adminSchema.virtual("resolvedPermissions").get(function () {
  if (this.permissions && this.permissions.length > 0) return this.permissions;
  return DEFAULT_ROLE_PERMISSIONS[this.role] || [];
});

// ─── Method: check permission ──────────────────────────────────────────────────
adminSchema.methods.hasPermission = function (permission) {
  const perms = this.permissions && this.permissions.length > 0
    ? this.permissions
    : DEFAULT_ROLE_PERMISSIONS[this.role] || [];
  return perms.includes(permission);
};

// ─── Static: get all permission definitions ────────────────────────────────────
adminSchema.statics.getAllPermissions = function () {
  return ALL_PERMISSIONS;
};

adminSchema.statics.getDefaultPermissions = function (role) {
  return DEFAULT_ROLE_PERMISSIONS[role] || [];
};

module.exports = mongoose.model("Admin", adminSchema);
module.exports.ALL_PERMISSIONS = ALL_PERMISSIONS;
module.exports.DEFAULT_ROLE_PERMISSIONS = DEFAULT_ROLE_PERMISSIONS;



// const mongoose = require("mongoose");

// const adminSchema = new mongoose.Schema(
//   {
//     name: String,

//     email: {
//       type: String,
//       required: true,
//       unique: true,
//     },

//     password: {
//       type: String,
//       required: true,
//     },
//   },
//   { timestamps: true }
// );

// module.exports = mongoose.model("Admin", adminSchema);