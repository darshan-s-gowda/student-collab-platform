import React from 'react';
import { Link } from 'react-router-dom';
import { acceptRequest, rejectRequest } from '../services/api';

const RequestCard = ({ request, onUpdate, viewMode = 'owner' }) => {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleAction = async (actionFn) => {
    setLoading(true);
    setError('');
    try {
      await actionFn(request._id);
      if (onUpdate) onUpdate();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  const statusStyles = {
    pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    accepted: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    rejected: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  };

  const student = request.student_id;
  const project = request.project_id;

  return (
    <div className="card flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500/30 to-accent-500/30 border border-brand-500/30 flex items-center justify-center text-base font-bold text-brand-300">
            {student?.name?.charAt(0).toUpperCase() || '?'}
          </div>
          <div>
            <Link to={`/users/${student?._id}`} className="font-semibold text-slate-100 hover:text-brand-300 transition-colors text-sm">
              {student?.name || 'Student'}
            </Link>
            <p className="text-xs text-slate-500">
              {student?.college}
              {student?.engineering_branch ? ` · ${student.engineering_branch}` : ''}
            </p>
            {student?.email && (
              <p className="text-xs text-brand-400 mt-0.5">{student.email}</p>
            )}
          </div>
        </div>
        <span className={`badge border ${statusStyles[request.status] || statusStyles.pending} text-xs capitalize`}>
          {request.status}
        </span>
      </div>

      {viewMode === 'student' && project && (
        <p className="text-xs text-slate-400">
          Project:{' '}
          <Link to={`/projects/${project._id}`} className="text-brand-400 hover:text-brand-300 font-medium">
            {project.title}
          </Link>
        </p>
      )}

      {student?.skills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {student.skills.slice(0, 4).map((s) => (
            <span key={s} className="px-2 py-0.5 rounded-md text-xs bg-surface-900 text-slate-300 border border-slate-700/80 font-mono">
              {s}
            </span>
          ))}
        </div>
      )}

      {request.message && (
        <div className="bg-surface-900/70 border border-slate-800 rounded-xl p-3">
          <p className="text-sm text-slate-300 italic">"{request.message}"</p>
        </div>
      )}

      {error && (
        <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">{error}</p>
      )}

      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500">{new Date(request.created_at).toLocaleDateString()}</span>
        {viewMode === 'owner' && request.status === 'pending' && (
          <div className="flex gap-2">
            <button
              onClick={() => handleAction(rejectRequest)}
              disabled={loading}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 transition-colors disabled:opacity-50"
            >
              Reject
            </button>
            <button
              onClick={() => handleAction(acceptRequest)}
              disabled={loading}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 transition-colors disabled:opacity-50"
            >
              Accept
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestCard;
