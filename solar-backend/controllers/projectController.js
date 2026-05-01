const Project = require("../models/Project");

const buildImagePath = (file) => {
  if (!file) return "";
  return `/uploads/projects/${file.filename}`;
};

const parseCoveragePoints = (value) => {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

exports.getProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch projects",
      error: error.message,
    });
  }
};

exports.getProjectBySlug = async (req, res) => {
  try {
    const project = await Project.findOne({ slug: req.params.slug });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch project",
      error: error.message,
    });
  }
};

exports.createProject = async (req, res) => {
  try {
    const existing = await Project.findOne({ slug: req.body.slug?.trim() });

    if (existing) {
      return res.status(400).json({ message: "Slug already exists" });
    }

    const project = new Project({
      slug: req.body.slug?.trim(),
      title: req.body.title?.trim(),
      date: req.body.date?.trim(),
      category: req.body.category?.trim(),
      capacity: req.body.capacity?.trim(),
      kw: req.body.kw?.trim(),
      fullDescription: req.body.fullDescription?.trim(),

      cardImage: buildImagePath(req.files?.cardImage?.[0]),
      heroImage: buildImagePath(req.files?.heroImage?.[0]),

      solarSection: {
        titleLine1: req.body.titleLine1?.trim() || "",
        titleLine2: req.body.titleLine2?.trim() || "",
        coverLabel: req.body.coverLabel?.trim() || "",
        coveragePoints: parseCoveragePoints(req.body.coveragePoints),
        yearsText: req.body.yearsText?.trim() || "",
        experienceText: req.body.experienceText?.trim() || "",
        mainImage: buildImagePath(req.files?.mainImage?.[0]),
        smallImage: buildImagePath(req.files?.smallImage?.[0]),
      },
    });

    await project.save();

    res.status(201).json({
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create project",
      error: error.message,
    });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const existing = await Project.findById(req.params.id);

    if (!existing) {
      return res.status(404).json({ message: "Project not found" });
    }

    existing.slug = req.body.slug?.trim() || existing.slug;
    existing.title = req.body.title?.trim() || existing.title;
    existing.date = req.body.date?.trim() || existing.date;
    existing.category = req.body.category?.trim() || existing.category;
    existing.capacity = req.body.capacity?.trim() || existing.capacity;
    existing.kw = req.body.kw?.trim() || existing.kw;
    existing.fullDescription =
      req.body.fullDescription?.trim() || existing.fullDescription;

    if (req.files?.cardImage?.[0]) {
      existing.cardImage = buildImagePath(req.files.cardImage[0]);
    }

    if (req.files?.heroImage?.[0]) {
      existing.heroImage = buildImagePath(req.files.heroImage[0]);
    }

    existing.solarSection = {
      titleLine1: req.body.titleLine1?.trim() || existing.solarSection?.titleLine1 || "",
      titleLine2: req.body.titleLine2?.trim() || existing.solarSection?.titleLine2 || "",
      coverLabel: req.body.coverLabel?.trim() || existing.solarSection?.coverLabel || "",
      coveragePoints:
        parseCoveragePoints(req.body.coveragePoints).length > 0
          ? parseCoveragePoints(req.body.coveragePoints)
          : existing.solarSection?.coveragePoints || [],
      yearsText: req.body.yearsText?.trim() || existing.solarSection?.yearsText || "",
      experienceText:
        req.body.experienceText?.trim() || existing.solarSection?.experienceText || "",
      mainImage: req.files?.mainImage?.[0]
        ? buildImagePath(req.files.mainImage[0])
        : existing.solarSection?.mainImage || "",
      smallImage: req.files?.smallImage?.[0]
        ? buildImagePath(req.files.smallImage[0])
        : existing.solarSection?.smallImage || "",
    };

    await existing.save();

    res.status(200).json({
      message: "Project updated successfully",
      project: existing,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update project",
      error: error.message,
    });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({
      message: "Project deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete project",
      error: error.message,
    });
  }
};

// const Project = require("../models/Project");

// exports.getProjects = async (req, res) => {
//   try {
//     const projects = await Project.find().sort({ createdAt: -1 });
//     res.status(200).json(projects);
//   } catch (error) {
//     res.status(500).json({
//       message: "Failed to fetch projects",
//       error: error.message,
//     });
//   }
// };

// exports.getProjectBySlug = async (req, res) => {
//   try {
//     const project = await Project.findOne({ slug: req.params.slug });

//     if (!project) {
//       return res.status(404).json({ message: "Project not found" });
//     }

//     res.status(200).json(project);
//   } catch (error) {
//     res.status(500).json({
//       message: "Failed to fetch project",
//       error: error.message,
//     });
//   }
// };

// exports.createProject = async (req, res) => {
//   try {
//     const existing = await Project.findOne({ slug: req.body.slug });

//     if (existing) {
//       return res.status(400).json({ message: "Slug already exists" });
//     }

//     const project = new Project(req.body);
//     await project.save();

//     res.status(201).json({
//       message: "Project created successfully",
//       project,
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: "Failed to create project",
//       error: error.message,
//     });
//   }
// };

// exports.updateProject = async (req, res) => {
//   try {
//     const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
//       new: true,
//       runValidators: true,
//     });

//     if (!project) {
//       return res.status(404).json({ message: "Project not found" });
//     }

//     res.status(200).json({
//       message: "Project updated successfully",
//       project,
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: "Failed to update project",
//       error: error.message,
//     });
//   }
// };

// exports.deleteProject = async (req, res) => {
//   try {
//     const project = await Project.findByIdAndDelete(req.params.id);

//     if (!project) {
//       return res.status(404).json({ message: "Project not found" });
//     }

//     res.status(200).json({
//       message: "Project deleted successfully",
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: "Failed to delete project",
//       error: error.message,
//     });
//   }
// };