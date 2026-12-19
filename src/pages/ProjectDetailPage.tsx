import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import {
  PROJECT_STATUS_META,
  STAGE_LABELS,
  type ProjectDetailResponse,
  type ProjectSubmissionStatus,
} from '../types/project';
import apiClient from '../utils/auth';
import {
  extractGitHubErrorMessage,
  getGitHubOAuthStatusBanner,
  startGitHubAccountLink,
} from '../utils/githubOAuth';
import { notifyProgressUpdated } from '../utils/progressSync';

const SUBMISSION_STATUS_BADGE: Record<ProjectSubmissionStatus, string> = {
  SUBMITTED: 'bg-info/15 text-info',
  UNDER_REVIEW: 'bg-tertiary/15 text-tertiary',
  CHANGES_REQUESTED: 'bg-error-container text-on-error-container',
  RESUBMITTED: 'bg-info/15 text-info',
  APPROVED: 'bg-secondary-container text-on-secondary-container',
};

const BulletList = ({ title, items }: { title: string; items: string[] }) => {
  if (!items.length) return null;
  return (
    <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5">
      <h2 className="text-base font-semibold text-heading-gray">{title}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-body-gray">
        {items.map((item, index) => <li key={`${title}-${index}`}>{item}</li>)}
      </ul>
    </section>
  );
};

