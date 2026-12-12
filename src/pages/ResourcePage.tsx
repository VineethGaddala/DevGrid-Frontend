import { useEffect, useLayoutEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import AI_Assistant from '../components/AI_Assistant';
import Header from '../components/Header';
import type { AssessmentStatus } from '../types/assessment';
import type { LearningNode, LearningResource } from '../types/learningPath';
import apiClient from '../utils/auth';

const getYouTubeEmbedUrl = (url: string | null): string | null => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const videoId = parsed.hostname === 'youtu.be'
      ? parsed.pathname.slice(1)
      : parsed.hostname.includes('youtube.com') ? parsed.searchParams.get('v') : null;
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  } catch {
    return url.length === 11 && !url.includes('/') ? `https://www.youtube.com/embed/${url}` : null;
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

  const embedUrl = getYouTubeEmbedUrl(primaryVideo?.url ?? null);
  const openAssessment = () => {
    if (assessment?.assessmentId && primaryVideo) {
      navigate(`/assessments/${nodeId}/${primaryVideo.id}`, { state: { assessmentId: assessment.assessmentId, nodeTitle: node?.title } });
    }
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col font-body">
      <Header />
      <main className="flex-1 w-full px-gutter-mobile md:px-gutter-desktop py-8 pb-32 md:pb-8">
        <div className="mb-6 mt-8">
          <h1 className="font-headline-h2 text-[22px] leading-[1.2] font-semibold text-heading-gray sm:text-[30px]">{node?.title ?? 'Learning resource'}</h1>
          {/* {node && <p className="text-on-surface-variant mt-2">{node.technologies.join(' · ')}</p>} */}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
          <section className="flex flex-col gap-6 md:col-span-9">
            {isLoading ? (
              <div className="w-full aspect-video bg-surface-container-low rounded-card border border-outline-variant flex items-center justify-center">Loading video…</div>
            ) : error ? (
              <div className="p-4 bg-error-container text-on-error-container rounded-card border border-error">{error}</div>
            ) : embedUrl ? (
              <iframe
                className="w-full aspect-video bg-surface-container-low rounded-card border border-outline-variant shadow-sm"
                src={embedUrl}
                title={primaryVideo?.title ?? node?.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : primaryVideo ? (
              <video className="w-full aspect-video bg-black rounded-card border border-outline-variant shadow-sm" src={primaryVideo.url} controls />
            ) : (
              <div className="w-full aspect-video bg-surface-container-low rounded-card border border-outline-variant flex items-center justify-center">
                No primary video is configured for this node.
              </div>
            )}

            {assessment && (
              <section className="overflow-hidden rounded-3xl mt-4 border border-primary/15 bg-surface-container-lowest shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4  border-outline-variant px-5 pt-5 sm:px-6">
                  <div className="flex items-start gap-3">
                    {/* <span className="material-symbols-outlined flex h-11 w-11 shrink-0 items-center justify-center leading-none rounded-2xl bg-primary-fixed text-primary p-2"><span>fact_check</span></span> */}
                    <div>
                      {/* <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Check your understanding</p> */}
                      <h2 className="mt-1 text-l font-semibold text-heading-gray">Pass Assessment</h2>
                      <p className="mt-1 text-sm text-on-surface-variant">Easy, Medium, Advanced levels. 5 questions each, 4 correct to pass</p>
                    </div>
                  </div>
                  {/* {assessment.mastered && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-container/50 px-3 py-1.5 text-sm font-semibold text-secondary">
                      <span className="material-symbols-outlined text-base">verified</span> Mastered
                    </span>
                  )} */}
                </div>

                <div className="space-y-5 p-5 sm:p-6">

                  <div className="flex flex-col gap-3 border-outline-variant pt-1 sm:flex-row sm:items-end sm:justify-end ">
                    {/* <p className="flex items-center gap-2 text-sm text-on-surface-variant">
                      <span className="material-symbols-outlined text-lg">schedule</span>
                      Untimed, retries available
                    </p> */}
                    {assessment.available ? (
                      <button onClick={openAssessment} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                        {assessment.activeStageAttemptId
                          ? `Resume ${assessment.resumeStage ?? 'Assessment'}`
                          : assessment.completedStages?.length
                            ? `Continue ${assessment.resumeStage ?? 'Assessment'}`
                            : `Assessment`}
                        <span className="material-symbols-outlined text-lg">arrow_forward</span>
                      </button>
                    ) : !assessment.mastered ? (
                      <p className="flex items-center gap-2 rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">
                        <span className="material-symbols-outlined text-lg">info</span>
                        Assessment not published yet
                      </p>
                    ) : null}
                  </div>
                </div>
              </section>
            )}

            <div className="flex justify-start">
              <button onClick={() => navigate('/path')} className="px-6 py-2 rounded-input border border-primary text-primary font-semibold hover:bg-primary/10">
                Back to path
              </button>
            </div>
          </section>
          <AI_Assistant />
        </div>
      </main>
    </div>
  );
}
