import { useCallback, useMemo, useEffect, useState } from 'react';
import Header from '../components/Header';
import { getAccessToken, decodeToken, setAccessToken } from '../utils/auth';
import { Link, useNavigate } from 'react-router-dom';
import apiClient from '../utils/auth';
import { subscribeToProgressUpdates } from '../utils/progressSync';
import type { LearningNode, VideoCardProps } from '../types/learningPath';
import type { PathProjectSummary } from '../types/project';
import type { RoleTeaser } from '../types/roleTypes';
import PathProgressTracker from '../components/PathProgressTracker';

const getYouTubeVideoId = (url: string | null): string | null => {
  if (!url) return null;

  let videoId: string | null = null;
  try {
    const urlObj = new URL(url);
    if (urlObj.hostname === 'youtu.be') {
      videoId = urlObj.pathname.slice(1);
    } else if (urlObj.hostname.includes('youtube.com')) {
      videoId = urlObj.searchParams.get('v');
    }
  } catch {
    if (url.length === 11 && !url.includes('/')) videoId = url;
  }

  return videoId;
}; 

const VideoCard: React.FC<VideoCardProps> = ({ nodeId, nodeTitle, videoUrl, isLocked, isActive }) => {
  const navigate = useNavigate();
  const youtubeVideoId = getYouTubeVideoId(videoUrl);
  const thumbnailUrl = youtubeVideoId ? `https://i.ytimg.com/vi/${youtubeVideoId}/mqdefault.jpg` : null;

  const handleClick = () => {
    if (isLocked) return;
    navigate(`/resources/${encodeURIComponent(nodeId)}`); 
  };

  return (
    <button
      type="button"
      disabled={isLocked} 
      onClick={handleClick}
      className={`group min-w-[290px] md:min-w-0 md:w-[46%] md:flex-none text-left bg-surface-container-lowest rounded-2xl border overflow-hidden flex flex-col snap-center snap-always transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        isLocked
          ? 'border-surface-variant opacity-75 cursor-not-allowed'
          : 'border-outline-variant shadow-sm  hover:shadow-lg cursor-pointer'
      }`}
    >
      <div className="aspect-video w-full bg-surface-container relative overflow-hidden">
        {thumbnailUrl ? ( 
          <img className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-103" src={thumbnailUrl} alt="" />
        ) : videoUrl ? (
          <img className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-103" src={videoUrl} alt="" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-surface-container">
            <span className="material-symbols-outlined text-4xl text-outline">{isLocked ? 'lock' : 'play_circle'}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
        {!isLocked ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className=" material-symbols-outlined grid h-12 w-12 py-3 text-center rounded-full bg-white/95 text-3xl text-primary shadow-lg transition-transform group-hover:scale-105">play_arrow</span>
          </div>
        ):(
          <div className="absolute inset-0 flex items-center justify-center">
            <span className=" material-symbols-outlined grid h-12 w-12 py-3 text-center rounded-full bg-white/95 text-3xl text-primary shadow-lg transition-transform group-hover:scale-105">lock</span>
          </div>

        )}
      </div>
      <div className="p-5 flex flex-col flex-1 gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">{nodeTitle}</p>
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-surface-variant pt-3 text-sm font-semibold">
          <span className={isLocked ? 'text-on-surface-variant' : 'text-primary'}>{isLocked ? 'Complete previous lesson' : isActive ? 'Watch lesson' : 'Review lesson'}</span>
          <span className="material-symbols-outlined text-lg transition-transform group-hover:translate-x-1">arrow_forward</span>
        </div>
      </div>
    </button>
  );
};

export default function Home() {
  const initialUserState = useMemo(() => {
    const token = getAccessToken();
    const decoded = decodeToken(token);
    return decoded?.state;
  }, []);
  const [userState, setUserState] = useState(initialUserState);

  // const user = useMemo(() => {
  //   const token = getAccessToken();
  //   return decodeToken(token);
  // }, []);

  const [availablePaths, setAvailablePaths] = useState<RoleTeaser[]>([]);
  const [isLoadingPaths, setIsLoadingPaths] = useState(userState === 'NEW_USER');
  const [pathError, setPathError] = useState<string | null>(null);

  const [technologies, setTechnologies] = useState<LearningNode[]>([]);
  const [projects, setProjects] = useState<PathProjectSummary[]>([]);
  const [pathTitle, setPathTitle] = useState('Your Learning Path');
  const [isLoadingPath, setIsLoadingPath] = useState(
    userState !== 'NEW_USER' && userState !== undefined && userState !== null,
  );
  const [pathProgressError, setPathProgressError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPaths = async () => {
      if (userState !== 'NEW_USER') return;

      try {
        const response = await apiClient.get('/roles');
        const paths: RoleTeaser[] = response.data;
        setAvailablePaths(paths);
        setPathError(null);
      } catch (err: unknown) {
        if (err && typeof err === 'object' && 'response' in err) {
          const axiosError = err as { response?: { data?: { message?: string } } };
          setPathError(axiosError.response?.data?.message || 'Failed to load learning paths.');
        } else {
          setPathError('Failed to load learning paths.');
        }
      } finally {
        setIsLoadingPaths(false);
      }
    };

    fetchPaths();
  }, [userState]);

  const requestPath = useCallback(async () => {
    if (userState === 'NEW_USER' || userState === undefined || userState === null) return;

    const response = await apiClient.get('/users/me/path', {
      params: { progressVersion: Date.now() },
    });
    return {
      technologies: (response.data.technologiesJson as LearningNode[]) || [],
      projects: (response.data.projects as PathProjectSummary[]) || [],
      title: response.data.title as string | undefined,
    };
  }, [userState]);

  const getPathRequestError = useCallback((err: unknown) => {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosError = err as { response?: { data?: { message?: string } } };
        return axiosError.response?.data?.message || 'Failed to load learning path.';
      }
      return 'Failed to load learning path.';
  }, []);

  useEffect(() => {
    let active = true;
    void requestPath()
      .then((path) => {
        if (!active || !path) return;
        setTechnologies(path.technologies);
        setProjects(path.projects);
        if (path.title) setPathTitle(path.title);
        setPathProgressError(null);
      })
      .catch((requestError: unknown) => {
        if (active) setPathProgressError(getPathRequestError(requestError));
      })
      .finally(() => {
        if (active) setIsLoadingPath(false);
      });

    const refreshPath = () => {
      setIsLoadingPath(true);
      setPathProgressError(null);
      void requestPath()
        .then((path) => {
          if (!active || !path) return;
          setTechnologies(path.technologies);
          setProjects(path.projects);
          if (path.title) setPathTitle(path.title);
        })
        .catch((requestError: unknown) => {
          if (active) setPathProgressError(getPathRequestError(requestError));
        })
        .finally(() => {
          if (active) setIsLoadingPath(false);
        });
    };
    const unsubscribe = subscribeToProgressUpdates(refreshPath);
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') refreshPath();
    };

    window.addEventListener('focus', refreshPath);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener('focus', refreshPath);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [getPathRequestError, requestPath]);

  const lessonNodes = technologies.filter((technology) => (technology.nodeType ?? 'LESSON') === 'LESSON');
  const requiredNodes = technologies.filter((technology) => technology.isProgressionRequirement !== false);
  const activeTech = lessonNodes.find((t) => t.status === 'ACTIVE');
  const nextLockedTechs = lessonNodes.filter((technology) => technology.status === 'LOCKED').slice(0, 2);
  const hasCompletedLesson = lessonNodes.some((technology) => technology.status === 'COMPLETED');
  const completionPercentage = requiredNodes.length > 0
    ? Math.round((requiredNodes.filter((technology) => technology.status === 'COMPLETED').length / requiredNodes.length) * 100)
    : 0;
  const learningSectionTitle = hasCompletedLesson ? 'Continue Learning' : 'Start Learning';

  const videoCards = [activeTech, ...nextLockedTechs].filter((tech): tech is LearningNode => Boolean(tech));
  const activeProject = projects.find((project) =>
    project.status === 'CHANGES_REQUESTED' || project.status === 'NOT_SUBMITTED'
  ) ?? null;
  const [isOpeningPath, setIsOpeningPath] = useState(false);
  const navigate = useNavigate();

  const openLearningPath = async () => {
    setIsOpeningPath(true);
    try {
      if (userState === 'ROLE_CHOSEN') {
        const response = await apiClient.post('/users/me/complete-onboarding');
        if (response.data.accessToken) setAccessToken(response.data.accessToken);
        setUserState(response.data.state);
      }
      navigate('/path');
    } finally {
      setIsOpeningPath(false);
    }
  };

  return (
    <div className="bg-background text-on-surface font-body pt-14 pb-20 md:pb-0 antialiased min-h-screen">
      <Header />

      <main className="px-gutter-mobile pt-10 pb-6 space-y-section-gap max-w-container-max mx-auto">
        
      {userState === 'NEW_USER' && (
        <section className="flex flex-col space-y-6 pt-4 pb-8">
          <div className="text-center mt-6">
            <h1 className="text-headline-h2 text-heading-gray my-6">
              Explore Tech Roles. Find Your Fit.
            </h1>
            <p className="text-body text-body-gray max-w-md mx-auto mt-2">
              Explore → Compare → Decide
            </p>
            <div className="mt-6">
              <Link
                to="/roles"
                className="inline-flex items-center gap-1 bg-primary hover:bg-primary/90 text-on-primary font-body text-body font-semibold py-3 px-8 rounded-full shadow-sm transition-colors duration-200 active:scale-95"
              >
                View Roles
              </Link>
            </div>
          </div>

          {isLoadingPaths ? (
            <div className="text-center text-body-gray py-8">Loading roles...</div>
          ) : pathError ? (
            <div className="text-center text-error bg-error-container p-4 rounded-lg">{pathError}</div>
          ) : availablePaths.length > 0 ? (
            <>
              <div className="flex overflow-x-auto gap-4 pb-4 no-scrollbar -mx-gutter-mobile px-gutter-mobile snap-x snap-mandatory mt-8">
                {availablePaths.slice(0, 3).map((path) => (
                  <div
                    key={path.id}
                    className="min-w-[280px] bg-surface-container-lowest rounded-xl border border-surface-variant shadow-sm overflow-hidden flex flex-col snap-center snap-always transition-transform hover:-translate-y-1 duration-300"
                  >
                    <div className="p-5 flex flex-col flex-1 space-y-3">
                      <div>
                        <h3 className="font-headline-h3 text-[18px] font-semibold text-heading-gray leading-tight">
                          {path.title}
                        </h3>
                        <p className="font-body-sm text-body-sm text-body-gray mt-1 line-clamp-2">
                          {path.description}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-auto">
                        {(path.techStack || []).slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="inline-block px-2 py-0.5 rounded-full font-label-caps text-[10px] bg-primary-fixed text-on-primary-fixed-variant"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="px-5 pb-5">
                      <Link
                        to="/roles"
                        className="w-full h-10 flex items-center justify-center rounded-[10px] font-body text-body font-medium transition-colors border border-primary text-primary bg-transparent hover:bg-primary/10"
                      >
                        View Roles
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center">
                {/* <Link
                  to="/roles"
                  className="text-body-sm text-primary hover:underline font-semibold inline-flex items-center gap-1" 
                >
                  View all roles <span className="material-symbols-outlined text-sm">chevron_right</span>
                </Link> */}
              </div>
            </>
          ) : (
            <div className="text-center text-body-gray py-8">No roles available yet.</div>
          )}
        </section>
      )}

      {(userState === 'ROLE_CHOSEN' || userState === 'ONBOARDING_COMPLETED') && (
        <>
          {isLoadingPath ? (
            <div className="rounded-3xl bg-surface-container-low px-5 py-10 text-center text-body-gray">Loading your learning path...</div>
          ) : pathProgressError ? (
            <div className="rounded-3xl border border-error bg-error-container p-5 text-on-error-container">{pathProgressError}</div>
          ) : (
            <PathProgressTracker
              pathTitle={pathTitle}
              completionPercentage={completionPercentage}
              onOpenPath={openLearningPath}
              isOpening={isOpeningPath}
            />
          )}
            
            <section className="rounded-3xl border border-outline-variant bg-surface-container-low p-4 sm:p-6">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Your next steps</p>
                  <h2 className="mt-1 text-headline-h2 text-heading-gray">{learningSectionTitle}</h2>
                  <p className="mt-1 text-sm text-body-gray">
                    {hasCompletedLesson ? 'You passed a lesson—keep building on that momentum.' : 'Begin with your first lesson and build momentum.'}
                  </p>
                </div>
                <Link to="/path" className="hidden shrink-0 items-center gap-1 rounded-full border border-primary px-3.5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/10 sm:flex">
                  View Full Path <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>

              {isLoadingPath ? (
                <div className="text-center text-body-gray py-8">Loading your videos...</div>
              ) : pathProgressError ? (
                <div className="text-center text-error bg-error-container p-4 rounded-lg">{pathProgressError}</div>
              ) : videoCards.length > 0 ? (
                <div className="flex overflow-x-auto gap-4 pb-2 no-scrollbar snap-x snap-mandatory">
                  {videoCards.map((tech) => {
                    const primaryVideo = tech.resources.find((resource) => resource.type === 'VIDEO' && resource.isPrimary);
                    return (
                      <VideoCard
                        key={tech.title}
                        nodeId={tech.id}
                        title={primaryVideo?.title || `${tech.title} Lesson`}
                        nodeTitle={tech.title}
                        videoUrl={primaryVideo?.url || null}
                        isLocked={tech.status === 'LOCKED'}
                        isActive={tech.status === 'ACTIVE'}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest px-5 py-10 text-center text-body-gray">No videos available yet.</div>
              )}
            </section>

            {activeProject && (
              <section className="rounded-3xl border border-primary/25 bg-surface-container-lowest p-5 sm:p-6 shadow-sm">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
                      {activeProject.status === 'CHANGES_REQUESTED' ? 'Action Needed · Changes Requested' : 'Active Project Milestone'}
                    </p>
                    <h2 className="text-xl font-semibold text-heading-gray">{activeProject.title}</h2>
                    <p className="text-sm text-body-gray">{activeProject.description}</p>
                  </div>
                  <Link
                    to={`/projects/${activeProject.projectId}`}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-sm hover:bg-primary-container"
                  >
                    {activeProject.status === 'CHANGES_REQUESTED' ? 'Review Feedback & Resubmit' : 'Open Project'}
                    <span className="material-symbols-outlined text-base">arrow_forward</span>
                  </Link>
                </div>
              </section>
            )}
        </>
        )}
      </main>
    </div>
  );
}
