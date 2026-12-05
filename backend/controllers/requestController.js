const mongoose = require('mongoose');
const Request = require('../models/Request');
const Project = require('../models/Project');

// POST /api/requests/send
const sendRequest = async (req, res) => {
  try {
    const { project_id, message } = req.body;

    if (!project_id || !mongoose.Types.ObjectId.isValid(project_id)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await Project.findById(project_id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.status !== 'open') {
      return res.status(400).json({ message: 'This project is no longer accepting new members' });
    }

    if (project.members.length >= project.required_members) {
      return res.status(400).json({ message: 'This project team is already full' });
    }

    if (project.owner_id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot request to join your own project' });
    }

    if (project.members.some((m) => m.toString() === req.user._id.toString())) {
      return res.status(400).json({ message: 'You are already a member of this project' });
    }

    const existingRequest = await Request.findOne({
      project_id,
      student_id: req.user._id,
      status: 'pending',
    });
    if (existingRequest) return res.status(400).json({ message: 'Request already sent' });

    const safeMessage = typeof message === 'string' ? message.trim().slice(0, 500) : '';

    const request = await Request.create({
      project_id,
      student_id: req.user._id,
      message: safeMessage,
    });

    await request.populate('student_id', 'name college engineering_branch skills');
    await request.populate('project_id', 'title');
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: 'Failed to send request' });
  }
};

// GET /api/requests/project/:projectId
const getProjectRequests = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.owner_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view requests for this project' });
    }

    const requests = await Request.find({ project_id: req.params.projectId })
      .populate('student_id', 'name email college engineering_branch skills github_profile bio privacy')
      .populate('project_id', 'title')
      .sort({ created_at: -1 });

    // Respect each applicant's privacy preferences
    const sanitized = requests.map((r) => {
      const obj = r.toObject();
      if (obj.student_id) {
        const priv = obj.student_id.privacy || {};
        const showEmail = obj.status === 'accepted' && priv.showEmailToTeammates === true;
        const showGithub = priv.showGithub !== false;
        obj.student_id = {
          _id: obj.student_id._id,
          name: obj.student_id.name,
          college: obj.student_id.college,
          engineering_branch: obj.student_id.engineering_branch,
          skills: obj.student_id.skills,
          bio: obj.student_id.bio,
          ...(showGithub && obj.student_id.github_profile ? { github_profile: obj.student_id.github_profile } : {}),
          ...(showEmail ? { email: obj.student_id.email } : {}),
        };
      }
      return obj;
    });

    res.json(sanitized);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load requests' });
  }
};

// GET /api/requests/my
const getMyRequests = async (req, res) => {
  try {
    const requests = await Request.find({ student_id: req.user._id })
      .populate('project_id', 'title description owner_id status')
      .sort({ created_at: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load your requests' });
  }
};

// PUT /api/requests/accept/:requestId
const acceptRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.requestId).populate('project_id');
    if (!request) return res.status(404).json({ message: 'Request not found' });

    const project = request.project_id;
    if (!project) return res.status(404).json({ message: 'Associated project not found' });

    if (project.owner_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to accept this request' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ message: `Request has already been ${request.status}` });
    }

    if (project.members.length >= project.required_members) {
      return res.status(400).json({ message: 'Project team is already full' });
    }

    request.status = 'accepted';
    await request.save();

    if (!project.members.some((m) => m.toString() === request.student_id.toString())) {
      project.members.push(request.student_id);
      if (project.members.length >= project.required_members) {
        project.status = 'closed';
      }
      await project.save();
    }

    res.json({ message: 'Request accepted', request });
  } catch (error) {
    res.status(500).json({ message: 'Failed to accept request' });
  }
};

// PUT /api/requests/reject/:requestId
const rejectRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.requestId).populate('project_id');
    if (!request) return res.status(404).json({ message: 'Request not found' });

    const project = request.project_id;
    if (!project) return res.status(404).json({ message: 'Associated project not found' });

    if (project.owner_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to reject this request' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ message: `Request has already been ${request.status}` });
    }

    request.status = 'rejected';
    await request.save();

    res.json({ message: 'Request rejected', request });
  } catch (error) {
    res.status(500).json({ message: 'Failed to reject request' });
  }
};

module.exports = { sendRequest, getProjectRequests, acceptRequest, rejectRequest, getMyRequests };
