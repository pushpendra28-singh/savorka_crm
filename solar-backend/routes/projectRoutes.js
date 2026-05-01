const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadProjectImages");

const {
  getProjects,
  getProjectBySlug,
  createProject,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

// ✅ GET all
router.get("/projects", getProjects);

// ✅ GET by slug
router.get("/projects/:slug", getProjectBySlug);

// ✅ POST (ONLY ONE, with upload)
router.post(
  "/projects",
  upload.fields([
    { name: "cardImage", maxCount: 1 },
    { name: "heroImage", maxCount: 1 },
    { name: "mainImage", maxCount: 1 },
    { name: "smallImage", maxCount: 1 },
  ]),
  createProject
);

// ✅ UPDATE
router.patch(
  "/projects/:id",
  upload.fields([
    { name: "cardImage", maxCount: 1 },
    { name: "heroImage", maxCount: 1 },
    { name: "mainImage", maxCount: 1 },
    { name: "smallImage", maxCount: 1 },
  ]),
  updateProject
);

// ✅ DELETE
router.delete("/projects/:id", deleteProject);

module.exports = router;