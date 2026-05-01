const Role = require("../models/Role");
const Admin = require("../models/Admin");

// ─── Get all roles ─────────────────────────────────────────────────────────────
exports.getRoles = async (req, res) => {
  try {
    const { ALL_PERMISSIONS, DEFAULT_ROLE_PERMISSIONS } = require("../models/Admin");

    // Built-in system roles
    const systemRoles = [
      { _id: "superadmin", name: "Super Admin", slug: "superadmin", isSystem: true, color: "#ef4444", permissions: DEFAULT_ROLE_PERMISSIONS.superadmin, description: "Full system access" },
      { _id: "admin", name: "Admin", slug: "admin", isSystem: true, color: "#f97316", permissions: DEFAULT_ROLE_PERMISSIONS.admin, description: "Administrative access" },
      { _id: "manager", name: "Manager", slug: "manager", isSystem: true, color: "#8b5cf6", permissions: DEFAULT_ROLE_PERMISSIONS.manager, description: "Management access" },
      { _id: "hr", name: "HR", slug: "hr", isSystem: true, color: "#06b6d4", permissions: DEFAULT_ROLE_PERMISSIONS.hr, description: "Human resources access" },
      { _id: "sales", name: "Sales", slug: "sales", isSystem: true, color: "#10b981", permissions: DEFAULT_ROLE_PERMISSIONS.sales, description: "Sales team access" },
      { _id: "project_manager", name: "Project Manager", slug: "project_manager", isSystem: true, color: "#f59e0b", permissions: DEFAULT_ROLE_PERMISSIONS.project_manager, description: "Project management access" },
      { _id: "employee", name: "Employee", slug: "employee", isSystem: true, color: "#6366f1", permissions: DEFAULT_ROLE_PERMISSIONS.employee, description: "Basic employee access" },
    ];

    // Custom roles from DB
    const customRoles = await Role.find().populate("createdBy", "name email").sort({ createdAt: -1 });

    res.json({
      systemRoles,
      customRoles,
      allPermissions: ALL_PERMISSIONS,
    });
  } catch (error) {
    console.error("Get roles error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── Create custom role ────────────────────────────────────────────────────────
exports.createRole = async (req, res) => {
  try {
    const { name, description, permissions, color } = req.body;

    if (!name || !permissions) {
      return res.status(400).json({ message: "Name and permissions are required" });
    }

    const slug = name.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");

    const existing = await Role.findOne({ slug });
    if (existing) {
      return res.status(409).json({ message: "A role with this name already exists" });
    }

    const role = new Role({
      name,
      slug,
      description: description || "",
      permissions,
      color: color || "#6366f1",
      isSystem: false,
      createdBy: req.admin._id,
    });

    await role.save();
    res.status(201).json({ message: "Role created successfully", role });
  } catch (error) {
    console.error("Create role error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ─── Update custom role ────────────────────────────────────────────────────────
exports.updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, permissions, color } = req.body;

    const role = await Role.findById(id);
    if (!role) return res.status(404).json({ message: "Role not found" });
    if (role.isSystem) return res.status(400).json({ message: "Cannot edit system roles" });

    if (name) {
      role.name = name;
      role.slug = name.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
    }
    if (description !== undefined) role.description = description;
    if (permissions) role.permissions = permissions;
    if (color) role.color = color;

    await role.save();
    res.json({ message: "Role updated successfully", role });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ─── Delete custom role ────────────────────────────────────────────────────────
exports.deleteRole = async (req, res) => {
  try {
    const { id } = req.params;

    const role = await Role.findById(id);
    if (!role) return res.status(404).json({ message: "Role not found" });
    if (role.isSystem) return res.status(400).json({ message: "Cannot delete system roles" });

    // Check if any users have this role
    const usersWithRole = await Admin.countDocuments({ role: role.slug });
    if (usersWithRole > 0) {
      return res.status(400).json({
        message: `Cannot delete role. ${usersWithRole} user(s) are assigned this role.`,
      });
    }

    await Role.findByIdAndDelete(id);
    res.json({ message: "Role deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};