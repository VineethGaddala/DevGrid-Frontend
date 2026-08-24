import { useCallback, useMemo, useEffect, useState } from 'react';
import Header from '../components/Header';
import { getAccessToken, decodeToken } from '../utils/auth';
import { Link, useNavigate } from 'react-router-dom';
import apiClient from '../utils/auth';
import { subscribeToProgressUpdates } from '../utils/progressSync';
import type { LearningTechnology, VideoCardProps } from '../types/learningPath';
import type { RoleTeaser } from '../types/roleTypes';

const getYouTubeEmbedUrl = (url: string | null): string | null => {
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

  return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
};

const VideoCard: React.FC<VideoCardProps> = ({ title, technologyName, videoUrl, isLocked, isActive, userTechRole }) => {
  const navigate = useNavigate();
  const embedUrl = getYouTubeEmbedUrl(videoUrl);

  const handleClick = () => {
    if (!userTechRole) return;
    const urlTitle = technologyName.toLowerCase().replace(/\s+/g, ' ');
    const roleSlug = userTechRole.toLowerCase().replace(/\s+/g, '-');
    navigate(`/resources/${roleSlug}/${encodeURIComponent(urlTitle)}`);
  };

  return (
    <div className="min-w-[280px] bg-surface-container-lowest rounded-xl border border-surface-variant shadow-sm overflow-hidden flex flex-col snap-center snap-always transition-transform hover:-translate-y-1 duration-300 cursor-pointer" onClick={handleClick}>
      <div className="h-32 bg-surface-container relative">
        {embedUrl ? (
          <iframe
            className="w-full h-full"
            src={embedUrl}
            title={technologyName}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : videoUrl ? (
          <img className="w-full h-full object-cover" src={videoUrl} alt={technologyName} />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-surface-container">
            <span className="material-symbols-outlined text-4xl text-outline">{isLocked ? 'lock' : 'play_circle'}</span>
          </div>
        )}
        {isActive && (
          <div className="absolute top-2 right-2 bg-primary text-on-primary text-[10px] font-label-caps px-2 py-0.5 rounded-full">
            Active
          </div>
        )}
        {isLocked && (
          <div className="absolute top-2 right-2 bg-surface-variant text-on-surface-variant text-[10px] font-label-caps px-2 py-0.5 rounded-full">
            Locked
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1 space-y-2">
        <div>
          <span className="inline-block px-2 py-0.5 rounded-full font-label-caps text-[10px] mb-2 bg-primary-fixed text-on-primary-fixed-variant">
            {technologyName}
          </span>
          <h3 className="font-headline-h3 text-[18px] font-semibold text-heading-gray leading-tight line-clamp-2">
            {title}
          </h3>
        </div>
        <div className="mt-auto">
          <div className="flex justify-between font-body-sm text-xs text-body-gray">
            <span>{isLocked ? 'Locked' : isActive ? 'Start here' : 'Available'}</span>
            <span className="material-symbols-outlined text-sm">
              {isLocked ? 'lock' : isActive ? 'play_arrow' : 'check_circle'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function Home() {
  const userState = useMemo(() => {
    const token = getAccessToken();
    const decoded = decodeToken(token);
    return decoded?.state;
  }, []);

  const user = useMemo(() => {
    const token = getAccessToken();
    return decodeToken(token);
  }, []);

  const [availablePaths, setAvailablePaths] = useState<RoleTeaser[]>([]);
  const [isLoadingPaths, setIsLoadingPaths] = useState(userState === 'NEW_USER');
  const [pathError, setPathError] = useState<string | null>(null);

  const [technologies, setTechnologies] = useState<LearningTechnology[]>([]);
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
    return (response.data.technologiesJson as LearningTechnology[]) || [];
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
      .then((techs) => {
        if (!active || !techs) return;
        setTechnologies(techs);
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
        .then((techs) => {
          if (active && techs) setTechnologies(techs);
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

  const activeTech = technologies.find(t => t.status === 'ACTIVE');
  const nextLockedTech = technologies.find(t => t.status === 'LOCKED');

  const videoCards = [activeTech, nextLockedTech].filter((tech): tech is LearningTechnology => Boolean(tech));

  return (
    <div className="bg-background text-on-surface font-body pt-14 pb-20 md:pb-0 antialiased min-h-screen">
      <Header />

      <main className="px-gutter-mobile pt-6 pb-6 space-y-section-gap max-w-container-max mx-auto">
        
      {userState === 'NEW_USER' && (
        <section className="flex flex-col space-y-6 pt-4 pb-8">
          <div className="text-center">
            <h1 className="text-headline-h2 text-heading-gray max-w-sm mx-auto">
              Explore Interested IT Roles
            </h1>
            <p className="text-body text-body-gray max-w-md mx-auto mt-2">
              Discover the perfect career path tailored to your skills and interests in the tech industry.
            </p>
            <div className="mt-6">
              <Link
                to="/roles"
                className="inline-flex items-center gap-1 bg-primary hover:bg-primary/90 text-on-primary font-body text-body font-semibold py-3 px-8 rounded-full shadow-sm transition-colors duration-200 active:scale-95"
              >
                Choose your role
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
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
          <section className="bg-surface-container-low rounded-xl p-8 flex flex-col items-center text-center space-y-4 border border-outline-variant">
              <span className="material-symbols-outlined text-5xl text-primary">celebration</span>
              <h2 className="text-headline-h2 text-heading-gray">
                You're All Set!
              </h2>
              <p className="text-body text-body-gray max-w-md">
                You've successfully chosen your role. Now it's time master the technologies. Let's look at the path ahead.
              </p>
              <Link to="/path" className="bg-primary hover:bg-primary/90 text-on-primary font-body text-body font-semibold py-3 px-8 rounded-full shadow-sm transition-colors duration-200 active:scale-95 flex items-center gap-2">
                Learning Path
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </section>
            
            <section className="space-y-4 px-2">
              <div className="flex items-center justify-between">
                <h2 className="text-headline-h2 text-heading-gray">Start Learning</h2>
                <Link
                  to="/path"
                  className="text-body-sm text-primary hover:underline font-semibold flex items-center gap-1"
                >
                  View all <span className="material-symbols-outlined text-sm">chevron_right</span>
                </Link>
              </div>

              {isLoadingPath ? (
                <div className="text-center text-body-gray py-8">Loading your videos...</div>
              ) : pathProgressError ? (
                <div className="text-center text-error bg-error-container p-4 rounded-lg">{pathProgressError}</div>
              ) : videoCards.length > 0 ? (
                <div className="flex overflow-x-auto gap-4 pb-4 no-scrollbar -mx-gutter-mobile px-gutter-mobile snap-x snap-mandatory">
                  {videoCards.map((tech) => {
                    const primaryVideo = tech.resources.find(r => r.type === 'VIDEO' && r.title === 'primary');
                    return (
                      <VideoCard
                        key={tech.name}
                        title={primaryVideo?.title || `${tech.name} Lesson`}
                        technologyName={tech.name}
                        videoUrl={primaryVideo?.url || null}
                        isLocked={tech.status === 'LOCKED'}
                        isActive={tech.status === 'ACTIVE'}
                        userTechRole={user?.techRole}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="text-center text-body-gray py-8">No videos available yet.</div>
              )}
            </section>
        </>
        )}
      </main>
    </div>
  );
}
