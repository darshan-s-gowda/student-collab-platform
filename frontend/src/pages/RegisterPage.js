import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/api';
import { useAuth } from '../context/AuthContext';

const BRANCHES = [
  'Computer Science',
  'Information Technology',
  'Electronics',
  'Electrical',
  'Mechanical',
  'Civil',
  'Chemical',
  'Aerospace',
  'Biomedical',
  'Data Science',
  'AI/ML',
  'Other',
];

const getPasswordStrength = (pw) => {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
};

const RegisterPage = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    gender: 'prefer_not_to_say',
    college: '',
    engineering_branch: '',
    github_profile: '',
    skills: '',
    bio: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const strength = getPasswordStrength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        skills: form.skills ? form.skills.split(',').map((s) => s.trim()).filter(Boolean) : [],
      };
      const { data } = await registerUser(payload);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12 animate-fade-in">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-accent-600 flex items-center justify-center shadow-lg shadow-brand-900/50">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="font-display font-bold text-xl text-white">
              Student<span className="text-brand-400">Collab</span>
            </span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-slate-100">Create your account</h1>
          <p className="text-slate-400 mt-1.5 text-sm">Join the privacy-first student collaboration network</p>
        </div>

        <div className="card glow-teal border-slate-800">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-rose-500/10 border border-rose-500/25 rounded-xl px-4 py-3 text-sm text-rose-300">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  className="input-field"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Email * <span className="text-xs text-slate-500 font-normal">(kept private by default)</span></label>
                <input
                  type="email"
                  name="email"
                  className="input-field"
                  placeholder="you@college.edu"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    className="input-field pr-16"
                    placeholder="8+ chars with uppercase, lowercase & number"
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-brand-300 font-medium"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {form.password && (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((lvl) => (
                        <div
                          key={lvl}
                          className={`h-1 rounded-full transition-colors ${
                            strength >= lvl
                              ? strength >= 4
                                ? 'bg-emerald-400'
                                : strength >= 3
                                ? 'bg-brand-400'
                                : 'bg-amber-400'
                              : 'bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-slate-400">
                      {strength >= 4 ? 'Strong' : strength >= 3 ? 'Good' : 'Weak'}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="label">Gender <span className="text-xs text-slate-500 font-normal">(private)</span></label>
                <select name="gender" className="input-field" value={form.gender} onChange={handleChange}>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="label">Branch *</label>
                <select name="engineering_branch" className="input-field" value={form.engineering_branch} onChange={handleChange} required>
                  <option value="">Select branch</option>
                  {BRANCHES.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label">College *</label>
                <input
                  type="text"
                  name="college"
                  className="input-field"
                  placeholder="Your college or university name"
                  value={form.college}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">GitHub Username</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm">github.com/</span>
                  <input
                    type="text"
                    name="github_profile"
                    className="input-field pl-24"
                    placeholder="yourusername"
                    value={form.github_profile}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Skills <span className="text-slate-500 font-normal">(comma-separated)</span></label>
                <input
                  type="text"
                  name="skills"
                  className="input-field"
                  placeholder="React, Node.js, Python, Machine Learning..."
                  value={form.skills}
                  onChange={handleChange}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Bio</label>
                <textarea
                  name="bio"
                  className="input-field h-20 resize-none"
                  placeholder="Tell others about your interests..."
                  maxLength={500}
                  value={form.bio}
                  onChange={handleChange}
                />
              </div>
            </div>

            <p className="text-xs text-slate-500">
              By creating an account, you agree to our{' '}
              <Link to="/privacy" className="text-brand-400 hover:text-brand-300 underline">
                Privacy & Security Policy
              </Link>
              . Your email is hidden from public profiles by default.
            </p>

            <button type="submit" disabled={loading} className="btn-primary w-full text-base py-3 mt-1">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
