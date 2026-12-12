import { useCallback, useEffect, useMemo, useState } from 'react';
import { isAxiosError } from 'axios';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import {
  PROJECT_STATUS_META,
  STAGE_LABELS,
  type PathProjectSummary,
  type ProjectStage,
} from '../types/project';
import apiClient, { decodeToken, getAccessToken } from '../utils/auth';
import { subscribeToProgressUpdates } from '../utils/progressSync';

interface MyProjectsResponse {
  path: { id: string; title: string };
  projects: PathProjectSummary[];
}

const nextActionText = (project: PathProjectSummary) => {
  if (project.status === 'LOCKED') {
    if (project.nodeTitle) {
      return project.requireNodeAssessmentBeforeSubmit
        ? `Complete the ${project.nodeTitle} assessment to unlock this project.`
        : `Reach ${project.nodeTitle} in your learning path to unlock this project.`;
    }
    return project.stage === 'FS_1'
      ? 'Complete all path lessons and FS-0 required projects to unlock FS-1.'
      : 'Complete the preceding learning path milestones to unlock this project.';
  }
  if (project.status === 'NOT_SUBMITTED') return 'Review the requirements and submit your public GitHub repository.';
  if (project.status === 'CHANGES_REQUESTED') return 'Review the feedback and submit an updated version.';
  if (project.status === 'SUBMITTED' || project.status === 'RESUBMITTED' || project.status === 'UNDER_REVIEW') {
    return 'Submission received. Track feedback and status in the workspace.';
  }
  return 'Approved and counted toward your learning path progression.';
};

