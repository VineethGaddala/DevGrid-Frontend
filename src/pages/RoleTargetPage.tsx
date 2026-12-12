import React, { useState, useEffect, useLayoutEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import apiClient, { setAccessToken } from '../utils/auth';
import { AxiosError, isAxiosError } from 'axios';
import type { RoleStack, RoleStackCardProps, RoleTargetPath } from '../types/roleTarget';

// Local RoleCard Component
const RoleCard: React.FC<RoleStackCardProps> = ({ role, onSelect, isLoading }) => {
  // const [isExpanded, setIsExpanded] = useState(false);

  // const toggleExpanded = () => {
  //   setIsExpanded(!isExpanded);
  // };

  return (
    <div className="group flex h-full flex-col rounded-3xl border border-outline-variant bg-surface-container-lowest shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
      <div className="p-6 flex flex-col gap-5 h-full">
        <div className="flex items-start justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Specialization</p><h3 className="mt-1 text-xl font-semibold text-heading-gray">{role.title}</h3></div>
          <span className="material-symbols-outlined rounded-xl bg-primary-fixed p-2 text-primary">account_tree</span>
        </div> 
        <div className="flex flex-col gap-4 border-y border-outline-variant py-4 flex-grow">
          <div className="flex flex-col gap-1">
            <p className="text-sm leading-6 text-body-gray whitespace-pre-wrap">
              {/* {isExpanded || (role.description && role.description.length <= 40)
                ? role.description
                : `${role.description.substring(0, 40)}... `}
              {role.description.length > 40 && (
                <button
                  onClick={toggleExpanded}
                  className="text-primary text-sm font-medium focus:outline-none hover:underline"
                >
                  {isExpanded ? 'Show Less' : 'Show More'}
                </button>
              )} */}
              {role.description}
            </p>
          </div>
          <div className="flex flex-col gap-2 mt-2">
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-surface-container-low p-3 rounded-xl">
              <span className="block text-label-caps font-label-caps text-on-surface-variant uppercase mb-1">Salary</span>
              <span className="font-body text-body font-semibold text-heading-gray">{role.salary}</span>
            </div>
            <div className="bg-surface-container-low p-3 rounded-xl">
              <span className="block text-label-caps font-label-caps text-on-surface-variant uppercase mb-1">Complexity</span>
              <span className="font-body text-body font-semibold text-info">{role.complexity}</span>
            </div>
          </div>
          <div className="rounded-xl border border-primary/15 bg-primary/5 p-3">
            <div className="flex items-center justify-between gap-3"><span className="text-xs font-bold uppercase tracking-[0.1em] text-primary">Fresher demand</span><span className="text-sm font-bold text-primary">{role.fresherDemand}/100</span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-primary/15"><div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${role.fresherDemand}%` }} /></div></div>
            <p className="mt-2 text-xs text-body-gray">Compared with other entry-level specializations.</p>
          </div>
          <div className="flex flex-col gap-1 mt-auto pt-2">
            <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">Best Employers</span>
            <span className="font-body-sm text-body-sm text-on-surface">{Array.isArray(role.employers) ? role.employers.join(', ') : role.employers}</span>
          </div>
        </div>
        <button
          className={`w-full h-11 rounded-full font-body text-body font-semibold transition-colors mt-auto
            ${role.availability
              ? 'bg-primary text-on-primary hover:bg-primary-container shadow-sm'
              : 'bg-surface-container-high text-on-surface-variant cursor-not-allowed'
            }`}
          disabled={!role.availability || isLoading}
          onClick={() => role.availability && onSelect(role.id)}
        >
          {isLoading ? 'Selecting...' : role.availability
            ? `Select ${role.title.split(' ')[0]}`
            : role.hasLearningNodes ? 'Coming soon...' : 'Coming soon...'}
        </button>
      </div>
  );
};

const FullStackRolesPage: React.FC = () => {
  const navigate = useNavigate();
  const [roleStacks, setRoleStacks] = useState<RoleStack[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const fetchPaths = async () => {
      try {
        const response = await apiClient.get('/paths');
        // Assuming the backend returns an array of paths that match the RoleStack structure
        // You might need to map the response data to fit the RoleStack interface
        setRoleStacks(response.data.map((path: RoleTargetPath) => {
          const lessonNodes = Array.isArray(path.technologiesJson)
            ? path.technologiesJson.filter((node) => (node.nodeType ?? 'LESSON') === 'LESSON')
            : [];
          return {
            ...path,
            techStack: lessonNodes.flatMap((node) => node.technologies ?? [node.title]).join(', '),
            availability: path.role?.availability === true && lessonNodes.length > 0,
            hasLearningNodes: lessonNodes.length > 0,
          };
        }));
      } catch (err: unknown) {
        setError(err instanceof AxiosError ? err.response?.data?.message || err.message : 'Failed to fetch role paths.');
      } finally {
        setIsFetching(false);
      }
    };

    fetchPaths();
  }, []);

  const handleSubmit = async (pathId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.post('/roles/selectRole', { pathId });
      const { accessToken } = response.data;
      if (accessToken) {
        setAccessToken(accessToken); // Store the new token with the techRole
      }
      navigate('/home');
    } catch (err) {
      let message = 'An unexpected error occurred.';
      if (isAxiosError(err) && err.response) {
        message = err.response.data.message || message;
      }
      setError(message);
      console.error("Failed to select role:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Global styles for Material Symbols select */}
      <style>{`
        .material-symbols-outlined {
            font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
      `}</style>
      <div className="bg-background text-on-background font-body min-h-screen pb-24">
        <Header />

        <main className="pt-20 md:pt-24 px-gutter-mobile md:px-gutter-desktop max-w-container-max mx-auto">
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-[#3979e7] px-6 py-8 text-on-primary shadow-lg md:px-9 md:py-10">
            <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10" />
            <div className="relative max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.16em] text-white/75">Choose Specialization</p><h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Full Stack Developer</h1><p className="mt-3 text-sm leading-6 text-white/85 md:text-base">Choose the specialization that best fits your career goals. Every path gives you a focused set of technologies to master.</p></div>
          </section>

          <div className="mt-8 mb-6"><p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Available learning paths</p><h2 className="mt-1 text-2xl font-semibold text-heading-gray">Pick a specialization</h2></div>

          {error && (
            <div className="bg-error-container border border-error text-on-error-container px-4 py-3 rounded-2xl relative mb-6" role="alert">
              <span className="block sm:inline">{error}</span>
            </div>
          )}
          {isFetching ? (
            <div className="py-16 text-center text-body-gray"><span className="material-symbols-outlined animate-pulse text-4xl text-primary">account_tree</span><p className="mt-3">Loading learning paths...</p></div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {roleStacks.map((stack) => (
                <RoleCard 
                  key={stack.id || stack.title} 
                  role={stack} 
                  onSelect={handleSubmit} 
                  isLoading={isLoading} />
              ))}
            </div>
          )}
        </main>

      </div>
    </>
  );
};

export default FullStackRolesPage;
