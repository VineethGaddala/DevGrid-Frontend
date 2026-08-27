import React, { useMemo, useEffect, useState } from 'react';
import Header from '../components/Header'; // Assuming Header is a shared component
import { useNavigate, Link} from 'react-router-dom';
import { isAxiosError } from 'axios';
import apiClient, {getAccessToken, decodeToken} from '../utils/auth';
import type { PathNodeData, PathNodeProps, ProgressNode } from '../types/learningPath';

const PathNode: React.FC<PathNodeProps> = ({ node, isFirstActive, user }) => {
  const isCompleted = node.status === 'completed';
  const isActive = node.status === 'active';
  const isClickable = isCompleted || isActive;
  const isLocked = node.status === 'locked';
  const navigate = useNavigate();

  const handleNodeClick = () => {
    if (isClickable) {
      const userTechRole = user?.techRole?.toLowerCase().replace(/\s+/g, '-');
      // Ensure userTechRole is a string before navigating
      if (userTechRole) {
        navigate(`/resources/${userTechRole}/${encodeURIComponent(node.id)}`);
      }
    }
  };

  return (
    <button
      type="button"
      disabled={!isClickable}
      onClick={handleNodeClick}
      className={`group relative grid w-full grid-cols-[3rem_1fr] gap-4 text-left ${isClickable ? 'cursor-pointer' : 'cursor-not-allowed'}`}
    >
      <div className={`relative z-10 grid h-12 w-12 place-items-center rounded-2xl border-2 transition-transform ${
        isCompleted
          ? 'border-primary bg-primary text-on-primary'
          : isActive
            ? 'border-primary bg-primary-fixed text-primary shadow-[0_0_0_6px_rgba(0,74,198,0.12)] group-hover:scale-105'
            : 'border-surface-variant bg-surface-container text-outline'
      }`}>
        <span className={`material-symbols-outlined text-[23px] ${isCompleted ? 'icon-fill' : ''}`}>{isCompleted ? 'check' : node.icon}</span>
      </div>
      <div className={`mb-2 rounded-2xl border p-4 transition-all sm:p-5 ${
        isActive
          ? 'border-primary/30 bg-primary-fixed/30 shadow-sm group-hover:shadow-md'
          : isCompleted
            ? 'border-outline-variant bg-surface-container-lowest group-hover:border-primary/40 group-hover:shadow-sm'
            : 'border-surface-variant bg-surface-container-low opacity-70'
      }`}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className={`text-xs font-bold uppercase tracking-[0.12em] ${isActive ? 'text-primary' : 'text-on-surface-variant'}`}>
              {isActive ? 'Current lesson' : isCompleted ? 'Completed' : 'Locked'}
            </p>
            <h3 className="mt-1 text-lg font-semibold text-heading-gray">{node.title}</h3>
          </div>
          {isActive && isFirstActive && <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-on-primary">Start here</span>}
          {isCompleted && <span className="material-symbols-outlined text-primary">check_circle</span>}
          {isLocked && <span className="material-symbols-outlined text-outline">lock</span>}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-surface-variant pt-3 text-sm font-semibold">
          <span className={isActive ? 'text-primary' : 'text-on-surface-variant'}>
            {isActive ? 'Continue lesson' : isCompleted ? 'Review lesson' : 'Complete the previous lesson'}
          </span>
          {isClickable && <span className="material-symbols-outlined text-lg text-primary transition-transform group-hover:translate-x-1">arrow_forward</span>}
        </div>
      </div>
    </button>
  );
};

const PathPage: React.FC = () => {

  const [pathNodes, setPathNodes] = useState<PathNodeData[]>([]);
  const [pathTitle, setPathTitle] = useState("Your Learning Path");
  const [completionPercentage, setCompletionPercentage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const user = useMemo(() => {
    const token = getAccessToken();
    return decodeToken(token);
  }, []); // Decode token only on initial render

  useEffect(() => {
    const fetchPathData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Any user past onboarding (the backend serves the active path regardless of state)
        if (user && user.state !== 'NEW_USER') {
          // NEW: Fetch the combined path and progress data from one endpoint
          const response = await apiClient.get('/users/me/path');
          const pathData = response.data;

          if (pathData && pathData.technologiesJson) {
            setPathTitle(pathData.title);

            const nodesData = pathData.technologiesJson as ProgressNode[];

            const completedCount = nodesData.filter((node) => node.status === 'COMPLETED').length;
            const totalCount = nodesData.length;
            setCompletionPercentage(totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0);

            const nodes: PathNodeData[] = nodesData.map((node: ProgressNode, index: number) => {
              let description: string | undefined;
              if (node.status === 'COMPLETED') {
                description = 'Completed';
              } else if (node.status === 'ACTIVE') {
                description = 'Start here';
              }
              
              return {
                id: node.id,
                title: node.title,
                status: node.status === 'COMPLETED' ? 'completed' : node.status === 'ACTIVE' ? 'active' : 'locked',
                icon: node.icon,
                position: index % 2 === 0 ? 'left' : 'right',
                description: description,
              };
            });

            setPathNodes(nodes);
          } else {
            setError("Could not find the learning path details.");
          }
        } else {
            // NEW_USER or missing/decoded user: there is no active path to load yet.
            setError("Your learning path is not properly configured. Please try selecting your role again.");
        }
      } catch (err: unknown) {
        console.error("Failed to fetch path data:", err);
        if (isAxiosError(err)) {
            setError(err.response?.data?.message || "An error occurred while fetching your learning path.");
        } else {
            setError("An unexpected error occurred.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchPathData();
  }, [user]); // Re-fetch only when user object changes

  const completedNodes = pathNodes.filter((node) => node.status === 'completed').length;
  const firstActiveNodeIndex = pathNodes.findIndex(node => node.status === 'active');
  const activeNode = pathNodes[firstActiveNodeIndex];
  const roleSlug = user?.techRole?.toLowerCase().replace(/\s+/g, '-');

  return (
    <>
    {/* Render only if user is available */}
    {user?.state !== 'NEW_USER' && (

    <div className="min-h-screen bg-background text-on-surface font-body antialiased">
      <Header />
      <main className="mx-auto w-full max-w-5xl px-gutter-mobile pb-24 pt-24 md:px-gutter-desktop md:pt-28">
        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-[#1f6ae5] px-5 py-6 text-on-primary shadow-lg sm:px-8 sm:py-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/75">Your learning journey</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{pathTitle}</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-white/85">Take one focused step at a time. Each completed lesson unlocks the next part of your path.</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm sm:min-w-36">
              <p className="text-2xl font-bold">{completionPercentage}%</p>
              <p className="text-xs font-semibold uppercase tracking-wide text-white/75">Complete</p>
            </div>
          </div>
          <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-white transition-all duration-700" style={{ width: `${completionPercentage}%` }} />
          </div>
        </section>

        {isLoading ? (
          <div className="py-16 text-center text-body-gray">Loading your learning path...</div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-error bg-error-container p-5 text-on-error-container">{error}</div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
            <div className="space-y-6">
              {activeNode && roleSlug && (
                <section className="rounded-3xl border border-primary/25 bg-primary-fixed/35 p-5 sm:p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Up next</p>
                  <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                      <h2 className="text-2xl font-semibold text-heading-gray">{activeNode.title}</h2>
                      <p className="mt-1 text-sm text-body-gray">Your next lesson is ready when you are.</p>
                    </div>
                    <button type="button" onClick={() => navigate(`/resources/${roleSlug}/${encodeURIComponent(activeNode.id)}`)} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                      Continue <span className="material-symbols-outlined text-lg">play_arrow</span>
                    </button>
                  </div>
                </section>
              )}

              <section className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-5 sm:p-6">
                <div className="mb-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Roadmap</p>
                    <h2 className="mt-1 text-2xl font-semibold text-heading-gray">Your path</h2>
                  </div>
                  <span className="text-sm text-body-gray">{completedNodes} of {pathNodes.length} complete</span>
                </div>
                <div className="relative space-y-3 before:absolute before:bottom-8 before:left-6 before:top-8 before:w-px before:bg-surface-variant">
                  {pathNodes.map((node, index) => <PathNode key={node.id} node={node} isFirstActive={index === firstActiveNodeIndex} user={user} />)}
                </div>
              </section>
            </div>

            <aside className="h-fit rounded-3xl border border-outline-variant bg-surface-container-low p-5 lg:sticky lg:top-20">
              <span className="material-symbols-outlined text-3xl text-primary">tips_and_updates</span>
              <h2 className="mt-3 text-lg font-semibold text-heading-gray">Keep your streak alive</h2>
              <p className="mt-2 text-sm leading-6 text-body-gray">Finish the current lesson and pass its assessment to unlock your next milestone.</p>
              <div className="mt-5 border-t border-outline-variant pt-4 text-sm">
                <div className="flex items-center justify-between"><span className="text-body-gray">Lessons completed</span><strong className="text-heading-gray">{completedNodes}</strong></div>
                <div className="mt-3 flex items-center justify-between"><span className="text-body-gray">Lessons remaining</span><strong className="text-heading-gray">{Math.max(pathNodes.length - completedNodes, 0)}</strong></div>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
    )}
    {user?.state === 'NEW_USER' && (
      <div className="bg-background text-on-surface font-body antialiased min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center text-center px-gutter-mobile space-y-6">
          {/* <span className="material-symbols-outlined text-6xl text-primary">explore</span> */}
          <h1 className="text-headline-h2 text-heading-gray max-w-sm">
            Choose a Tech Role
          </h1>
          <p className="text-body text-body-gray max-w-md">
            Your personalized learning path will appear here once you've selected a career goal.
          </p>
          <Link to="/roles" className="bg-primary hover:bg-primary-container text-on-primary font-body text-body font-semibold py-3 px-8 rounded-full shadow-sm transition-colors duration-200 active:scale-95 flex items-center gap-2">
            Explore Roles
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </main>
      </div>
    )}
    </>
  );
};

export default PathPage;
