import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard';
import { getProfile, getMyRequests } from '../services/api';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ icon, value, label, accent }) => (
  <div className="card flex items-center gap-4 hover:border-brand-500/30">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl border ${accent}`}>
      {icon}
    </div>
    <div>
      <p className="font-display text-2xl font-bold text-white">{value}</p>
      <p className="text-slate-400 text-xs font-medium">{label}</p>
    </div>
  </div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, reqRes] = await Promise.all([getProfile(), getMyRequests()]);
        setProfile(profileRes.data);
        setMyRequests(reqRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const pendingRequests = myRequests.filter((r) => r.status === 'pending');
  const acceptedRequests = myRequests.filter((r) => r.status === 'accepted');

  if (loading) {
    return (
      <div className="page-container max-w-6xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-surface-800 rounded-xl w-64" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card h-24" />
            ))}
          </div>
          <div className="card h-48" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container max-w-6xl mx-auto space-y-10 animate-fade-in">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {user?.college}
            {user?.engineering_branch ? ` · ${user.engineering_branch}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/profile" className="btn-secondary text-sm">
            Privacy & Profile
          </Link>
          <Link to="/create-project" className="btn-primary text-sm">
            + Post New Project
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon="🚀"
          value={profile?.projectsCreated?.length || 0}
          label="Projects Created"
          accent="bg-brand-500/15 border-brand-500/30"
        />
        <StatCard
          icon="🤝"
          value={profile?.projectsJoined?.length || 0}
          label="Projects Joined"
          accent="bg-emerald-500/15 border-emerald-500/30"
        />
        <StatCard
          icon="⏳"
          value={pendingRequests.length}
          label="Pending Requests"
          accent="bg-amber-500/15 border-amber-500/30"
        />
        <StatCard
          icon="✅"
          value={acceptedRequests.length}
          label="Accepted"
          accent="bg-cyan-500/15 border-cyan-500/30"
        />
      </div>

      {/* My Projects */}
      {profile?.projectsCreated?.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl font-bold text-slate-100">My Projects</h2>
            <Link to="/feed" className="text-brand-400 hover:text-brand-300 text-sm font-semibold">
              Explore all →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {profile.projectsCreated.slice(0, 3).map((p) => (
              <ProjectCard key={p._id} project={p} />
            ))}
          </div>
        </section>
      )}

      {/* Request Activity */}
      {myRequests.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl font-bold text-slate-100">My Collaboration Requests</h2>
            <Link to="/requests" className="text-brand-400 hover:text-brand-300 text-sm font-semibold">
              Manage requests →
            </Link>
          </div>
          <div className="grid gap-3">
            {myRequests.slice(0, 5).map((req) => {
              const badgeClass =
                req.status === 'accepted'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : req.status === 'rejected'
                  ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30';
              return (
                <Link
                  key={req._id}
                  to={req.project_id?._id ? `/projects/${req.project_id._id}` : '/requests'}
                  className="card py-4 px-5 flex items-center justify-between gap-4 hover:border-brand-500/35"
                >
                  <div>
                    <p className="text-slate-100 font-semibold text-sm">
                      {req.project_id?.title || 'Project'}
                    </p>
                    <p className="text-slate-500 text-xs mt-0.5">
                      {new Date(req.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <span className={`badge border uppercase text-[11px] font-bold ${badgeClass}`}>
                    {req.status}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Empty state */}
      {!profile?.projectsCreated?.length && !myRequests.length && (
        <div className="card text-center py-16">
          <p className="text-4xl mb-4">🌱</p>
          <h3 className="font-display text-xl font-bold text-slate-200 mb-2">Your journey starts here</h3>
          <p className="text-slate-400 text-sm mb-6 max-w-md mx-auto">
            Post your first project idea or browse open projects to collaborate with peers across campuses.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/create-project" className="btn-primary">Post a Project</Link>
            <Link to="/feed" className="btn-secondary">Browse Projects</Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
