import React from 'react';
import Header from '../components/Header';
import type { RoleStack } from '../types/roleTarget';
import { roleStacks } from '../data/RolesTarget';

// Local RoleCard Component
const RoleCard: React.FC<{ role: RoleStack }> = ({ role }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl border border-surface-container-high shadow-sm sm-px-2 sm-py-6 flex flex-col hover:border-primary-container transition-colors group">
      <div className="p-6 flex flex-col gap-5 h-full">
        <div className="flex flex-col gap-1">
          <h3 className="font-headline-h3 text-headline-h3 text-heading-gray">{role.title}</h3>
        </div>
        <div className="flex flex-col gap-3 py-4 border-y border-outline-variant/20 flex-grow">
          <div className="flex flex-col gap-1">
            <p className="font-code text-code text-on-surface bg-surface-container-low p-2 rounded-md whitespace-pre-wrap leading-tight">
              {isExpanded || role.techStack.length <= 40
                ? role.techStack
                : `${role.techStack.substring(0, 40)}... `}
              {role.techStack.length > 40 && (
                <button
                  onClick={toggleExpanded}
                  className="text-primary text-sm font-medium focus:outline-none hover:underline"
                >
                  {isExpanded ? 'Show Less' : 'Show More'}
                </button>
              )}
            </p>
          </div>
          <div className="flex flex-col gap-2 mt-2">
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface-container-low p-3 rounded-lg">
              <span className="block text-label-caps font-label-caps text-on-surface-variant uppercase mb-1">Salary Range</span>
              <span className="font-body text-body font-semibold text-heading-gray">{role.salary}</span>
            </div>
            <div className="bg-surface-container-low p-3 rounded-lg">
              <span className="block text-label-caps font-label-caps text-on-surface-variant uppercase mb-1">Complexity</span>
              <span className="font-body text-body font-semibold text-info">{role.complexity}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1 mt-auto pt-2">
            <span className="font-label-caps text-label-caps text-on-surface-variant">Best Employers</span>
            <span className="font-body-sm text-body-sm text-on-surface">{role.bestEmployers}</span>
          </div>
        </div>
        <button
          className={`w-full h-11 rounded-[10px] font-body text-body font-medium transition-colors mt-auto
            ${role.availability
              ? 'bg-primary/5 hover:bg-primary/10 text-primary border border-primary/20'
              : 'bg-surface-container-high text-on-surface-variant border border-outline-variant cursor-not-allowed'
            }`}
          disabled={!role.availability}
          onClick={ role.availability? handleSubmit : null }
        >
          {role.availability ? `Select ${role.title.split(':')[0]}` : 'Coming soon...'}
        </button>
      </div>
    </div>
  );
};


const FullStackRolesPage: React.FC = () => {
  return (
    <>
      {/* Global styles for Material Symbols */}
      <style>{`
        .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
      `}</style>
      <div className="bg-background text-on-background font-body min-h-screen pb-24">
        <Header pathname="/roles" />

        <main className="pt-24 px-gutter-mobile md:px-gutter-desktop max-w-container-max mx-auto">
          <div className="mb-section-gap max-w-3xl">
            {/* <div className="inline-flex items-center gap-2 bg-surface-container-high px-3 py-1 rounded-full mb-4">
              <span className="material-symbols-outlined text-sm text-primary">code</span>
              <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">Role Specification</span>
            </div> */}
            <h1 className="font-headline-h3 text-headline-h3 text-heading-gray mb-4">Full Stack Developer</h1>
            <p className="font-body-lg text-body-lg text-body-gray">The Full Stack Developer role encompasses multiple technology stacks. Choose the path that best aligns with your career goals and interests. Each specialization offers unique challenges and opportunities.</p>
          </div>

          {/* Role Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {roleStacks.map((stack) => (
              <RoleCard key={stack.title} role={stack} />
            ))}
          </div>
        </main>

      </div>
    </>
  );
};

export default FullStackRolesPage;