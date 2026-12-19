import React, { useCallback, useMemo, useEffect, useState } from 'react';
import Header from '../components/Header';
import { useNavigate, Link } from 'react-router-dom';
import { isAxiosError } from 'axios';
import apiClient, { decodeToken, useAccessToken } from '../utils/auth';
import { subscribeToProgressUpdates } from '../utils/progressSync';
import type { PathNodeData, PathNodeProps, ProgressNode } from '../types/learningPath';
import { PROJECT_STATUS_META, STAGE_LABELS, type PathProjectSummary } from '../types/project';
import PathProgressTracker from '../components/PathProgressTracker';

const PathLessonNode: React.FC<PathNodeProps> = ({ node, isFirstActive }) => {
  const isCompleted = node.status === 'completed';
  const isActive = node.status === 'active';
  const isClickable = isCompleted || isActive;
  const isLocked = node.status === 'locked';
  const navigate = useNavigate();

  const handleNodeClick = () => {
    if (isClickable) {
      navigate(`/resources/${encodeURIComponent(node.id)}`);
    }
  };

  return (
    <button
      type="button"
      disabled={!isClickable}
      onClick={handleNodeClick}
      className={`group relative grid w-full grid-cols-[3rem_1fr] gap-4 text-left ${isClickable ? 'cursor-pointer' : 'cursor-not-allowed'}`}
    >
      <div className={`relative z-10 grid h-12 w-12 place-items-center rounded-2xl border-2 transition-transform ${isCompleted
          ? 'border-primary bg-primary text-on-primary'
          : isActive
            ? 'border-primary bg-primary-fixed text-primary shadow-[0_0_0_6px_rgba(0,74,198,0.12)] group-hover:scale-105'
            : 'border-surface-variant bg-surface-container text-outline'
        }`}>
        <span className={`material-symbols-outlined text-[23px] ${isCompleted ? 'icon-fill' : ''}`}>{isCompleted ? 'check' : node.icon}</span>
      </div>
      <div className={`mb-2 rounded-2xl border p-4 transition-all sm:p-5 ${isActive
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
            {isActive ? 'Continue lesson' : isCompleted ? 'Review lesson' : 'Complete the previous milestone'}
          </span>
          {isClickable && <span className="material-symbols-outlined text-lg text-primary transition-transform group-hover:translate-x-1">arrow_forward</span>}
        </div>
      </div>
    </button>
  );
};

const PathProjectNode: React.FC<{ node: PathNodeData }> = ({ node }) => {
  const projectStatus = node.projectStatus ?? 'LOCKED';
  const statusMeta = PROJECT_STATUS_META[projectStatus];
  const isLocked = projectStatus === 'LOCKED';
  const isApproved = projectStatus === 'APPROVED'; // max-w-container-max

  return (
    <div className="relative grid w-full grid-cols-[3rem_1fr] gap-4 items-start">
      <div className="relative z-10 flex justify-center pt-2">
        <div className={`grid h-12 w-12 place-items-center rounded-2xl border-2 transition-transform ${isApproved
            ? 'border-primary bg-primary text-on-primary'
            : isLocked
              ? 'border-surface-variant bg-surface-container text-outline'
              : 'border-primary bg-primary-fixed text-primary shadow-[0_0_0_6px_rgba(0,74,198,0.12)]'
          }`}>
          <span className={`material-symbols-outlined text-[22px] ${isApproved ? 'icon-fill' : ''}`}>
            {isApproved ? 'check' : 'code_blocks'}
          </span>
        </div>
      </div>
      <div className={`mb-2 rounded-2xl border p-4 sm:p-5 ${isApproved
          ? 'border-outline-variant bg-surface-container-lowest'
          : isLocked
            ? 'border-surface-variant bg-surface-container-low opacity-75'
            : 'border-primary/30 bg-primary-fixed/20 shadow-sm'
        }`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
              {node.projectStage ? STAGE_LABELS[node.projectStage] : 'Project Milestone'}
            </span>
            {node.isProgressionRequirement ? (
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                Required to advance
              </span>
            ) : (
              <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-[11px] font-semibold text-on-surface-variant">
                Optional project
              </span>
            )}
          </div>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}>
            {statusMeta.label}
          </span>
        </div>

        <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-lg font-semibold text-heading-gray">{node.title}</h3>
            {node.description && (
              <p className="mt-1 text-xs leading-5 text-body-gray line-clamp-2">{node.description}</p>
            )}
          </div>
          {node.projectId && (
            <Link
              to={`/path/projects/${node.projectId}`}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${isLocked
                  ? 'border border-outline-variant bg-surface text-on-surface-variant'
                  : 'bg-primary text-on-primary hover:bg-primary-container'
                }`}
            >
              {isLocked
                ? 'View requirements'
                : isApproved
                  ? 'View submission'
                  : projectStatus === 'CHANGES_REQUESTED'
                    ? 'Review & resubmit'
                    : 'Open project'}
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

const getProjectUpNextCopy = (node: PathNodeData) => {
  switch (node.projectStatus) {
    case 'CHANGES_REQUESTED':
      return {
        eyebrow: 'Action needed · Changes requested',
        subtitle: 'Review the feedback on your latest submission and submit an updated version.',
        cta: 'Review feedback & resubmit',
      };
    case 'SUBMITTED':
    case 'RESUBMITTED':
    case 'UNDER_REVIEW':
      return {
        eyebrow: 'Up next · Submission in review',
        subtitle: 'Your submission is being reviewed. Once approved, your next milestone will unlock.',
        cta: 'View submission status',
      };
    default:
      return {
        eyebrow: node.isProgressionRequirement ? 'Up next · Required project' : 'Optional project unlocked',
        subtitle: 'Apply what you learned by building and submitting your project repository.',
        cta: 'Open project',
      };
  }
};

const PathPage: React.FC = () => {
  const [pathNodes, setPathNodes] = useState<PathNodeData[]>([]);
  const [pathProjects, setPathProjects] = useState<PathProjectSummary[]>([]);
  const [pathTitle, setPathTitle] = useState('Your Learning Path');
  const [completionPercentage, setCompletionPercentage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const token = useAccessToken();
  const user = useMemo(() => decodeToken(token), [token]);

  const requestPath = useCallback(async () => {
    if (!user || user.state === 'NEW_USER') {
      throw new Error('Your learning path is not properly configured. Please try selecting your role again.');
    }

    const response = await apiClient.get('/users/me/path', {
      params: { progressVersion: Date.now() },
    });
    const pathData = response.data;
    if (!pathData || !pathData.technologiesJson) {
      throw new Error('Could not find the learning path details.');
    }

    const nodesData = pathData.technologiesJson as ProgressNode[];
    const requiredNodes = nodesData.filter((node) => node.isProgressionRequirement !== false);
    const completedCount = requiredNodes.filter((node) => node.status === 'COMPLETED').length;
    const totalCount = requiredNodes.length;

    const nodes: PathNodeData[] = nodesData.map((node: ProgressNode, index: number) => ({
      id: node.id,
      nodeType: node.nodeType ?? 'LESSON',
      title: node.title,
      status: node.status === 'COMPLETED' ? 'completed' : node.status === 'ACTIVE' ? 'active' : 'locked',
      icon: node.icon,
      position: index % 2 === 0 ? 'left' : 'right',
      description: node.description,
      isProgressionRequirement: node.isProgressionRequirement !== false,
      projectId: node.projectId ?? null,
      projectStage: node.projectStage,
      projectStatus: node.projectStatus,
      isAiReviewPilot: node.isAiReviewPilot,
    }));

    return {
      title: pathData.title as string,
      projects: (pathData.projects ?? []) as PathProjectSummary[],
      completionPercentage: totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
      nodes,
    };
  }, [user]);

  useEffect(() => {
    let active = true;

    const applyError = (err: unknown) => {
      if (!active) return;
      console.error('Failed to fetch path data:', err);
      if (isAxiosError(err)) {
        setError(err.response?.data?.message || 'An error occurred while fetching your learning path.');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred.');
      }
    };

    const syncFromServer = () => {
      void requestPath()
        .then((result) => {
          if (!active) return;
          setPathTitle(result.title);
          setPathProjects(result.projects);
          setCompletionPercentage(result.completionPercentage);
          setPathNodes(result.nodes);
          setError(null);
        })
        .catch(applyError)
        .finally(() => {
          if (active) setIsLoading(false);
        });
    };

    syncFromServer();

    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') syncFromServer();
    };

    const unsubscribe = subscribeToProgressUpdates(syncFromServer);
    window.addEventListener('focus', syncFromServer);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener('focus', syncFromServer);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [requestPath]);

  const requiredNodes = pathNodes.filter((node) => node.isProgressionRequirement);
  const completedRequiredNodes = requiredNodes.filter((node) => node.status === 'completed').length;
  const firstActiveLessonIndex = pathNodes.findIndex((node) => node.nodeType === 'LESSON' && node.status === 'active');

  const actionableNode =
    pathNodes.find(
      (node) =>
        node.nodeType === 'PROJECT'
        && node.status === 'active'
        && node.projectStatus === 'CHANGES_REQUESTED',
    )
    ?? pathNodes.find(
      (node) => node.status === 'active' && node.isProgressionRequirement,
    )
    ?? pathNodes.find((node) => node.status === 'active');

  const projectUpNextCopy = actionableNode?.nodeType === 'PROJECT' ? getProjectUpNextCopy(actionableNode) : null;

  return (
    <> 
      {user?.state !== 'NEW_USER' && (
        <div className="min-h-screen bg-background text-on-surface font-body antialiased">
          <Header />
          <main className="mx-auto w-full max-w-container-max px-gutter-mobile pb-24 pt-24 md:px-gutter-desktop md:pt-24">
            <PathProgressTracker pathTitle={pathTitle} completionPercentage={completionPercentage} />

            {isLoading ? (
              <div className="py-16 text-center text-body-gray">Loading your learning path...</div>
            ) : error ? (
              <div className="mt-6 rounded-2xl border border-error bg-error-container p-5 text-on-error-container">{error}</div>
            ) : (
              <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
                <div className="space-y-6">
                  {actionableNode && (
                    <section className="rounded-3xl border border-primary/25 bg-primary-fixed/35 p-5 sm:p-6">
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
                        {actionableNode.nodeType === 'PROJECT' ? projectUpNextCopy?.eyebrow : 'Up next'}
                      </p>
                      <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div>
                          <h2 className="text-2xl font-semibold text-heading-gray">{actionableNode.title}</h2>
                          <p className="mt-1 text-sm text-body-gray">
                            {actionableNode.nodeType === 'PROJECT'
                              ? projectUpNextCopy?.subtitle
                              : 'Your next lesson is ready when you are.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (actionableNode.nodeType === 'PROJECT' && actionableNode.projectId) {
                              navigate(`/projects/${encodeURIComponent(actionableNode.projectId)}`);
                            } else {
                              navigate(`/resources/${encodeURIComponent(actionableNode.id)}`);
                            }
                          }}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                          {actionableNode.nodeType === 'PROJECT' ? projectUpNextCopy?.cta : 'Continue'}
                          <span className="material-symbols-outlined text-lg">
                            {actionableNode.nodeType === 'PROJECT' ? 'arrow_forward' : 'play_arrow'}
                          </span>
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
                      <span className="text-sm text-body-gray">{completedRequiredNodes} of {requiredNodes.length} complete</span>
                    </div>
                    <div className="relative space-y-3 before:absolute before:bottom-8 before:left-6 before:top-8 before:w-px before:bg-surface-variant">
                      {pathNodes.map((node, index) =>
                        node.nodeType === 'PROJECT' ? (
                          <PathProjectNode key={node.id} node={node} />
                        ) : (
                          <PathLessonNode key={node.id} node={node} isFirstActive={index === firstActiveLessonIndex} />
                        ),
                      )}
                    </div>
                  </section>
                </div>

                <aside className="h-fit rounded-3xl border border-outline-variant bg-surface-container-low p-5 lg:sticky lg:top-20">
                  <span className="material-symbols-outlined text-3xl text-primary">tips_and_updates</span>
                  <h2 className="mt-3 text-lg font-semibold text-heading-gray">Keep your streak alive</h2>
                  <p className="mt-2 text-sm leading-6 text-body-gray">Finish lessons and required projects to unlock your next milestone.</p>
                  <div className="mt-5 border-t border-outline-variant pt-4 text-sm">
                    <div className="flex items-center justify-between"><span className="text-body-gray">Milestones completed</span><strong className="text-heading-gray">{completedRequiredNodes}</strong></div>
                    <div className="mt-3 flex items-center justify-between"><span className="text-body-gray">Milestones remaining</span><strong className="text-heading-gray">{Math.max(requiredNodes.length - completedRequiredNodes, 0)}</strong></div>
                    {pathProjects.length > 0 && (
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-body-gray">Projects approved</span>
                        <strong className="text-heading-gray">
                          {pathProjects.filter((project) => project.status === 'APPROVED').length}/{pathProjects.length}
                        </strong>
                      </div>
                    )}
                  </div>
                  {pathProjects.length > 0 && (
                    <Link to="/projects" className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/10">
                      Open Projects Hub
                    </Link>
                  )}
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
