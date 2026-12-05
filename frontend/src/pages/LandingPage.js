import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FeatureCard = ({ icon, title, desc }) => (
  <div className="card group hover:border-brand-500/35 transition-all duration-300">
    <div className="w-11 h-11 rounded-xl bg-brand-500/10 border border-brand-500/25 flex items-center justify-center mb-4 group-hover:bg-brand-500/20 transition-colors">
      {icon}
    </div>
    <h3 className="font-display font-semibold text-slate-100 mb-2">{title}</h3>
    <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
  </div>
);

const LandingPage = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen animate-fade-in">
      {/* Hero */}
      <section className="relative py-24 px-4 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-500/5 to-transparent pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/25 text-brand-300 text-sm font-medium mb-8">
            <span className="w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
            Open & Privacy-First Campus Network
          </div>

          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight tracking-tight">
            Build Real Projects
            <br />
            <span className="text-gradient">With Right Teammates.</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            StudentCollab connects engineering students across campuses to form teams, showcase skills, and ship
            meaningful projects — with built-in privacy controls.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {user ? (
              <>
                <Link to="/feed" className="btn-primary text-base px-8 py-3.5">Explore Projects</Link>
                <Link to="/create-project" className="btn-secondary text-base px-8 py-3.5">Post a Project</Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn-primary text-base px-8 py-3.5">Get Started Free</Link>
                <Link to="/feed" className="btn-secondary text-base px-8 py-3.5">Browse Projects</Link>
              </>
            )}
          </div>

          <p className="text-xs text-slate-500 mt-6">
            Free for students · Your email stays private by default ·{' '}
            <Link to="/privacy" className="text-brand-400 hover:text-brand-300 underline">
              Privacy & Security
            </Link>
          </p>
        </div>
      </section>

      {/* Highlights */}
      <section className="py-12 px-4 border-y border-slate-800/70 bg-surface-900/40">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          {[
            { val: 'Skill-Matched', label: 'Find peers by tech stack' },
            { val: 'Privacy-First', label: 'Opt-in contact visibility' },
            { val: 'GitHub Synced', label: 'Live portfolio repositories' },
          ].map(({ val, label }) => (
            <div key={label}>
              <div className="font-display text-2xl font-bold text-gradient-bright">{val}</div>
              <div className="text-sm text-slate-400 mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-slate-100 mb-4">
              Everything you need to collaborate safely
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Designed for engineering students to discover ideas, form balanced teams, and protect personal data.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <FeatureCard
              icon={<svg className="w-5 h-5 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
              title="Post Project Ideas"
              desc="Share your project scope, define the tech stack, and set exact team capacity with automatic open/closed status."
            />
            <FeatureCard
              icon={<svg className="w-5 h-5 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
              title="Verified Collaboration Flow"
              desc="Send tailored collaboration pitches and let project owners review skills before accepting members."
            />
            <FeatureCard
              icon={<svg className="w-5 h-5 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>}
              title="Granular User Privacy"
              desc="Control who sees your profile, GitHub, and email. Emails are hidden publicly and only shared with teammates if you opt in."
            />
            <FeatureCard
              icon={<svg className="w-5 h-5 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>}
              title="GitHub Integration"
              desc="Optionally link your GitHub username to showcase your public repositories right on your profile."
            />
            <FeatureCard
              icon={<svg className="w-5 h-5 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>}
              title="Request Dashboard"
              desc="Track every incoming and outgoing collaboration request in one unified workspace."
            />
            <FeatureCard
              icon={<svg className="w-5 h-5 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}
              title="Hardened Security"
              desc="Protected with rate limiting, bcrypt password hashing, sanitized queries, and full account deletion control."
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
