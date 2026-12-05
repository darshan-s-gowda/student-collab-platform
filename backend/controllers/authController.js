const jwt = require('jsonwebtoken');
const User = require('../models/User');
const {
  validatePassword,
  validateEmail,
  sanitizeGithubUsername,
  sanitizeTagArray,
} = require('../utils/validation');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const formatAuthUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  college: user.college,
  engineering_branch: user.engineering_branch,
  github_profile: user.github_profile,
  skills: user.skills,
  bio: user.bio,
  gender: user.gender,
  privacy: user.privacy,
  token: generateToken(user._id),
});

// POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      gender,
      college,
      engineering_branch,
      github_profile,
      skills,
      bio,
    } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters' });
    }
    if (!validateEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }
    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    const cleanGithub = sanitizeGithubUsername(github_profile);
    if (cleanGithub === null) {
      return res.status(400).json({ message: 'Invalid GitHub username format' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const allowedGenders = ['male', 'female', 'other', 'prefer_not_to_say'];
    const safeGender = allowedGenders.includes(gender) ? gender : 'prefer_not_to_say';

    const user = await User.create({
      name: name.trim().slice(0, 80),
      email: normalizedEmail,
      password,
      gender: safeGender,
      college: typeof college === 'string' ? college.trim().slice(0, 120) : '',
      engineering_branch: typeof engineering_branch === 'string' ? engineering_branch.trim().slice(0, 80) : '',
      github_profile: cleanGithub,
      skills: sanitizeTagArray(skills),
      bio: typeof bio === 'string' ? bio.trim().slice(0, 500) : '',
    });

    res.status(201).json(formatAuthUser(user));
  } catch (error) {
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
};

// POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!validateEmail(email) || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Please provide valid email and password' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (user && (await user.matchPassword(password))) {
      return res.json(formatAuthUser(user));
    }

    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed. Please try again.' });
  }
};

module.exports = { registerUser, loginUser };
