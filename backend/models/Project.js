const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  tech_stack: [{ type: String, trim: true, maxlength: 40 }],
  required_skills: [{ type: String, trim: true, maxlength: 40 }],
  required_members: { type: Number, default: 2, min: 1, max: 20 },
  owner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Project', projectSchema);
