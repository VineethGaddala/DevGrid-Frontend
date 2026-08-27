import { useEffect, useState } from 'react';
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
  }, [nodeId]);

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
          <h1 className="font-headline-h2 text-headline-h2 text-heading-gray">{node?.title ?? 'Learning resource'}</h1>
          {node && <p className="text-on-surface-variant mt-2">{node.technologies.join(' · ')}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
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
              <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-lg">Node assessment</h2>
                    <p className="text-sm text-on-surface-variant">
                      Easy 8/10 · Medium 7/10 · Advanced 7/10. Untimed, with unlimited retries.
                    </p>
                  </div>
                  {assessment.mastered ? (
                    <span className="text-primary font-semibold">Mastered</span>
                  ) : assessment.available ? (
                    <button onClick={openAssessment} className="px-5 py-2 rounded-input bg-primary text-on-primary font-semibold">
                      {assessment.activeStageAttemptId
                        ? `Resume ${assessment.resumeStage ?? 'Assessment'}`
                        : assessment.completedStages?.length
                          ? `Continue ${assessment.resumeStage ?? 'Assessment'}`
                          : `Start ${assessment.resumeStage ?? 'Assessment'}`}
                    </button>
                  ) : (
                    <span className="text-sm text-on-surface-variant">Assessment is not published yet.</span>
                  )}
                </div>
                {!!assessment.completedStages?.length && (
                  <p className="text-sm text-primary">Passed: {assessment.completedStages.join(', ')}</p>
                )}
              </div>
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
