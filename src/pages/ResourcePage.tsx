import { useEffect, useLayoutEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import MinimalYouTubePlayer from '../components/MinimalYouTubePlayer';
import type { AssessmentStatus } from '../types/assessment';
import type { LearningNode, LearningResource } from '../types/learningPath';
import apiClient from '../utils/auth';

const getYouTubeVideoId = (url: string | null): string | null => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'youtu.be') {
      return parsed.pathname.slice(1) || null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const watchId = parsed.searchParams.get('v');
      if (watchId) return watchId;
      const pathMatch = parsed.pathname.match(/^\/(?:embed|shorts)\/([^/?#]+)/);
      return pathMatch?.[1] ?? null;
    }
    return null;
  } catch {
    return url.length === 11 && !url.includes('/') ? url : null;
  }
};

export default function ResourcePage() {
  const { nodeId = '' } = useParams<{ nodeId: string }>();
  const navigate = useNavigate();
  const [node, setNode] = useState<LearningNode | null>(null);
  const [primaryVideo, setPrimaryVideo] = useState<LearningResource | null>(null);
  const [assessment, setAssessment] = useState<AssessmentStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { data } = await apiClient.get('/users/me/path');
        const nodes = (data.technologiesJson ?? []) as LearningNode[];
        const currentNode = nodes.find((candidate) => candidate.id === nodeId);
        if (!currentNode) throw new Error('Learning node not found in your active path.');
        if (currentNode.nodeType === 'PROJECT' && currentNode.projectId) {
          navigate(`/projects/${encodeURIComponent(currentNode.projectId)}`, { replace: true });
          return;
        }
        if (currentNode.status === 'LOCKED') throw new Error('Complete the active node before opening this resource.');
        const video = currentNode.resources.find((resource) => resource.type === 'VIDEO' && resource.isPrimary) ?? null;
        if (!active) return;
        setNode(currentNode);
        setPrimaryVideo(video);
        if (video) {
          const statusResponse = await apiClient.get<AssessmentStatus>(`/assessments/nodes/${currentNode.id}/resources/${video.id}`);
          if (active) setAssessment(statusResponse.data);
        }
      } catch (requestError) {
        if (!active) return;
        setError(isAxiosError(requestError)
          ? requestError.response?.data?.message ?? 'Could not load this learning resource.'
          : requestError instanceof Error ? requestError.message : 'Could not load this learning resource.');
      } finally {
        if (active) setIsLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [navigate, nodeId]);

  const youtubeVideoId = getYouTubeVideoId(primaryVideo?.url ?? null);
  const openAssessment = () => {
    if (assessment?.assessmentId && primaryVideo) {
      navigate(`/assessments/${nodeId}/${primaryVideo.id}`, { state: { assessmentId: assessment.assessmentId, nodeTitle: node?.title } });
    }
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col font-body">
      <Header />
      <main className="flex-1 w-full px-gutter-mobile md:px-gutter-desktop py-8 pb-32 md:pb-8">
        <div className="mb-6 mt-8 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/path')}
            aria-label="Back to path"
            title="Back to path"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-heading-gray shadow-xs transition hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
          </button>
          <h1 className="font-headline-h2 text-[22px] leading-[1.2] font-semibold text-heading-gray sm:text-[30px]">{node?.title ?? 'Learning resource'}</h1>
          {/* {node && <p className="text-on-surface-variant mt-2">{node.technologies.join(' · ')}</p>} */}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:items-stretch">
          <section className="flex flex-col gap-6 md:col-span-8">
            {isLoading ? (
              <div className="w-full aspect-video bg-surface-container-low rounded-card border border-outline-variant flex items-center justify-center">Loading video…</div>
            ) : error ? (
              <div className="p-4 bg-error-container text-on-error-container rounded-card border border-error">{error}</div>
            ) : youtubeVideoId ? (
              <MinimalYouTubePlayer
                key={youtubeVideoId}
                videoId={youtubeVideoId}
                title={primaryVideo?.title ?? node?.title}
              />
            ) : primaryVideo ? (
              <video className="w-full aspect-video bg-black rounded-card border border-outline-variant shadow-sm" src={primaryVideo.url} controls />
            ) : (
              <div className="w-full aspect-video bg-surface-container-low rounded-card border border-outline-variant flex items-center justify-center">
                No primary video is configured for this node.
              </div>
            )}
          </section>

          {assessment && (
            <aside className="md:col-span-4 md:h-full flex flex-col justify-between gap-5 overflow-hidden rounded-3xl border border-primary/15 bg-surface-container-lowest p-5 sm:p-6 shadow-sm">
              <div className="flex flex-col gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold text-heading-gray">Skill Assessment</h2>
                    {assessment.mastered && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-secondary-container/60 px-2.5 py-0.5 text-xs font-semibold text-secondary">
                        Mastered
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-on-surface-variant">
                    Take and pass this assessment to unlock the next resource in your path.
                  </p>
                </div>

                <ul className="space-y-3 text-sm text-on-surface-variant">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    <span><strong className="font-medium text-heading-gray">Unlock next video:</strong> Passing all levels unlocks the upcoming lesson.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    <span><strong className="font-medium text-heading-gray">3 progressive levels:</strong> Complete Easy, Medium, and Advanced stages.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    <span><strong className="font-medium text-heading-gray">4/5 to pass:</strong> Each level has 5 questions; score at least 4 to advance.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    <span><strong className="font-medium text-heading-gray">Untimed &amp; retryable:</strong> Revisit the video anytime and retry if needed.</span>
                  </li>
                </ul>
              </div>

              <div>
                {assessment.available ? (
                  <button
                    onClick={openAssessment}
                    className="inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
                  >
                    {assessment.activeStageAttemptId
                      ? `Resume ${assessment.resumeStage ?? 'Assessment'}`
                      : assessment.completedStages?.length
                        ? `Continue ${assessment.resumeStage ?? 'Assessment'}`
                        : `Start Assessment`}
                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                  </button>
                ) : !assessment.mastered ? (
                  <p className="flex items-center gap-2 rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">
                    <span className="material-symbols-outlined text-lg">info</span>
                    Assessment not published yet
                  </p>
                ) : null}
              </div>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}
