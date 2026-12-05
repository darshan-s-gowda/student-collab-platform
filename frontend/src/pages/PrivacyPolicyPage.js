import React from 'react';
import { Link } from 'react-router-dom';

const Section = ({ title, children }) => (
  <div className="card space-y-2.5">
    <h2 className="font-display text-lg font-bold text-slate-100">{title}</h2>
    <div className="text-sm text-slate-400 leading-relaxed space-y-2">{children}</div>
  </div>
);

const PrivacyPolicyPage = () => (
  <div className="page-container max-w-4xl mx-auto space-y-6 animate-fade-in">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <span className="badge bg-brand-500/15 text-brand-300 border border-brand-500/30 mb-3">
          Security & Privacy First
        </span>
        <h1 className="font-display text-3xl font-bold text-white">Privacy & Security Overview</h1>
        <p className="text-slate-400 mt-1 text-sm">
          How StudentCollab protects your personal information and puts you in control.
        </p>
      </div>
      <Link to="/feed" className="btn-secondary text-sm self-start">
        Explore Projects
      </Link>
    </div>

    <div className="grid gap-4">
      <Section title="1. Private Contact Information by Default">
        <p>
          Your email address and gender are <span className="text-slate-200 font-medium">never exposed</span> on public
          project feeds, search results, or public student profiles.
        </p>
        <p>
          Email sharing with accepted teammates is strictly <span className="text-brand-300 font-medium">opt-in</span>{' '}
          and can be toggled anytime from your Profile → Privacy & Security settings.
        </p>
      </Section>

      <Section title="2. Granular Profile Visibility Controls">
        <p>You control what visitors and other students can see:</p>
        <ul className="list-disc list-inside space-y-1 text-slate-300">
          <li>
            <strong>Profile Visibility:</strong> Switch between <em>Public</em> or <em>Signed-in Members Only</em>.
          </li>
          <li>
            <strong>GitHub Repositories:</strong> Show or hide your GitHub handle and public repositories.
          </li>
          <li>
            <strong>Project History:</strong> Choose whether your created and joined projects appear on your profile.
          </li>
        </ul>
      </Section>

      <Section title="3. Account & Password Security">
        <p>
          Passwords are salted and hashed with <code className="font-mono text-brand-300">bcrypt</code> (12 salt rounds)
          and are never stored or transmitted in plaintext. Authentication uses short-lived signed JWT tokens, rate
          limiting, HTTP security headers, and strict input sanitization.
        </p>
      </Section>

      <Section title="4. Right to Delete Your Data">
        <p>
          You can permanently delete your account, your owned projects, and your collaboration requests anytime from{' '}
          <Link to="/profile" className="text-brand-400 hover:text-brand-300 underline">
            Profile → Privacy & Security
          </Link>
          .
        </p>
      </Section>
    </div>
  </div>
);

export default PrivacyPolicyPage;
