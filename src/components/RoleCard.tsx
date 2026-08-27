import React from 'react';
import type { RoleCardProps } from '../types/roleTypes';
import { Link } from 'react-router-dom';

export const RoleCard: React.FC<RoleCardProps> = ({ role }) => {
  return ( 
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-outline-variant bg-surface-container-lowest shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-lg">
      <div className="relative h-44 overflow-hidden bg-surface-container">
        <img
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          src={role.imageUrl}
          alt={role.title}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
        <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-bold ${role.availability ? 'bg-white/95 text-primary' : 'bg-surface-container-high text-on-surface-variant'}`}>{role.availability ? 'Available path' : 'Coming soon'}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div>
          <h2 className="text-xl font-semibold text-heading-gray">{role.title}</h2>
          <p className="mt-2 text-sm leading-6 text-body-gray line-clamp-3">{role.description}</p>
          <div className="mt-5">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-on-surface-variant">Core skills</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {role.techStack.slice(0, 5).map((tech) => <span key={tech} className="rounded-full border border-primary/15 bg-primary/5 px-2.5 py-1 text-xs font-semibold text-primary">{tech}</span>)}
              {role.techStack.length > 5 && <span className="rounded-full bg-surface-container-low px-2.5 py-1 text-xs font-semibold text-on-surface-variant">+{role.techStack.length - 5}</span>}
            </div>
          </div>
        </div>
        <div className="mt-6 border-t border-surface-variant pt-4">
          {role.availability == true ? ( // Check if availability is explicitly false
            <Link className="flex items-center justify-between text-sm font-semibold text-primary" to={"/roleTarget"} >
              Explore role <span className="material-symbols-outlined transition-transform group-hover:translate-x-1">arrow_forward</span>
            </Link>
          ) : (
            <span className="text-sm font-semibold text-on-surface-variant">Path coming soon</span>
          )}
        </div>
      </div>
    </article>
  );
};
