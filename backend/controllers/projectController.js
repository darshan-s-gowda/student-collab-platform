const Project = require('../models/Project');
const Request = require('../models/Request');
const { sanitizeTagArray } = require('../utils/validation');

// POST /api/projects/create
const createProject = async (req, res) => {
  try {
    const { title, description, tech_stack, required_skills, required_members } = req.body;

    if (!title || typeof title !== 'string' || title.trim().length < 3) {
      return res.status(400).json({ message: 'Project title must be at least 3 characters' });
    }
    if (!description || typeof description !== 'string' || description.trim().length < 10) {
      return res.status(400).json({ message: 'Project description must be at least 10 characters' });
    }

    const memberCount = Number(required_members) || 2;
    if (memberCount < 1 || memberCount > 20) {
      return res.status(400).json({ message: 'Team size must be between 1 and 20' });
    }

    const project = await Project.create({
      title: title.trim().slice(0, 120),
      description: description.trim().slice(0, 2000),
      tech_stack: sanitizeTagArray(tech_stack),
      required_skills: sanitizeTagArray(required_skills),
      required_members: memberCount,
      owner_id: req.user._id,
      members: [req.user._id],
    });

    const populated = await project.populate('owner_id', 'name college engineering_branch');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create project' });
  }
};

// GET /api/projects (Public feed - never exposes user emails)
const getProjects = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status === 'open' || status === 'closed') {
      query.status = status;
    }

    const projects = await Project.find(query)
      .populate('owner_id', 'name college engineering_branch')
      .populate('members', 'name')
      .sort({ created_at: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load projects' });
  }
};

// GET /api/projects/:id (Public details - respects owner GitHub privacy, never exposes emails)
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner_id', 'name college engineering_branch github_profile privacy')
      .populate('members', 'name college engineering_branch');

    if (!project) return res.status(404).json({ message: 'Project not found' });

    const obj = project.toObject();
    if (obj.owner_id) {
      const showGithub = obj.owner_id.privacy?.showGithub !== false;
      obj.owner_id = {
        _id: obj.owner_id._id,
        name: obj.owner_id.name,
        college: obj.owner_id.college,
        engineering_branch: obj.owner_id.engineering_branch,
        ...(showGithub && obj.owner_id.github_profile
          ? { github_profile: obj.owner_id.github_profile }
          : {}),
      };
    }

    res.json(obj);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load project' });
  }
};

// DELETE /api/projects/:id
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.owner_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this project' });
    }

    await Request.deleteMany({ project_id: project._id });
    await project.deleteOne();
    res.json({ message: 'Project removed' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete project' });
  }
};

// PUT /api/projects/:id
const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.owner_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this project' });
    }

    const { title, description, tech_stack, required_skills, required_members, status } = req.body;

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length < 3) {
        return res.status(400).json({ message: 'Project title must be at least 3 characters' });
      }
      project.title = title.trim().slice(0, 120);
    }

    if (description !== undefined) {
      if (typeof description !== 'string' || description.trim().length < 10) {
        return res.status(400).json({ message: 'Project description must be at least 10 characters' });
      }
      project.description = description.trim().slice(0, 2000);
    }

    if (tech_stack !== undefined) project.tech_stack = sanitizeTagArray(tech_stack);
    if (required_skills !== undefined) project.required_skills = sanitizeTagArray(required_skills);

    if (required_members !== undefined) {
      const count = Number(required_members);
      if (Number.isNaN(count) || count < project.members.length || count > 20) {
        return res.status(400).json({
          message: `Team size must be between ${project.members.length} (current members) and 20`,
        });
      }
      project.required_members = count;
    }

    if (status !== undefined) {
      if (!['open', 'closed'].includes(status)) {
        return res.status(400).json({ message: 'Invalid project status' });
      }
      project.status = status;
    }

    const updated = await project.save();
    await updated.populate('owner_id', 'name college engineering_branch');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update project' });
  }
};

module.exports = { createProject, getProjects, getProjectById, deleteProject, updateProject };
