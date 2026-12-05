import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getUserById, getGitHubRepos } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SkillTag from '../components/SkillTag';
import ProjectCard from '../components/ProjectCard';

const UserProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [repos, setRepos] = useState([]);
  const [reposLoading, setReposLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      try {
        const { data } = await getUserById(id);
        setProfile(data);
        if (data.github_profile) {
          setReposLoading(true);
          try {
            const { data: repoData } = await getGitHubRepos(data.github_profile);
            setRepos(repoData);
          } catch {
            setRepos([]);
          } finally {
            setReposLoading(false);
          }
        }
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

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
        </div>
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="page-container max-w-2xl mx-auto text-center py-20">
        <h2 className="font-display font-bold text-xl text-slate-200 mb-2">User not found</h2>
        <p className="text-slate-500 mb-6">This profile doesn't exist or has been removed.</p>
        <Link to="/feed" className="btn-primary">Back to Explore</Link>
      </div>
    );
  }

  if (profile.privacyProtected) {
    return (
      <div className="page-container max-w-xl mx-auto py-16">
        <div className="card text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-500/15 border border-brand-500/30 flex items-center justify-center mx-auto text-2xl">
            🔒
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-100">{profile.name}</h1>
          <p className="text-sm text-slate-400">{profile.message}</p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/login" className="btn-primary text-sm">Sign in to View</Link>
            <Link to="/feed" className="btn-secondary text-sm">Back to Explore</Link>
          </div>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser && currentUser._id === id;

  return (
    <div className="page-container max-w-4xl mx-auto space-y-6 animate-fade-in">
      {isOwnProfile && (
        <div className="flex items-center justify-between p-3.5 bg-brand-500/10 border border-brand-500/25 rounded-xl text-sm text-brand-300">
          <span>You're viewing your public profile</span>
          <Link to="/profile" className="text-brand-400 hover:text-brand-300 font-semibold">
            Edit profile & privacy →
          </Link>
        </div>
      )}

      <div className="card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-accent-600 flex items-center justify-center text-3xl font-bold text-white shadow-xl shrink-0">
            {profile.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-2xl font-bold text-slate-100">{profile.name}</h1>
            {profile.email && (
              <p className="text-sm text-brand-400 mt-0.5">{profile.email}</p>
            )}
            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-slate-400">
              {profile.college && <span>{profile.college}</span>}
              {profile.engineering_branch && <span>· {profile.engineering_branch}</span>}
              <span>
                · Joined {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              {profile.github_profile && (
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

        {profile.bio && (
          <p className="text-slate-300 text-sm leading-relaxed mt-4 pt-4 border-t border-slate-800">
            {profile.bio}
          </p>
        )}

        {profile.skills?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {profile.skills.map((s, i) => (
              <SkillTag key={s} skill={s} index={i} />
            ))}
          </div>
        )}
      </div>

      {profile.github_profile && (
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
              <p className="text-slate-500 text-sm">No public repositories found</p>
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

      {!profile.projectsHidden && profile.projectsCreated?.length > 0 && (
        <div>
          <h2 className="section-title mb-4">Projects Created</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {profile.projectsCreated.map((p) => (
              <ProjectCard key={p._id} project={p} />
            ))}
          </div>
        </div>
      )}

      {!profile.projectsHidden && profile.projectsJoined?.length > 0 && (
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
  );
};

export default UserProfilePage;