export default function ProjectDetailPage() {
  const { projectId = '' } = useParams<{ projectId: string }>();
  const [detail, setDetail] = useState<ProjectDetailResponse | null>(null);
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [isConnectingGitHub, setIsConnectingGitHub] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [githubBanner, setGithubBanner] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    () => getGitHubOAuthStatusBanner(searchParams.get('github')),
  );

  useEffect(() => {
    if (!searchParams.has('github')) return;
    const next = new URLSearchParams(searchParams);
    next.delete('github');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const applyDetail = useCallback((data: ProjectDetailResponse) => {
    setDetail(data);
    setError(null);
    const latest = data.submissions[0];
    if (latest) {
      setRepositoryUrl(latest.repositoryUrl);
      setLiveUrl(latest.liveUrl ?? '');
    }
  }, []);

  const loadDetail = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await apiClient.get<ProjectDetailResponse>(`/projects/${projectId}`);
      applyDetail(data);
    } catch (requestError: unknown) {
      setError(isAxiosError(requestError)
        ? requestError.response?.data?.message ?? 'Could not load project details.'
        : 'Could not load project details.');
    } finally {
      setIsLoading(false);
    }
  }, [applyDetail, projectId]);

  useEffect(() => {
    let active = true;
    void apiClient.get<ProjectDetailResponse>(`/projects/${projectId}`)
      .then(({ data }) => {
        if (active) applyDetail(data);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(isAxiosError(requestError)
          ? requestError.response?.data?.message ?? 'Could not load project details.'
          : 'Could not load project details.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [applyDetail, projectId]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      const { data } = await apiClient.post<{ submission: { version: number; status: string } }>(
        `/projects/${projectId}/submissions`,
        {
          repositoryUrl: repositoryUrl.trim(),
          liveUrl: liveUrl.trim() || undefined,
          notes: notes.trim() || undefined,
        },
      );
      setNotes('');
      setShowUpdateForm(false);
      setSubmitSuccess(`Submission v${data.submission.version} recorded (${data.submission.status.replace(/_/g, ' ')}).`);
      notifyProgressUpdated(detail?.project.title ?? 'Project', null);
      await loadDetail();
    } catch (requestError: unknown) {
      setSubmitError(isAxiosError(requestError)
        ? requestError.response?.data?.message ?? 'Could not submit project.'
        : 'Could not submit project.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConnectGitHub = async () => {
    setIsConnectingGitHub(true);
    setGithubBanner(null);
    try {
      await startGitHubAccountLink(`/path/projects/${projectId}`);
    } catch (err: unknown) {
      setGithubBanner({
        tone: 'error',
        text: extractGitHubErrorMessage(err, 'Could not start GitHub authorization.'),
      });
      setIsConnectingGitHub(false);
    }
  };

  const progressStatus = detail?.progress.status ?? 'LOCKED';
  const statusMeta = PROJECT_STATUS_META[progressStatus];
  const latestSubmission = detail?.submissions[0] ?? null;
  const isPendingReview = progressStatus === 'SUBMITTED' || progressStatus === 'RESUBMITTED';
  const canSubmitDirectly = progressStatus === 'NOT_SUBMITTED' || progressStatus === 'CHANGES_REQUESTED';
  const canSubmit = detail !== null && (canSubmitDirectly || (isPendingReview && showUpdateForm));
  const githubRequiredAndMissing = Boolean(
    detail?.github?.requireOAuthForSubmission !== false && !detail?.github?.connected,
  );
  const enteredOwnerMismatch = (() => {
    const connectedLogin = detail?.github?.login?.toLowerCase();
    const trimmed = repositoryUrl.trim();
    if (!connectedLogin || !trimmed) return null;
    try {
      const parsed = new URL(trimmed);
      const owner = parsed.pathname.replace(/^\/+/, '').split('/')[0];
      if (owner && owner.toLowerCase() !== connectedLogin) {
        return owner;
      }
    } catch {
      return null;
    }
    return null;
  })();

  return (
    <div className="min-h-screen bg-background text-on-surface font-body antialiased pb-24 md:pb-12">
      <Header />
      <main className="mx-auto w-full max-w-5xl px-gutter-mobile pt-24 md:px-gutter-desktop md:pt-28 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <span className="material-symbols-outlined text-base">arrow_back</span> Back to projects
          </Link>
          <Link to="/path" className="text-sm font-semibold text-on-surface-variant hover:text-primary">
            View learning path
          </Link>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-body-gray">Loading project workspace...</div>
        ) : error || !detail ? (
          <div className="rounded-2xl border border-error bg-error-container p-5 text-on-error-container">
            {error ?? 'Project unavailable.'}
          </div>
        ) : (
          <>
            <section className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                    {STAGE_LABELS[detail.association.stage]}
                  </span>
                  {detail.association.isProgressionRequirement && (
                    <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-semibold text-heading-gray">
                      Progression requirement
                    </span>
                  )}
                  {detail.project.isAiReviewPilot && (
                    <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-semibold text-on-surface-variant">
                      AI-Assisted Review
                    </span>
                  )}
                  {detail.project.requiresAutomatedTests && (
                    <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-semibold text-heading-gray">
                      Unit/Integration Tests Required
                    </span>
                  )}
                  {detail.project.requiresGitHubActionsEvidence && (
                    <span className="rounded-full bg-surface-container px-3 py-1 text-xs font-semibold text-heading-gray">
                      GitHub Actions CI Required
                    </span>
                  )}
                </div>
                <span className={`rounded-full px-3.5 py-1 text-xs font-bold ${statusMeta.badgeClass}`}>
                  {statusMeta.label}
                </span>
              </div>

              <div>
                <h1 className="text-2xl font-bold text-heading-gray sm:text-3xl">{detail.project.title}</h1>
                <p className="mt-2 text-sm leading-6 text-body-gray">{detail.project.description}</p>
              </div>

              <div className="rounded-2xl bg-surface-container-low p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">Problem statement</p>
                <p className="mt-1.5 text-sm leading-6 text-heading-gray">{detail.project.problemStatement}</p>
              </div>

              <p className="text-xs text-on-surface-variant">
                Path: <strong className="text-heading-gray">{detail.path.title}</strong> · Step {detail.association.order}
              </p>

              {detail.project.isAiReviewPilot && (
                <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-xs leading-5 text-on-surface-variant">
                  <strong className="text-heading-gray">AI-Assisted Review Enabled:</strong> Once your GitHub repository passes verification, an automated AI preliminary code review assists administrators during cross-checking before final feedback or approval.
                </div>
              )}
            </section>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <div className="space-y-4">
                <BulletList title="Learning Objectives" items={detail.project.learningObjectives} />
                <BulletList title="Prerequisites" items={detail.project.prerequisites} />
                <BulletList title="Functional Requirements" items={detail.project.functionalRequirements} />
                <BulletList title="Technical Requirements" items={detail.project.technicalRequirements} />
                <BulletList title="Constraints" items={detail.project.constraints} />
                <BulletList title="Expected Deliverables" items={detail.project.expectedDeliverables} />

                {detail.project.evaluationRubric.length > 0 && (
                  <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
                    <h2 className="text-base font-semibold text-heading-gray">Evaluation Rubric</h2>
                    <div className="divide-y divide-outline-variant">
                      {detail.project.evaluationRubric.map((criterion) => (
                        <div key={criterion.key} className="py-3 first:pt-0 last:pb-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <strong className="text-sm text-heading-gray">{criterion.title}</strong>
                            <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-[11px] font-semibold text-on-surface-variant">
                              {criterion.dimension.replace(/_/g, ' ')}
                              {criterion.required ? ' · Required' : ''}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-5 text-body-gray">{criterion.description}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {detail.project.referenceResources.length > 0 && (
                  <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 space-y-3">
                    <h2 className="text-base font-semibold text-heading-gray">Reference Resources</h2>
                    <ul className="space-y-2 text-sm">
                      {detail.project.referenceResources.map((resource, index) => (
                        <li key={`${resource.url}-${index}`}>
                          <a
                            href={resource.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                          >
                            <span>{resource.title}</span>
                            <span className="text-xs text-on-surface-variant">({resource.type})</span>
                            <span className="material-symbols-outlined text-sm">open_in_new</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              <aside className="space-y-5">
                <section className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-5 shadow-sm space-y-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">Submission</p>
                    <h2 className="mt-1 text-lg font-semibold text-heading-gray">Submit Public Repository</h2>
                    <p className="mt-1 text-xs leading-5 text-body-gray">{detail.project.submissionInstructions}</p>
                  </div>

                  {progressStatus === 'LOCKED' && (
                    <div className="rounded-xl bg-surface-container-low p-4 text-sm text-body-gray">
                      {detail.association.stage === 'FS_1'
                        ? 'Complete preceding path milestones and required FS-0 projects to unlock submissions.'
                        : 'Complete the preceding learning path milestones to unlock submissions for this project.'}
                    </div>
                  )}

                  {progressStatus === 'CHANGES_REQUESTED' && latestSubmission?.decisionNote && (
                    <div className="rounded-xl border border-error/40 bg-error-container/60 p-4 text-sm text-on-error-container space-y-1">
                      <strong className="block text-xs uppercase tracking-wide">Changes Requested (v{latestSubmission.version})</strong>
                      <p>{latestSubmission.decisionNote}</p>
                    </div>
                  )}

                  {progressStatus === 'UNDER_REVIEW' && (
                    <div className="rounded-xl bg-surface-container-low p-4 text-sm text-body-gray">
                      Your submission v{latestSubmission?.version} is currently under review. You will be notified once feedback is ready.
                    </div>
                  )}

                  {isPendingReview && (
                    <div className="rounded-xl bg-surface-container-low p-4 text-sm text-body-gray space-y-3">
                      <p>
                        Submission v{latestSubmission?.version} is awaiting administrator review. You can submit a revised version after review feedback, or update it now if you need to correct a link.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowUpdateForm((current) => !current)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3.5 py-1.5 text-xs font-semibold text-heading-gray hover:bg-surface-container"
                      >
                        {showUpdateForm ? 'Cancel update' : 'Update submission'}
                      </button>
                    </div>
                  )}

                  {progressStatus === 'APPROVED' && (
                    <div className="rounded-xl bg-secondary-container/50 p-4 text-sm text-on-secondary-container space-y-1">
                      <strong>Project Approved</strong>
                      {latestSubmission?.decisionNote && <p className="text-xs">{latestSubmission.decisionNote}</p>}
                    </div>
                  )}

                  {submitSuccess && (
                    <div className="rounded-xl bg-secondary-container/50 p-3 text-sm font-medium text-on-secondary-container">
                      {submitSuccess}
                    </div>
                  )}
                  {githubBanner && (
                    <div
                      className={`rounded-xl p-3 text-sm font-medium ${
                        githubBanner.tone === 'success'
                          ? 'bg-secondary-container/50 text-on-secondary-container'
                          : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      {githubBanner.text}
                    </div>
                  )}
                  {submitError && (
                    <div className="rounded-xl bg-error-container p-3 text-sm text-on-error-container">
                      {submitError}
                    </div>
                  )}

                  {canSubmit && githubRequiredAndMissing && (
                    <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 space-y-3">
                      <div className="space-y-1">
                        <strong className="block text-sm text-heading-gray">Connect GitHub to Submit</strong>
                        <p className="text-xs leading-5 text-body-gray">
                          Link your GitHub account via OAuth so DevGrid can verify you own the submitted repository.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={isConnectingGitHub}
                        onClick={() => void handleConnectGitHub()}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary shadow-sm hover:bg-primary-container disabled:opacity-60"
                      >
                        <span className="material-symbols-outlined text-base">link</span>
                        {isConnectingGitHub ? 'Redirecting to GitHub...' : 'Connect GitHub Account'}
                      </button>
                    </div>
                  )}

                  {canSubmit && !githubRequiredAndMissing && (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      {detail.github?.connected && detail.github.login && (
                        <div className="flex items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low px-3 py-2 text-xs">
                          <span className="text-body-gray">
                            Verified GitHub:{' '}
                            <strong className="text-heading-gray">@{detail.github.login}</strong>
                          </span>
                          <Link to="/profile" className="font-semibold text-primary hover:underline">
                            Manage
                          </Link>
                        </div>
                      )}
                      <label className="block text-sm font-medium text-heading-gray">
                        Public GitHub Repository URL *
                        <input
                          type="url"
                          required
                          value={repositoryUrl}
                          onChange={(event) => setRepositoryUrl(event.target.value)}
                          placeholder={
                            detail.github?.login
                              ? `https://github.com/${detail.github.login}/project-repo`
                              : 'https://github.com/username/project-repo'
                          }
                          className="mt-1 block w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                        />
                        {enteredOwnerMismatch && (
                          <span className="mt-1 block text-xs text-error">
                            Repository owner @{enteredOwnerMismatch} must match your connected GitHub account @{detail.github?.login}.
                          </span>
                        )}
                      </label>
                      <label className="block text-sm font-medium text-heading-gray">
                        Live Deployment URL (optional https://)
                        <input
                          type="url"
                          value={liveUrl}
                          onChange={(event) => setLiveUrl(event.target.value)}
                          placeholder="https://my-app.vercel.app"
                          className="mt-1 block w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                        />
                      </label>
                      <label className="block text-sm font-medium text-heading-gray">
                        Implementation / Revision Notes
                        <textarea
                          rows={3}
                          value={notes}
                          onChange={(event) => setNotes(event.target.value)}
                          placeholder={
                            progressStatus === 'CHANGES_REQUESTED'
                              ? 'Summarize the fixes made for this resubmission...'
                              : 'Highlight architecture choices, test instructions, or known limitations...'
                          }
                          className="mt-1 block w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm"
                        />
                      </label>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:opacity-60"
                      >
                        {isSubmitting
                          ? 'Validating & submitting...'
                          : isPendingReview
                            ? 'Update Submission'
                            : detail.submissions.length > 0
                              ? 'Submit New Version'
                              : 'Submit Project'}
                      </button>
                    </form>
                  )}
                </section>

                <section className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-heading-gray">Submission History</h2>
                    <span className="text-xs font-semibold text-on-surface-variant">{detail.submissions.length} total</span>
                  </div>
                  {detail.submissions.length === 0 ? (
                    <p className="text-sm text-body-gray">No versions submitted yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {detail.submissions.map((submission) => (
                        <div key={submission.id} className="rounded-2xl border border-outline-variant p-4 space-y-2 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <strong className="text-sm text-heading-gray">Version {submission.version}</strong>
                            <span className={`rounded-full px-2.5 py-0.5 font-semibold ${SUBMISSION_STATUS_BADGE[submission.status]}`}>
                              {submission.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                          <a
                            href={submission.repositoryUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="block truncate font-medium text-primary hover:underline"
                          >
                            {submission.repositoryUrl}
                          </a>
                          <div className="flex flex-wrap gap-2 text-[11px] text-on-surface-variant">
                            {submission.branchName && <span>Branch: {submission.branchName}</span>}
                            {submission.commitSha && (
                              <span className="font-mono">Commit: {submission.commitSha.slice(0, 7)}</span>
                            )}
                            <span>
                              {submission.repoVerificationStatus === 'VERIFIED'
                                ? 'GitHub Verified'
                                : 'URL Validated'}
                            </span>
                            {submission.authenticityStatus && submission.authenticityStatus !== 'NOT_CHECKED' && (
                              <span>
                                · Authenticity:{' '}
                                {submission.authenticityStatus === 'COMPLETED'
                                  ? 'Checked'
                                  : submission.authenticityStatus === 'FAILED'
                                    ? 'Check unavailable'
                                    : 'Checking…'}
                              </span>
                            )}
                          </div>
                          {submission.liveUrl && (
                            <a href={submission.liveUrl} target="_blank" rel="noreferrer" className="block truncate text-primary hover:underline">
                              Live: {submission.liveUrl}
                            </a>
                          )}
                          {submission.notes && <p className="text-body-gray whitespace-pre-wrap">{submission.notes}</p>}
                          {submission.decisionNote && (
                            <div className="rounded-xl bg-surface-container-low p-2.5 text-heading-gray">
                              <span className="font-semibold">Reviewer feedback: </span>
                              {submission.decisionNote}
                            </div>
                          )}
                          <p className="text-[11px] text-on-surface-variant">
                            Submitted {new Date(submission.submittedAt).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </aside>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
