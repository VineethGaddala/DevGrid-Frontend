import React from 'react';
import type { RoleCardProps } from '../types/roleTypes';
import { Link } from 'react-router-dom';

export const RoleCard: React.FC<RoleCardProps> = ({ role }) => {
  return ( 
    <article className="bg-surface-container-lowest rounded-xl shadow-sm border border-surface-variant flex flex-col md:flex-row overflow-hidden hover:shadow-md transition-shadow duration-200">
      <div className="w-full md:w-1/3 lg:w-1/4 h-48 md:h-auto bg-surface-container flex-shrink-0">
        <img
          className="w-full h-full object-cover"
          src={role.imageUrl}
          alt={role.title}
          loading="lazy"
        />
      </div>
      <div className="p-6 flex flex-col justify-between flex-grow">
        <div>
          <h2 className="text-2xl font-semibold text-heading-gray mb-2">
            {role.title}
          </h2>
          <p className="text-base text-body-gray mb-4">{role.description}</p>
          <div className="mb-4">
            <span className="text-xs font-semibold text-on-surface-variant block mb-2 uppercase tracking-wider">
              Core Tech Stack
            </span>
            <div className="flex flex-wrap gap-2">
              {role.techStack.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 bg-surface-container-low text-body-gray rounded-full text-sm border border-surface-variant"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 md:mt-0 flex justify-end">
          {role.availability == true ? ( // Check if availability is explicitly false
            <Link className="bg-primary text-on-primary text-sm font-medium px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2" to={"/roleTarget"} >
              Know More
            </Link>
          ) : (
            <button
              className="bg-surface-container-high text-on-surface-variant text-sm font-medium px-4 py-2 rounded-lg cursor-not-allowed opacity-70"
              disabled
            >
              Coming soon...
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
