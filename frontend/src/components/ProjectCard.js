import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { sendRequest } from '../services/api';
import SkillTag from './SkillTag';
import Modal from './Modal';

const ProjectCard = ({ project, onRequestSent }) => {
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const isOwner = user && (project.owner_id?._id === user._id || project.owner_id === user._id);
  const isMember = user && project.members?.some((m) => m._id === user._id || m === user._id);

  const handleSendRequest = async () => {
    setLoading(true);
    setError('');
    try {
      await sendRequest({ project_id: project._id, message });
      setSent(true);
      setModalOpen(false);
      setMessage('');
      if (onRequestSent) onRequestSent();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send request');
    } finally {
      setLoading(false);
    }
  };

  const statusColor =
    project.status === 'open'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
      : 'bg-rose-500/15 text-rose-300 border-rose-500/30';

  return (
    <>
      <div className="card-hover flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <Link to={`/projects/${project._id}`} className="block">
              <h3 className="font-display font-semibold text-slate-100 hover:text-brand-300 transition-colors line-clamp-1 text-lg">
                {project.title}
              </h3>
            </Link>
            <p className="text-sm text-slate-500 mt-0.5 truncate">
              by{' '}
              <Link
                to={`/users/${project.owner_id?._id || project.owner_id}`}
                className="text-slate-300 hover:text-brand-300 transition-colors"
              >
                {project.owner_id?.name || 'Student'}
              </Link>
              {project.owner_id?.college && <span className="text-slate-600"> · {project.owner_id.college}</span>}
            </p>
          </div>
          <span className={`badge border ${statusColor} shrink-0`}>
            {project.status === 'open' ? '● Open' : '● Closed'}
          </span>
        </div>

        <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">{project.description}</p>

        {project.tech_stack?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {project.tech_stack.slice(0, 5).map((tech, i) => (
              <SkillTag key={tech} skill={tech} index={i} />
            ))}
            {project.tech_stack.length > 5 && (
              <span className="badge bg-slate-800 text-slate-400 border border-slate-700 text-xs">
                +{project.tech_stack.length - 5}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 mt-auto">
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-brand-400/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {project.members?.length || 0}/{project.required_members} members
            </span>
            <span>{new Date(project.created_at).toLocaleDateString()}</span>
          </div>

          {user && !isOwner && !isMember && project.status === 'open' && (
            <button
              onClick={() => setModalOpen(true)}
              disabled={sent}
              className={`text-sm font-semibold px-4 py-1.5 rounded-xl transition-all ${
                sent
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 cursor-default'
                  : 'bg-brand-600 hover:bg-brand-500 text-white shadow-sm'
              }`}
            >
              {sent ? '✓ Requested' : 'Collaborate'}
            </button>
          )}
          {isOwner && (
            <Link to={`/projects/${project._id}`} className="text-xs text-brand-400 hover:text-brand-300 font-semibold">
              Manage →
            </Link>
          )}
          {isMember && !isOwner && (
            <span className="text-xs text-emerald-400 font-medium">✓ Member</span>
          )}
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Request to Collaborate">
        <div className="space-y-4">
          <p className="text-sm text-slate-400">
            Send a collaboration request to join <span className="text-slate-100 font-semibold">"{project.title}"</span>.
          </p>
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/25 rounded-xl px-4 py-2.5 text-sm text-rose-300">
              {error}
            </div>
          )}
          <div>
            <label className="label">Message (optional)</label>
            <textarea
              className="input-field h-28 resize-none"
              placeholder="Introduce yourself and share how your skills fit this project..."
              maxLength={500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="button" onClick={handleSendRequest} disabled={loading} className="btn-primary flex-1">
              {loading ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default ProjectCard;