export default function ProjectsPage() {
  const user = useMemo(() => decodeToken(getAccessToken()), []);
  const [data, setData] = useState<MyProjectsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(user?.state !== 'NEW_USER');
  const [error, setError] = useState<string | null>(null);

  const requestProjects = useCallback(async () => {
    const response = await apiClient.get<MyProjectsResponse>('/projects/my', {
      params: { progressVersion: Date.now() },
    });
    return response.data;
  }, []);

  useEffect(() => {
    if (user?.state === 'NEW_USER') return;

    let active = true;
    const syncProjects = () => {
      void requestProjects()
        .then((projectsData) => {
          if (!active) return;
          setData(projectsData);
          setError(null);
        })
        .catch((requestError: unknown) => {
          if (!active) return;
          setError(isAxiosError(requestError)
            ? requestError.response?.data?.message ?? 'Could not load projects for your learning path.'
            : 'Could not load projects for your learning path.');
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    };

    syncProjects();

    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') syncProjects();
    };

    const unsubscribe = subscribeToProgressUpdates(syncProjects);
    window.addEventListener('focus', syncProjects);
    document.addEventListener('visibilitychange', refreshWhenVisible);

    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener('focus', syncProjects);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [requestProjects, user]);

  const groupedStages: ProjectStage[] = ['FS_0', 'FS_1'];
  const approvedCount = data?.projects.filter((project) => project.status === 'APPROVED').length ?? 0;

  return (
    <div className="min-h-screen bg-background text-on-surface font-body antialiased pb-24 md:pb-12">
      <Header />
      <main className="mx-auto w-full max-w-5xl px-gutter-mobile pt-24 md:px-gutter-desktop md:pt-28 space-y-6">
        <section className="rounded-3xl bg-gradient-to-br from-primary to-[#1f6ae5] px-6 py-7 text-on-primary shadow-lg">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/75">Engineering Projects</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight">
                {data?.path.title ?? 'Learning Path Projects'}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/85">
                Apply what you learn in real software projects, submit public GitHub repositories, and iterate on feedback.
              </p>
            </div>
            {data && (
              <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm sm:min-w-40">
                <p className="text-2xl font-bold">{approvedCount}/{data.projects.length}</p>
                <p className="text-xs font-semibold uppercase tracking-wide text-white/75">Approved</p>
              </div>
            )}
          </div>
        </section>

        {user?.state === 'NEW_USER' ? (
          <section className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-8 text-center space-y-4">
            <h2 className="text-xl font-semibold text-heading-gray">Choose a career role first</h2>
            <p className="text-sm text-body-gray">Select a role and learning path to unlock embedded engineering projects.</p>
            <Link to="/roles" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary">
              Explore Roles <span className="material-symbols-outlined text-base">arrow_forward</span>
            </Link>
          </section>
        ) : isLoading ? (
          <div className="py-16 text-center text-body-gray">Loading projects...</div>
        ) : error ? (
          <div className="rounded-2xl border border-error bg-error-container p-5 text-on-error-container">{error}</div>
        ) : !data || data.projects.length === 0 ? (
          <section className="rounded-3xl border border-dashed border-outline-variant bg-surface-container-lowest p-10 text-center space-y-3">
            <span className="material-symbols-outlined text-4xl text-outline">code_blocks</span>
            <h2 className="text-xl font-semibold text-heading-gray">No projects configured on this path yet</h2>
            <p className="text-sm text-body-gray max-w-md mx-auto">
              Administrators have not attached published projects to {data?.path.title ?? 'your learning path'} yet.
            </p>
            <Link to="/path" className="inline-flex items-center gap-2 rounded-full border border-primary px-5 py-2.5 text-sm font-semibold text-primary">
              Return to Learning Path
            </Link>
          </section>
        ) : (
          <div className="space-y-8">
            {groupedStages.map((stage) => {
              const stageProjects = data.projects.filter((project) => project.stage === stage);
              if (!stageProjects.length) return null;

              return (
                <section key={stage} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-semibold text-heading-gray">{STAGE_LABELS[stage]}</h2>
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-on-surface-variant">
                      {stageProjects.filter((item) => item.status === 'APPROVED').length} of {stageProjects.length} approved
                    </span>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {stageProjects.map((project) => {
                      const statusMeta = PROJECT_STATUS_META[project.status];
                      const isLocked = project.status === 'LOCKED';
                      return (
                        <article
                          key={project.pathProjectId}
                          className={`flex flex-col justify-between rounded-3xl border p-5 transition-all ${
                            isLocked
                              ? 'border-surface-variant bg-surface-container-low opacity-85'
                              : 'border-outline-variant bg-surface-container-lowest shadow-sm hover:border-primary/40 hover:shadow-md'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}>
                                {statusMeta.label}
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {project.isProgressionRequirement && (
                                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                                    Required milestone
                                  </span>
                                )}
                                {project.isAiReviewPilot && (
                                  <span className="rounded-full bg-surface-container px-2.5 py-1 text-[11px] font-semibold text-on-surface-variant">
                                    AI Pilot
                                  </span>
                                )}
                              </div>
                            </div>

                            <div>
                              <h3 className="text-lg font-semibold text-heading-gray">{project.title}</h3>
                              <p className="mt-1 text-sm leading-6 text-body-gray line-clamp-3">{project.description}</p>
                            </div>

                            {project.nodeTitle && (
                              <p className="text-xs font-medium text-on-surface-variant">
                                Associated node: <strong className="text-heading-gray">{project.nodeTitle}</strong>
                              </p>
                            )}

                            <p className="rounded-xl bg-surface-container-low px-3.5 py-2.5 text-xs leading-5 text-body-gray">
                              {nextActionText(project)}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center justify-between border-t border-surface-variant pt-4">
                            <span className="text-xs text-on-surface-variant">
                              {project.latestSubmission
                                ? `Latest: v${project.latestSubmission.version}`
                                : 'No submissions yet'}
                            </span>
                            <Link
                              to={`/projects/${project.projectId}`}
                              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-primary transition-colors hover:bg-primary-container"
                            >
                              {isLocked ? 'View Requirements' : project.status === 'NOT_SUBMITTED' ? 'Open & Submit' : 'Open Workspace'}
                              <span className="material-symbols-outlined text-sm">arrow_forward</span>
                            </Link>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
