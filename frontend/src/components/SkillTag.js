import React from 'react';

const colorMap = [
  'bg-teal-500/15 text-teal-300 border-teal-500/30',
  'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  'bg-sky-500/15 text-sky-300 border-sky-500/30',
  'bg-amber-500/15 text-amber-300 border-amber-500/30',
  'bg-slate-500/20 text-slate-300 border-slate-500/30',
];

const SkillTag = ({ skill, index = 0, onRemove }) => {
  const color = colorMap[index % colorMap.length];
  return (
    <span className={`badge border ${color} gap-1 font-mono text-xs`}>
      {skill}
      {onRemove && (
        <button
          type="button"
          onClick={() => onRemove(skill)}
          className="ml-1 opacity-70 hover:opacity-100 transition-opacity"
          aria-label={`Remove ${skill}`}
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </span>
  );
};

export default SkillTag;
