import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProfile, updateProfile, deleteAccount, getGitHubRepos } from '../services/api';
import SkillTag from '../components/SkillTag';
import ProjectCard from '../components/ProjectCard';
import Modal from '../components/Modal';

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

const ToggleRow = ({ label, description, checked, onChange }) => (
  <label className="flex items-start justify-between gap-4 p-4 rounded-xl bg-surface-900/70 border border-slate-800 cursor-pointer hover:border-brand-500/30 transition-colors">
    <div>
      <p className="text-sm font-semibold text-slate-200">{label}</p>
      <p className="text-xs text-slate-400 mt-0.5">{description}</p>
    </div>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="mt-1 h-4 w-4 accent-teal-500 rounded cursor-pointer shrink-0"
    />
  </label>
);

const ProfilePage = () => {
  const { updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [repos, setRepos] = useState([]);
  const [reposLoading, setReposLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'edit' | 'privacy'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [skillInput, setSkillInput] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    college: '',
    engineering_branch: '',
    github_profile: '',
    bio: '',
    gender: 'prefer_not_to_say',
    skills: [],
  });

  const [privacy, setPrivacy] = useState({
    profileVisibility: 'public',
    showEmailToTeammates: false,
    showGithub: true,
    showProjects: true,
  });

  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [deleteModal, setDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  const fetchRepos = async (username) => {
    if (!username) return;
    setReposLoading(true);
    try {
      const { data } = await getGitHubRepos(username);
      setRepos(data);
    } catch {
      setRepos([]);
    } finally {
      setReposLoading(false);
    }
  };

  const fetchProfile = useCallback(async () => {
    try {
      const { data } = await getProfile();
      setProfile(data);
      setForm({
        name: data.name || '',
        email: data.email || '',
        college: data.college || '',
        engineering_branch: data.engineering_branch || '',
        github_profile: data.github_profile || '',
        bio: data.bio || '',
        gender: data.gender || 'prefer_not_to_say',
        skills: data.skills || [],
      });
      setPrivacy({
        profileVisibility: data.privacy?.profileVisibility || 'public',
        showEmailToTeammates: Boolean(data.privacy?.showEmailToTeammates),
        showGithub: data.privacy?.showGithub !== false,
        showProjects: data.privacy?.showProjects !== false,
      });
      if (data.github_profile) fetchRepos(data.github_profile);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !form.skills.includes(trimmed)) {
      setForm({ ...form, skills: [...form.skills, trimmed] });
    }
    setSkillInput('');
  };

  const removeSkill = (skill) => setForm({ ...form, skills: form.skills.filter((s) => s !== skill) });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await updateProfile(form);
      updateUser(data);
      setSuccess('Profile updated successfully!');
      setActiveTab('overview');
      fetchProfile();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePrivacy = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await updateProfile({ privacy });
      updateUser(data);
      setSuccess('Privacy preferences saved!');
      fetchProfile();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save privacy settings');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setSuccess('Password updated securely!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update password');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    setDeleting(true);
    setError('');
    try {
      await deleteAccount(deletePassword);
      logout();
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete account');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container max-w-4xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 bg-surface-800 rounded-2xl" />
            <div className="space-y-2">
              <div className="h-6 bg-surface-800 rounded w-40" />
              <div className="h-4 bg-surface-800 rounded w-56" />
            </div>
          </div>
          <div className="card h-48" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Profile Header */}
      <div className="card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-600 flex items-center justify-center text-3xl font-bold text-white shadow-xl shrink-0">
            {profile?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold text-slate-100">{profile?.name}</h1>
              <span className="badge bg-brand-500/15 text-brand-300 border border-brand-500/30">
                {privacy.profileVisibility === 'members_only' ? '🔒 Members Only' : '🌐 Public Profile'}
              </span>
            </div>
            <p className="text-slate-400 text-sm mt-0.5">{profile?.email}</p>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-slate-500">
              {profile?.college && <span>{profile.college}</span>}
              {profile?.engineering_branch && <span>· {profile.engineering_branch}</span>}
              {profile?.github_profile && (
                <a
                  href={`https://github.com/${profile.github_profile}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-400 hover:text-brand-300 transition-colors"
                >
                  · @{profile.github_profile}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-slate-800">
          {[
            ['overview', 'Overview'],
            ['edit', 'Edit Profile'],
            ['privacy', 'Privacy & Security'],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => {
                setActiveTab(key);
                setError('');
                setSuccess('');
              }}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === key
                  ? 'bg-brand-600 text-white shadow'
                  : 'bg-surface-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/25 rounded-xl px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-3 text-sm text-emerald-300">
          {success}
        </div>
      )}

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {(profile?.bio || profile?.skills?.length > 0) && (
            <div className="card space-y-4">
              {profile?.bio && <p className="text-slate-300 text-sm leading-relaxed">{profile.bio}</p>}
              {profile?.skills?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((s, i) => (
                    <SkillTag key={s} skill={s} index={i} />
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="card text-center">
              <div className="font-display text-3xl font-bold text-gradient-bright">
                {profile?.projectsCreated?.length || 0}
              </div>
              <div className="text-sm text-slate-400 mt-1">Projects Created</div>
            </div>
            <div className="card text-center">
              <div className="font-display text-3xl font-bold text-gradient-bright">
                {profile?.projectsJoined?.length || 0}
              </div>
              <div className="text-sm text-slate-400 mt-1">Projects Joined</div>
            </div>
          </div>

          {profile?.github_profile && (
            <div>
              <h2 className="section-title mb-4">GitHub Repositories</h2>
              {reposLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="card h-24 animate-pulse" />
                  ))}
                </div>
              ) : repos.length === 0 ? (
                <div className="card text-center py-8">
                  <p className="text-slate-500 text-sm">
                    No public repositories found for @{profile.github_profile}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {repos.map((repo) => (
                    <a
                      key={repo.id}
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="card-hover group block"
                    >
                      <h3 className="font-mono text-sm font-medium text-brand-400 group-hover:text-brand-300 truncate mb-1.5">
                        {repo.name}
                      </h3>
                      {repo.description && (
                        <p className="text-xs text-slate-400 line-clamp-2 mb-2">{repo.description}</p>
                      )}
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        {repo.language && <span>● {repo.language}</span>}
                        <span>★ {repo.stargazers_count}</span>
                        <span>⑂ {repo.forks_count}</span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {profile?.projectsCreated?.length > 0 && (
            <div>
              <h2 className="section-title mb-4">Projects Created</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {profile.projectsCreated.map((p) => (
                  <ProjectCard key={p._id} project={p} />
                ))}
              </div>
            </div>
          )}

          {profile?.projectsJoined?.length > 0 && (
            <div>
              <h2 className="section-title mb-4">Projects Joined</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {profile.projectsJoined.map((p) => (
                  <ProjectCard key={p._id} project={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: EDIT PROFILE */}
      {activeTab === 'edit' && (
        <div className="card border-brand-500/20">
          <h2 className="font-display font-bold text-lg text-slate-100 mb-5">Edit Profile</h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name</label>
                <input type="text" name="name" className="input-field" value={form.name} onChange={handleChange} required />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" name="email" className="input-field" value={form.email} onChange={handleChange} required />
              </div>
              <div>
                <label className="label">College</label>
                <input type="text" name="college" className="input-field" value={form.college} onChange={handleChange} />
              </div>
              <div>
                <label className="label">Branch</label>
                <select name="engineering_branch" className="input-field" value={form.engineering_branch} onChange={handleChange}>
                  <option value="">Select branch</option>
                  {BRANCHES.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Gender (private)</label>
                <select name="gender" className="input-field" value={form.gender} onChange={handleChange}>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="label">GitHub Username</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">github.com/</span>
                  <input type="text" name="github_profile" className="input-field pl-24" value={form.github_profile} onChange={handleChange} />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Bio</label>
                <textarea name="bio" className="input-field h-24 resize-none" maxLength={500} value={form.bio} onChange={handleChange} placeholder="Tell others about yourself..." />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Skills</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Add skill and press Enter"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                  />
                  <button type="button" onClick={addSkill} className="btn-secondary px-4 shrink-0">
                    Add
                  </button>
                </div>
                {form.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 p-3 bg-surface-900/60 rounded-xl border border-slate-800">
                    {form.skills.map((s, i) => (
                      <SkillTag key={s} skill={s} index={i} onRemove={removeSkill} />
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setActiveTab('overview')} className="btn-secondary flex-1">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary flex-1">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB: PRIVACY & SECURITY */}
      {activeTab === 'privacy' && (
        <div className="space-y-6">
          <div className="card space-y-4">
            <div>
              <h2 className="font-display font-bold text-lg text-slate-100">Privacy Controls</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Choose what other students and visitors can see on your profile.
              </p>
            </div>

            <div>
              <label className="label">Profile Visibility</label>
              <select
                className="input-field max-w-sm"
                value={privacy.profileVisibility}
                onChange={(e) => setPrivacy({ ...privacy, profileVisibility: e.target.value })}
              >
                <option value="public">Public (anyone visiting StudentCollab)</option>
                <option value="members_only">Signed-in Members Only</option>
              </select>
            </div>

            <div className="space-y-3">
              <ToggleRow
                label="Share email with accepted teammates"
                description="Your email is always hidden publicly. Enable this only if you want accepted project teammates to see your email."
                checked={privacy.showEmailToTeammates}
                onChange={(val) => setPrivacy({ ...privacy, showEmailToTeammates: val })}
              />
              <ToggleRow
                label="Show GitHub profile & repositories"
                description="Display your linked GitHub handle and public repos on your profile and project pages."
                checked={privacy.showGithub}
                onChange={(val) => setPrivacy({ ...privacy, showGithub: val })}
              />
              <ToggleRow
                label="Show created & joined projects"
                description="Allow visitors to view the list of projects you have created or joined."
                checked={privacy.showProjects}
                onChange={(val) => setPrivacy({ ...privacy, showProjects: val })}
              />
            </div>

            <button type="button" onClick={handleSavePrivacy} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Privacy Preferences'}
            </button>
          </div>

          {/* Password Update */}
          <div className="card space-y-4">
            <div>
              <h2 className="font-display font-bold text-lg text-slate-100">Change Password</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Use at least 8 characters with uppercase, lowercase, and a number.
              </p>
            </div>
            <form onSubmit={handleChangePassword} className="space-y-3 max-w-md">
              <div>
                <label className="label">Current Password</label>
                <input
                  type="password"
                  className="input-field"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">New Password</label>
                <input
                  type="password"
                  className="input-field"
                  minLength={8}
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Confirm New Password</label>
                <input
                  type="password"
                  className="input-field"
                  minLength={8}
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  required
                />
              </div>
              <button type="submit" disabled={saving} className="btn-secondary">
                {saving ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

          {/* Danger Zone */}
          <div className="card border-rose-500/25 bg-rose-500/5 space-y-3">
            <h2 className="font-display font-bold text-lg text-rose-300">Delete Account</h2>
            <p className="text-xs text-slate-400">
              Permanently deletes your profile, owned projects, and collaboration requests. This action cannot be undone.
            </p>
            <button
              type="button"
              onClick={() => setDeleteModal(true)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-rose-300 border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 transition-colors"
            >
              Delete My Account
            </button>
          </div>
        </div>
      )}

      <Modal isOpen={deleteModal} onClose={() => setDeleteModal(false)} title="Confirm Account Deletion">
        <form onSubmit={handleDeleteAccount} className="space-y-4">
          <p className="text-sm text-slate-400">
            Enter your password to permanently delete your account and all associated data.
          </p>
          <input
            type="password"
            className="input-field"
            placeholder="Enter your password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            required
          />
          <div className="flex gap-3">
            <button type="button" onClick={() => setDeleteModal(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              type="submit"
              disabled={deleting}
              className="flex-1 py-2.5 px-5 rounded-xl text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 transition-colors disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Permanently Delete'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProfilePage;
