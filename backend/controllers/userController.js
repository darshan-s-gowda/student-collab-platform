const User = require('../models/User');
const Project = require('../models/Project');
const Request = require('../models/Request');
const {
  validatePassword,
  validateEmail,
  sanitizeGithubUsername,
  sanitizeTagArray,
} = require('../utils/validation');

// GET /api/users/profile (Private - own profile)
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const projectsCreated = await Project.find({ owner_id: user._id })
      .populate('owner_id', 'name college engineering_branch')
      .sort({ created_at: -1 });
    const projectsJoined = await Project.find({ members: user._id, owner_id: { $ne: user._id } })
      .populate('owner_id', 'name college engineering_branch')
      .sort({ created_at: -1 });

    res.json({ ...user.toObject(), projectsCreated, projectsJoined });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load profile' });
  }
};

// GET /api/users/:id (Public / Optional Auth - respects user privacy settings)
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -gender');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isOwnProfile = req.user && req.user._id.toString() === user._id.toString();
    const privacy = user.privacy || {};

    if (privacy.profileVisibility === 'members_only' && !req.user) {
      return res.json({
        _id: user._id,
        name: user.name,
        privacyProtected: true,
        message: 'This student has restricted their profile to signed-in members only.',
      });
    }

    // Determine whether viewer is an active teammate on any project
    let isTeammate = false;
    if (req.user && !isOwnProfile) {
      const sharedProject = await Project.exists({
        members: { $all: [req.user._id, user._id] },
      });
      isTeammate = Boolean(sharedProject);
    }

    const showProjects = isOwnProfile || privacy.showProjects !== false;
    const showGithub = isOwnProfile || privacy.showGithub !== false;
    const showEmail = isOwnProfile || (isTeammate && privacy.showEmailToTeammates === true);

    let projectsCreated = [];
    let projectsJoined = [];
    if (showProjects) {
      projectsCreated = await Project.find({ owner_id: user._id })
        .populate('owner_id', 'name college engineering_branch')
        .sort({ created_at: -1 });
      projectsJoined = await Project.find({ members: user._id, owner_id: { $ne: user._id } })
        .populate('owner_id', 'name college engineering_branch')
        .sort({ created_at: -1 });
    }

    const publicUser = {
      _id: user._id,
      name: user.name,
      college: user.college,
      engineering_branch: user.engineering_branch,
      skills: user.skills,
      bio: user.bio,
      created_at: user.created_at,
      github_profile: showGithub ? user.github_profile : '',
      ...(showEmail ? { email: user.email } : {}),
      projectsHidden: !showProjects,
      projectsCreated,
      projectsJoined,
    };

    res.json(publicUser);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load user profile' });
  }
};

// PUT /api/users/profile
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const {
      name,
      email,
      currentPassword,
      newPassword,
      gender,
      college,
      engineering_branch,
      github_profile,
      skills,
      bio,
      privacy,
    } = req.body;

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters' });
      }
      user.name = name.trim().slice(0, 80);
    }

    if (email !== undefined) {
      if (!validateEmail(email)) {
        return res.status(400).json({ message: 'Please provide a valid email address' });
      }
      const normalized = email.trim().toLowerCase();
      if (normalized !== user.email) {
        const existing = await User.findOne({ email: normalized });
        if (existing) {
          return res.status(400).json({ message: 'Email is already in use by another account' });
        }
        user.email = normalized;
      }
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required to set a new password' });
      }
      const isMatch = await user.matchPassword(currentPassword);
      if (!isMatch) {
        return res.status(401).json({ message: 'Current password is incorrect' });
      }
      const pwError = validatePassword(newPassword);
      if (pwError) return res.status(400).json({ message: pwError });
      user.password = newPassword;
    }

    if (gender !== undefined) {
      const allowedGenders = ['male', 'female', 'other', 'prefer_not_to_say'];
      if (allowedGenders.includes(gender)) user.gender = gender;
    }

    if (college !== undefined && typeof college === 'string') {
      user.college = college.trim().slice(0, 120);
    }
    if (engineering_branch !== undefined && typeof engineering_branch === 'string') {
      user.engineering_branch = engineering_branch.trim().slice(0, 80);
    }
    if (github_profile !== undefined) {
      const cleanGithub = sanitizeGithubUsername(github_profile);
      if (cleanGithub === null) {
        return res.status(400).json({ message: 'Invalid GitHub username format' });
      }
      user.github_profile = cleanGithub;
    }
    if (skills !== undefined) {
      user.skills = sanitizeTagArray(skills);
    }
    if (bio !== undefined && typeof bio === 'string') {
      user.bio = bio.trim().slice(0, 500);
    }

    if (privacy && typeof privacy === 'object') {
      const currentPrivacy = user.privacy ? user.privacy.toObject() : {};
      user.privacy = {
        profileVisibility: ['public', 'members_only'].includes(privacy.profileVisibility)
          ? privacy.profileVisibility
          : currentPrivacy.profileVisibility || 'public',
        showEmailToTeammates:
          typeof privacy.showEmailToTeammates === 'boolean'
            ? privacy.showEmailToTeammates
            : Boolean(currentPrivacy.showEmailToTeammates),
        showGithub:
          typeof privacy.showGithub === 'boolean'
            ? privacy.showGithub
            : currentPrivacy.showGithub !== false,
        showProjects:
          typeof privacy.showProjects === 'boolean'
            ? privacy.showProjects
            : currentPrivacy.showProjects !== false,
      };
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      college: updatedUser.college,
      engineering_branch: updatedUser.engineering_branch,
      github_profile: updatedUser.github_profile,
      skills: updatedUser.skills,
      bio: updatedUser.bio,
      gender: updatedUser.gender,
      privacy: updatedUser.privacy,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update profile' });
  }
};

// DELETE /api/users/profile (Account & data deletion for user privacy)
const deleteUserAccount = async (req, res) => {
  try {
    const { password } = req.body || {};
    if (!password) {
      return res.status(400).json({ message: 'Please enter your password to confirm account deletion' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password' });
    }

    // Delete projects owned by user and their requests
    const ownedProjects = await Project.find({ owner_id: user._id }).select('_id');
    const ownedIds = ownedProjects.map((p) => p._id);
    if (ownedIds.length > 0) {
      await Request.deleteMany({ project_id: { $in: ownedIds } });
      await Project.deleteMany({ owner_id: user._id });
    }

    // Delete requests sent by user & remove user from other projects
    await Request.deleteMany({ student_id: user._id });
    await Project.updateMany({ members: user._id }, { $pull: { members: user._id } });
    await user.deleteOne();

    res.json({ message: 'Account and associated data permanently deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete account' });
  }
};

module.exports = { getUserProfile, updateUserProfile, getUserById, deleteUserAccount };
