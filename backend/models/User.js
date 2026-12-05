const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120 },
  password: { type: String, required: true, minlength: 8 },
  gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not_to_say'], default: 'prefer_not_to_say' },
  college: { type: String, default: '', trim: true, maxlength: 120 },
  engineering_branch: { type: String, default: '', trim: true, maxlength: 80 },
  github_profile: { type: String, default: '', trim: true, maxlength: 40 },
  skills: [{ type: String, trim: true, maxlength: 40 }],
  bio: { type: String, default: '', trim: true, maxlength: 500 },
  privacy: {
    profileVisibility: { type: String, enum: ['public', 'members_only'], default: 'public' },
    showEmailToTeammates: { type: Boolean, default: false },
    showGithub: { type: Boolean, default: true },
    showProjects: { type: Boolean, default: true },
  },
  created_at: { type: Date, default: Date.now },
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
