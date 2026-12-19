import { useCallback, useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { Link } from 'react-router-dom';
import Header from '../../components/Header';
import type {
  AdminProject,
  AdminSubmissionRow,
  AiCodeReviewReport,
  AiReviewStatus,
  AiReviewVerdict,
  AuthenticityRiskLevel,
  AuthenticityStatus,
  PaginatedResponse,
  ProjectSubmissionStatus,
} from '../../types/project';
import type { AdminPath } from '../../types/admin';
import apiClient from '../../utils/auth';

const AI_STATUS_META: Record<AiReviewStatus, { label: string; badgeClass: string }> = {
  NOT_REQUIRED: { label: 'AI Review Off', badgeClass: 'bg-surface-container text-on-surface-variant' },
  SKIPPED_UNVERIFIED: { label: 'Skipped (Git Unverified)', badgeClass: 'bg-error-container/60 text-on-error-container' },
  QUEUED: { label: 'AI Queued', badgeClass: 'bg-info/15 text-info' },
  PROCESSING: { label: 'AI Analyzing…', badgeClass: 'bg-tertiary/15 text-tertiary' },
  COMPLETED: { label: 'AI Reviewed', badgeClass: 'bg-secondary-container text-on-secondary-container' },
  FAILED: { label: 'AI Review Failed', badgeClass: 'bg-error-container text-on-error-container' },
};

const AI_VERDICT_META: Record<AiReviewVerdict, { label: string; badgeClass: string }> = {
  LOOKS_CLEAR: { label: 'Looks Clear', badgeClass: 'bg-secondary-container text-on-secondary-container' },
  NEEDS_ATTENTION: { label: 'Needs Attention', badgeClass: 'bg-tertiary/15 text-tertiary' },
  INCOMPLETE: { label: 'Incomplete', badgeClass: 'bg-error-container text-on-error-container' },
};

const RUBRIC_STATUS_BADGE: Record<'MET' | 'PARTIALLY_MET' | 'NOT_MET' | 'UNABLE_TO_VERIFY', string> = {
  MET: 'bg-secondary-container text-on-secondary-container',
  PARTIALLY_MET: 'bg-tertiary/15 text-tertiary',
  NOT_MET: 'bg-error-container text-on-error-container',
  UNABLE_TO_VERIFY: 'bg-surface-container text-on-surface-variant',
};

const SEVERITY_BADGE: Record<'HIGH' | 'MEDIUM' | 'LOW', string> = {
  HIGH: 'bg-error-container text-on-error-container',
  MEDIUM: 'bg-tertiary/15 text-tertiary',
  LOW: 'bg-surface-container text-on-surface-variant',
};

const AUTHENTICITY_RISK_META: Record<AuthenticityRiskLevel, { label: string; badgeClass: string }> = {
  LOW: { label: 'Low Risk', badgeClass: 'bg-secondary-container text-on-secondary-container' },
  MEDIUM: { label: 'Medium Risk', badgeClass: 'bg-tertiary/15 text-tertiary' },
  HIGH: { label: 'High Risk', badgeClass: 'bg-error-container text-on-error-container' },
};

const AUTHENTICITY_STATUS_META: Record<AuthenticityStatus, { label: string; badgeClass: string }> = {
  NOT_CHECKED: { label: 'Authenticity Not Checked', badgeClass: 'bg-surface-container text-on-surface-variant' },
  QUEUED: { label: 'Authenticity Queued', badgeClass: 'bg-info/15 text-info' },
  PROCESSING: { label: 'Checking Repo…', badgeClass: 'bg-tertiary/15 text-tertiary' },
  COMPLETED: { label: 'Authenticity Checked', badgeClass: 'bg-secondary-container text-on-secondary-container' },
  FAILED: { label: 'Authenticity Failed', badgeClass: 'bg-error-container text-on-error-container' },
};

const AUTHENTICITY_FLAG_BADGE: Record<'INFO' | 'WARN' | 'HIGH', string> = {
  INFO: 'bg-surface-container text-on-surface-variant',
  WARN: 'bg-tertiary/15 text-tertiary',
  HIGH: 'bg-error-container text-on-error-container',
};

const formatAiSuggestionsDraft = (report: AiCodeReviewReport): string => {
  const lines: string[] = [];
  if (report.summary) {
    lines.push(report.summary.trim());
  }
  if (report.improvementSuggestions.length > 0) {
    lines.push('');
    lines.push('Suggested improvements:');
    for (const item of report.improvementSuggestions) {
      const location = item.filePath ? ` (${item.filePath})` : '';
      lines.push(`- [${item.severity}] ${item.title}${location}: ${item.detail}`);
    }
  }
  if (report.securityAndQualityFlags.length > 0) {
    lines.push('');
    lines.push('Quality & security checks:');
    for (const flag of report.securityAndQualityFlags) {
      lines.push(`- ${flag}`);
    }
  }
  return lines.join('\n').trim().slice(0, 4800);
};

export default function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState<AdminSubmissionRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<'' | ProjectSubmissionStatus>('');
  const [aiReviewFilter, setAiReviewFilter] = useState<'' | AiReviewStatus>('');
  const [authenticityRiskFilter, setAuthenticityRiskFilter] = useState<'' | AuthenticityRiskLevel>('');
  const [projectFilter, setProjectFilter] = useState('');
  const [pathFilter, setPathFilter] = useState('');
  const [projects, setProjects] = useState<Array<{ id: string; title: string }>>([]);
  const [paths, setPaths] = useState<Array<{ id: string; title: string }>>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [retryingAiId, setRetryingAiId] = useState<string | null>(null);
  const [retryingAuthId, setRetryingAuthId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([
      apiClient.get<PaginatedResponse<AdminProject>>('/admin/projects', { params: { limit: 100 } }),
      apiClient.get<AdminPath[]>('/admin/paths'),
    ])
      .then(([projectsResponse, pathsResponse]) => {
        if (!active) return;
        setProjects(projectsResponse.data.items.map((item) => ({ id: item.id, title: item.title })));
        setPaths(pathsResponse.data.map((item) => ({ id: item.id, title: item.title })));
      })
      .catch(() => {
        // Non-blocking: submission list still works if filter metadata fails to load.
      });
    return () => { active = false; };
  }, []);

  const fetchSubmissions = useCallback(async (showSpinner = false) => {
    if (showSpinner) setIsLoading(true);
    try {
      const { data } = await apiClient.get<PaginatedResponse<AdminSubmissionRow>>('/admin/projects/submissions', {
        params: {
          page,
          ...(statusFilter ? { status: statusFilter } : {}),
          ...(aiReviewFilter ? { aiReviewStatus: aiReviewFilter } : {}),
          ...(authenticityRiskFilter ? { authenticityRiskLevel: authenticityRiskFilter } : {}),
          ...(projectFilter ? { projectId: projectFilter } : {}),
          ...(pathFilter ? { pathId: pathFilter } : {}),
        },
      });
      setSubmissions(data.items);
      setTotalPages(Math.max(1, data.pagination.totalPages));
      setTotal(data.pagination.total);
      setError(null);
    } catch (requestError: unknown) {
      setError(isAxiosError(requestError)
        ? requestError.response?.data?.message ?? 'Could not load project submissions.'
        : 'Could not load project submissions.');
    } finally {
      if (showSpinner) setIsLoading(false);
    }
  }, [aiReviewFilter, authenticityRiskFilter, page, pathFilter, projectFilter, statusFilter]);

  useEffect(() => {
    let active = true;
    void apiClient.get<PaginatedResponse<AdminSubmissionRow>>('/admin/projects/submissions', {
      params: {
        page,
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(aiReviewFilter ? { aiReviewStatus: aiReviewFilter } : {}),
        ...(authenticityRiskFilter ? { authenticityRiskLevel: authenticityRiskFilter } : {}),
        ...(projectFilter ? { projectId: projectFilter } : {}),
        ...(pathFilter ? { pathId: pathFilter } : {}),
      },
    })
      .then(({ data }) => {
        if (!active) return;
        setSubmissions(data.items);
        setTotalPages(Math.max(1, data.pagination.totalPages));
        setTotal(data.pagination.total);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(isAxiosError(requestError)
          ? requestError.response?.data?.message ?? 'Could not load project submissions.'
          : 'Could not load project submissions.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [aiReviewFilter, authenticityRiskFilter, page, pathFilter, projectFilter, statusFilter]);

  useEffect(() => {
    const hasActiveJob = submissions.some(
      (item) =>
        item.aiReviewStatus === 'QUEUED'
        || item.aiReviewStatus === 'PROCESSING'
        || item.authenticityStatus === 'QUEUED'
        || item.authenticityStatus === 'PROCESSING',
    );
    if (!hasActiveJob) return;

    const timer = window.setInterval(() => {
      void fetchSubmissions(false);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [fetchSubmissions, submissions]);

  const submitReview = async (submissionId: string, decision: 'UNDER_REVIEW' | 'CHANGES_REQUESTED' | 'APPROVED') => {
    setBusyId(submissionId);
    setError(null);
    try {
      await apiClient.patch(`/admin/projects/submissions/${submissionId}/review`, {
        status: decision,
        decisionNote: (notesById[submissionId] ?? '').trim() || undefined,
      });
      await fetchSubmissions(false);
    } catch (requestError: unknown) {
      setError(isAxiosError(requestError)
        ? requestError.response?.data?.message ?? 'Could not record review decision.'
        : 'Could not record review decision.');
    } finally {
      setBusyId(null);
    }
  };

  const retryAiReview = async (submissionId: string) => {
    setRetryingAiId(submissionId);
    setError(null);
    try {
      await apiClient.post(`/admin/projects/submissions/${submissionId}/ai-review/retry`);
      await fetchSubmissions(false);
    } catch (requestError: unknown) {
      setError(isAxiosError(requestError)
        ? requestError.response?.data?.message ?? 'Could not queue AI code review.'
        : 'Could not queue AI code review.');
    } finally {
      setRetryingAiId(null);
    }
  };

  const retryAuthenticityCheck = async (submissionId: string) => {
    setRetryingAuthId(submissionId);
    setError(null);
    try {
      await apiClient.post(`/admin/projects/submissions/${submissionId}/authenticity/retry`);
      await fetchSubmissions(false);
    } catch (requestError: unknown) {
      setError(isAxiosError(requestError)
        ? requestError.response?.data?.message ?? 'Could not queue repo authenticity check.'
        : 'Could not queue repo authenticity check.');
    } finally {
      setRetryingAuthId(null);
    }
  };

  const applyAiDraftToNote = (submissionId: string, report: AiCodeReviewReport) => {
    const draft = formatAiSuggestionsDraft(report);
    setNotesById((current) => {
      const existing = (current[submissionId] ?? '').trim();
      const combined = existing ? `${existing}\n\n${draft}` : draft;
      return { ...current, [submissionId]: combined.slice(0, 5000) };
    });
  };

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl p-6 pt-24 pb-20 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/admin" className="text-sm font-semibold text-primary hover:underline">← Admin Dashboard</Link>
            <h1 className="mt-1 font-headline-h2 text-headline-h2 text-heading-gray">Project Submissions</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={pathFilter}
              onChange={(event) => {
                setPage(1);
                setPathFilter(event.target.value);
              }}
              className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
            >
              <option value="">All learning paths</option>
              {paths.map((path) => (
                <option key={path.id} value={path.id}>{path.title}</option>
              ))}
            </select>
            <select
              value={projectFilter}
              onChange={(event) => {
                setPage(1);
                setProjectFilter(event.target.value);
              }}
              className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
            >
              <option value="">All projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>{project.title}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(event) => {
                setPage(1);
                setStatusFilter(event.target.value as '' | ProjectSubmissionStatus);
              }}
              className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
            >
              <option value="">All submission statuses</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="RESUBMITTED">Resubmitted</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="CHANGES_REQUESTED">Changes Requested</option>
              <option value="APPROVED">Approved</option>
            </select>
            <select
              value={aiReviewFilter}
              onChange={(event) => {
                setPage(1);
                setAiReviewFilter(event.target.value as '' | AiReviewStatus);
              }}
              className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
            >
              <option value="">All AI review statuses</option>
              <option value="COMPLETED">AI Reviewed</option>
              <option value="QUEUED">AI Queued</option>
              <option value="PROCESSING">AI Analyzing</option>
              <option value="FAILED">AI Review Failed</option>
              <option value="SKIPPED_UNVERIFIED">Skipped (Git Unverified)</option>
              <option value="NOT_REQUIRED">AI Review Off</option>
            </select>
            <select
              value={authenticityRiskFilter}
              onChange={(event) => {
                setPage(1);
                setAuthenticityRiskFilter(event.target.value as '' | AuthenticityRiskLevel);
              }}
              className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
            >
              <option value="">All authenticity risk levels</option>
              <option value="HIGH">High Risk</option>
              <option value="MEDIUM">Medium Risk</option>
              <option value="LOW">Low Risk</option>
            </select>
          </div>
        </div>

        {error && <div className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">{error}</div>}

        {isLoading ? (
          <div className="py-12 text-center text-body-gray">Loading submissions...</div>
        ) : submissions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-outline-variant p-10 text-center text-body-gray">
            No project submissions match the selected filter.
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map((item) => {
              const aiStatusMeta = AI_STATUS_META[item.aiReviewStatus];
              const aiVerdictMeta = item.aiReviewVerdict ? AI_VERDICT_META[item.aiReviewVerdict] : null;
              const aiReport = item.aiReviewJson;
              const authStatusMeta = AUTHENTICITY_STATUS_META[item.authenticityStatus ?? 'NOT_CHECKED'];
              const authRiskMeta = item.authenticityRiskLevel ? AUTHENTICITY_RISK_META[item.authenticityRiskLevel] : null;
              const authReport = item.authenticityReportJson;
              const canRetryAuth =
                item.isLatest
                && item.status !== 'APPROVED'
                && item.repoVerificationStatus === 'VERIFIED'
                && Boolean(item.commitSha)
                && item.authenticityStatus !== 'QUEUED'
                && item.authenticityStatus !== 'PROCESSING';
              const canRetryAi =
                item.isLatest
                && item.status !== 'APPROVED'
                && item.project.isAiReviewPilot
                && item.repoVerificationStatus === 'VERIFIED'
                && Boolean(item.commitSha)
                && item.aiReviewStatus !== 'QUEUED'
                && item.aiReviewStatus !== 'PROCESSING';
              const commitTreeUrl = item.commitSha ? `${item.repositoryUrl}/tree/${item.commitSha}` : null;

              return (
                <article key={item.id} className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                          {item.project.stage.replace('_', '-')}
                        </span>
                        <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-xs font-semibold text-heading-gray">
                          v{item.version} · {item.status.replace(/_/g, ' ')}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${aiStatusMeta.badgeClass}`}>
                          {aiStatusMeta.label}
                        </span>
                        {aiVerdictMeta && (
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${aiVerdictMeta.badgeClass}`}>
                            AI Verdict: {aiVerdictMeta.label}
                          </span>
                        )}
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${authRiskMeta ? authRiskMeta.badgeClass : authStatusMeta.badgeClass}`}>
                          {authRiskMeta ? `Repo: ${authRiskMeta.label}` : authStatusMeta.label}
                        </span>
                        {!item.isLatest && (
                          <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-xs text-on-surface-variant">
                            Superseded version
                          </span>
                        )}
                      </div>
                      <h2 className="text-lg font-bold text-heading-gray">{item.project.title}</h2>
                      <p className="text-sm text-body-gray">
                        Student: <strong>{item.student.name}</strong> ({item.student.email}) · Path: {item.path.title}
                      </p>
                    </div>
                    <time className="text-xs text-on-surface-variant">{new Date(item.submittedAt).toLocaleString()}</time>
                  </div>

                  <div className="rounded-xl bg-surface-container-low p-3 text-xs space-y-1.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <a href={item.repositoryUrl} target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">
                        {item.repositoryUrl}
                      </a>
                      {commitTreeUrl && (
                        <a
                          href={commitTreeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-md border border-outline-variant bg-surface px-2 py-0.5 font-mono text-[11px] font-semibold text-heading-gray hover:border-primary hover:text-primary"
                        >
                          Open verified commit ({item.commitSha!.slice(0, 7)})
                        </a>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-3 text-on-surface-variant">
                      {item.branchName && <span>Branch: {item.branchName}</span>}
                      {item.commitSha && <span className="font-mono">Commit: {item.commitSha}</span>}
                      <span>Verification: {item.repoVerificationStatus}</span>
                      {item.submittedGitHubLogin && <span>Verified GitHub: @{item.submittedGitHubLogin}</span>}
                    </div>
                    {item.liveUrl && (
                      <a href={item.liveUrl} target="_blank" rel="noreferrer" className="block text-primary hover:underline">
                        Live Demo: {item.liveUrl}
                      </a>
                    )}
                    {item.notes && <p className="pt-1 text-heading-gray whitespace-pre-wrap">Notes: {item.notes}</p>}
                    {item.decisionNote && <p className="pt-1 text-body-gray">Previous review note: {item.decisionNote}</p>}
                  </div>

                  <section className="rounded-xl border border-outline-variant bg-surface-container-low/50 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-heading-gray">Repo Authenticity & Provenance</h3>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${authStatusMeta.badgeClass}`}>
                          {authStatusMeta.label}
                        </span>
                        {authRiskMeta && authReport && (
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${authRiskMeta.badgeClass}`}>
                            {authRiskMeta.label} ({authReport.riskScore}/100)
                          </span>
                        )}
                      </div>
                      {canRetryAuth && (
                        <button
                          type="button"
                          disabled={retryingAuthId === item.id}
                          onClick={() => void retryAuthenticityCheck(item.id)}
                          className="rounded-lg border border-outline-variant bg-surface px-3 py-1 text-xs font-semibold text-heading-gray hover:bg-surface-container disabled:opacity-50"
                        >
                          {retryingAuthId === item.id
                            ? 'Queuing…'
                            : item.authenticityStatus === 'FAILED'
                              ? 'Retry Authenticity Check'
                              : 'Re-run Authenticity Check'}
                        </button>
                      )}
                    </div>

                    {(item.authenticityStatus === 'QUEUED' || item.authenticityStatus === 'PROCESSING') && (
                      <p className="text-xs text-body-gray">
                        Repository provenance analysis is {item.authenticityStatus === 'QUEUED' ? 'queued' : 'running'}.
                      </p>
                    )}

                    {item.authenticityStatus === 'FAILED' && (
                      <div className="rounded-lg bg-error-container/60 p-3 text-xs text-on-error-container">
                        <strong>Authenticity check error:</strong> {item.authenticityError ?? 'Unknown failure.'}
                      </div>
                    )}

                    {item.authenticityStatus === 'COMPLETED' && authReport && (
                      <div className="space-y-3 text-xs">
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-full bg-surface px-2.5 py-1 font-medium text-heading-gray border border-outline-variant">
                            Owner: @{authReport.signals.ownership.repoOwner}{' '}
                            {authReport.signals.ownership.ownerMatchesVerifiedUser ? '(Verified Match)' : '(Mismatch)'}
                          </span>
                          <span className="rounded-full bg-surface px-2.5 py-1 font-medium text-heading-gray border border-outline-variant">
                            Fork:{' '}
                            {authReport.signals.fork.untouchedFork
                              ? 'Untouched Fork'
                              : authReport.signals.fork.isFork
                                ? `Yes (${authReport.signals.fork.aheadBy ?? '?'} ahead)`
                                : 'No'}
                          </span>
                          <span className="rounded-full bg-surface px-2.5 py-1 font-medium text-heading-gray border border-outline-variant">
                            Owner Commits: {authReport.signals.commits.ownerCommitCount}/{authReport.signals.commits.totalInspected}{' '}
                            ({Math.round(authReport.signals.commits.ownerCommitRatio * 100)}%)
                            {authReport.signals.commits.cappedAt30 ? ' · capped at 30' : ''}
                          </span>
                          {authReport.signals.commits.largestCommitAdditions !== null && (
                            <span className="rounded-full bg-surface px-2.5 py-1 font-medium text-heading-gray border border-outline-variant">
                              Largest Commit: +{authReport.signals.commits.largestCommitAdditions} lines / {authReport.signals.commits.largestCommitFiles ?? 0} files
                            </span>
                          )}
                          {authReport.signals.commits.commitSpanHours !== null && (
                            <span className="rounded-full bg-surface px-2.5 py-1 font-medium text-heading-gray border border-outline-variant">
                              Commit Span: {authReport.signals.commits.commitSpanHours}h
                            </span>
                          )}
                          {authReport.signals.timeline.createdBeforeUnlockDays !== null && (
                            <span className="rounded-full bg-surface px-2.5 py-1 font-medium text-heading-gray border border-outline-variant">
                              Created {authReport.signals.timeline.createdBeforeUnlockDays}d before unlock
                            </span>
                          )}
                        </div>

                        {authReport.flags.length > 0 ? (
                          <ul className="space-y-1.5">
                            {authReport.flags.map((flag) => (
                              <li key={flag.code} className="rounded-lg border border-outline-variant bg-surface p-2.5 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${AUTHENTICITY_FLAG_BADGE[flag.severity]}`}>
                                    {flag.severity}
                                  </span>
                                  <strong className="text-heading-gray">{flag.title}</strong>
                                </div>
                                <p className="text-body-gray">{flag.detail}</p>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-body-gray">No suspicious provenance flags detected.</p>
                        )}

                        {(authReport.signals.commits.externalAuthors.length > 0 || authReport.signals.identityArtifacts.suspiciousMatches.length > 0) && (
                          <details className="rounded-lg border border-outline-variant bg-surface p-3">
                            <summary className="cursor-pointer font-semibold text-heading-gray">
                              Author & Identity Artifact Details
                            </summary>
                            <div className="mt-2 space-y-2 text-body-gray">
                              {authReport.signals.commits.externalAuthors.length > 0 && (
                                <div>
                                  <strong className="block text-heading-gray">External Commit Authors:</strong>
                                  <ul className="mt-1 list-disc pl-4 space-y-0.5">
                                    {authReport.signals.commits.externalAuthors.map((author, idx) => (
                                      <li key={idx}>
                                        {author.login ? `@${author.login}` : author.name ?? 'Unknown'}{' '}
                                        {author.email ? `<${author.email}>` : ''} · {author.count} commit(s)
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {authReport.signals.identityArtifacts.suspiciousMatches.length > 0 && (
                                <div>
                                  <strong className="block text-heading-gray">Leftover Identity Artifacts:</strong>
                                  <ul className="mt-1 list-disc pl-4 space-y-0.5">
                                    {authReport.signals.identityArtifacts.suspiciousMatches.map((match, idx) => (
                                      <li key={idx}>
                                        <code className="font-mono">{match.file}</code> ({match.field}): {match.foundValue} — {match.reason}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </details>
                        )}
                      </div>
                    )}
                  </section>

                  {(item.aiReviewStatus !== 'NOT_REQUIRED' || item.project.isAiReviewPilot) && (
                    <section className="rounded-xl border border-outline-variant bg-surface-container-low/60 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-heading-gray">AI Code Review Assistant (Admin Cross-Check)</h3>
                          <span className="rounded-full bg-surface-container px-2 py-0.5 text-[11px] font-medium text-on-surface-variant">
                            Tests: {(aiReport?.metadata.requiredChecks?.automatedTests ?? item.project.requiresAutomatedTests) ? 'Required' : 'Optional'}
                          </span>
                          <span className="rounded-full bg-surface-container px-2 py-0.5 text-[11px] font-medium text-on-surface-variant">
                            CI: {(aiReport?.metadata.requiredChecks?.gitHubActionsCi ?? item.project.requiresGitHubActionsEvidence) ? 'Required' : 'Optional'}
                          </span>
                          {aiReport?.metadata && (
                            <span className="text-[11px] text-on-surface-variant">
                              {aiReport.metadata.model} · {aiReport.metadata.inspectedFiles.length}/{aiReport.metadata.reviewableFilesCount} files · {aiReport.metadata.analysisMode.replace('_', '-')}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {aiReport && item.isLatest && item.status !== 'APPROVED' && (
                            <button
                              type="button"
                              onClick={() => applyAiDraftToNote(item.id, aiReport)}
                              className="rounded-lg border border-primary/40 bg-surface px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/10"
                            >
                              Use AI Suggestions in Feedback
                            </button>
                          )}
                          {canRetryAi && (
                            <button
                              type="button"
                              disabled={retryingAiId === item.id}
                              onClick={() => void retryAiReview(item.id)}
                              className="rounded-lg border border-outline-variant bg-surface px-3 py-1 text-xs font-semibold text-heading-gray hover:bg-surface-container disabled:opacity-50"
                            >
                              {retryingAiId === item.id ? 'Queuing…' : item.aiReviewStatus === 'FAILED' ? 'Retry AI Review' : 'Re-run AI Review'}
                            </button>
                          )}
                        </div>
                      </div>

                      {(item.aiReviewStatus === 'QUEUED' || item.aiReviewStatus === 'PROCESSING') && (
                        <p className="text-xs text-body-gray">
                          LangGraph code review is {item.aiReviewStatus === 'QUEUED' ? 'queued' : 'currently analyzing the verified commit snapshot'}. This page refreshes automatically.
                        </p>
                      )}

                      {item.aiReviewStatus === 'SKIPPED_UNVERIFIED' && (
                        <p className="text-xs text-body-gray">
                          AI review was skipped because GitHub verification returned <code className="font-mono">UNVERIFIED_UNAVAILABLE</code> at submit time. Please inspect the repository link directly.
                        </p>
                      )}

                      {item.aiReviewStatus === 'FAILED' && (
                        <div className="rounded-lg bg-error-container/60 p-3 text-xs text-on-error-container">
                          <strong>AI review error:</strong> {item.aiReviewError ?? 'Unknown failure.'}
                        </div>
                      )}

                      {item.aiReviewStatus === 'COMPLETED' && aiReport && (
                        <div className="space-y-3 text-xs">
                          <p className="text-sm leading-5 text-heading-gray">{aiReport.summary}</p>

                          {aiReport.previousFeedbackStatus !== 'NOT_APPLICABLE' && (
                            <div className="rounded-lg border border-outline-variant bg-surface p-3 space-y-1">
                              <span className="font-semibold text-heading-gray">
                                Prior Feedback Check: {aiReport.previousFeedbackStatus.replace(/_/g, ' ')}
                              </span>
                              {aiReport.previousFeedbackSummary && (
                                <p className="text-body-gray">{aiReport.previousFeedbackSummary}</p>
                              )}
                            </div>
                          )}

                          {aiReport.metadata.ciEvidence && (
                            <div className="rounded-lg border border-outline-variant bg-surface p-2.5 text-body-gray">
                              <strong className="text-heading-gray">GitHub Actions CI: </strong>
                              {aiReport.metadata.ciEvidence.checked
                                ? `${aiReport.metadata.ciEvidence.totalRuns} run(s) on commit · ${aiReport.metadata.ciEvidence.hasSuccessfulRun ? 'Passing run found' : 'No passing run found'}`
                                : aiReport.metadata.ciEvidence.warning ?? 'Unavailable'}
                            </div>
                          )}

                          {aiReport.rubricEvaluations.length > 0 && (
                            <details open className="rounded-lg border border-outline-variant bg-surface p-3">
                              <summary className="cursor-pointer font-semibold text-heading-gray">
                                Rubric Cross-Check ({aiReport.rubricEvaluations.length} criteria)
                              </summary>
                              <div className="mt-2.5 divide-y divide-outline-variant">
                                {aiReport.rubricEvaluations.map((rubric) => (
                                  <div key={rubric.criterionKey} className="py-2 first:pt-0 last:pb-0 space-y-1">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <strong className="text-heading-gray">{rubric.criterionTitle}</strong>
                                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${RUBRIC_STATUS_BADGE[rubric.status]}`}>
                                        {rubric.status.replace(/_/g, ' ')}
                                      </span>
                                    </div>
                                    <p className="text-body-gray">{rubric.rationale}</p>
                                    {rubric.evidencePaths.length > 0 && (
                                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                                        {rubric.evidencePaths.map((filePath) => (
                                          <a
                                            key={filePath}
                                            href={item.commitSha ? `${item.repositoryUrl}/blob/${item.commitSha}/${filePath}` : item.repositoryUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="rounded bg-surface-container px-1.5 py-0.5 font-mono text-[11px] text-primary hover:underline"
                                          >
                                            {filePath}
                                          </a>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </details>
                          )}

                          {aiReport.improvementSuggestions.length > 0 && (
                            <details open className="rounded-lg border border-outline-variant bg-surface p-3">
                              <summary className="cursor-pointer font-semibold text-heading-gray">
                                Improvement Suggestions ({aiReport.improvementSuggestions.length})
                              </summary>
                              <ul className="mt-2.5 space-y-2">
                                {aiReport.improvementSuggestions.map((suggestion, index) => (
                                  <li key={`${suggestion.title}-${index}`} className="rounded-lg bg-surface-container-low p-2.5 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${SEVERITY_BADGE[suggestion.severity]}`}>
                                        {suggestion.severity}
                                      </span>
                                      <span className="text-[10px] font-semibold uppercase text-on-surface-variant">
                                        {suggestion.category.replace(/_/g, ' ')}
                                      </span>
                                      <strong className="text-heading-gray">{suggestion.title}</strong>
                                    </div>
                                    <p className="text-body-gray">{suggestion.detail}</p>
                                    {suggestion.filePath && (
                                      <a
                                        href={item.commitSha ? `${item.repositoryUrl}/blob/${item.commitSha}/${suggestion.filePath}` : item.repositoryUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-block font-mono text-[11px] text-primary hover:underline"
                                      >
                                        {suggestion.filePath}
                                      </a>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </details>
                          )}

                          {aiReport.strengths.length > 0 && (
                            <details className="rounded-lg border border-outline-variant bg-surface p-3">
                              <summary className="cursor-pointer font-semibold text-heading-gray">
                                Strengths ({aiReport.strengths.length})
                              </summary>
                              <ul className="mt-2 list-disc space-y-1 pl-4 text-body-gray">
                                {aiReport.strengths.map((strength, idx) => (
                                  <li key={idx}>{strength}</li>
                                ))}
                              </ul>
                            </details>
                          )}

                          {aiReport.securityAndQualityFlags.length > 0 && (
                            <div className="rounded-lg border border-error/30 bg-error-container/30 p-3 space-y-1">
                              <strong className="text-on-error-container">Security & Quality Flags</strong>
                              <ul className="list-disc space-y-1 pl-4 text-on-error-container">
                                {aiReport.securityAndQualityFlags.map((flag, idx) => (
                                  <li key={idx}>{flag}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {(aiReport.metadata.warnings.length > 0 || aiReport.metadata.inspectedFiles.length > 0) && (
                            <details className="text-[11px] text-on-surface-variant">
                              <summary className="cursor-pointer hover:text-heading-gray">
                                Inspection coverage ({aiReport.metadata.inspectedFiles.length} files read)
                                {aiReport.metadata.warnings.length ? ` · ${aiReport.metadata.warnings.length} notice(s)` : ''}
                              </summary>
                              <div className="mt-2 space-y-2 rounded-lg bg-surface p-2.5">
                                {aiReport.metadata.warnings.map((warning, idx) => (
                                  <p key={idx} className="text-body-gray">• {warning}</p>
                                ))}
                                <div className="flex flex-wrap gap-1.5">
                                  {aiReport.metadata.inspectedFiles.map((file) => (
                                    <span key={file.path} className="rounded bg-surface-container px-1.5 py-0.5 font-mono">
                                      {file.path}{file.truncated ? ' (truncated)' : ''}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </details>
                          )}
                        </div>
                      )}
                    </section>
                  )}

                  {item.isLatest && item.status !== 'APPROVED' && (
                    <div className="space-y-3 border-t border-outline-variant pt-4">
                      <textarea
                        rows={3}
                        value={notesById[item.id] ?? ''}
                        onChange={(event) => setNotesById((current) => ({ ...current, [item.id]: event.target.value }))}
                        placeholder="Reviewer feedback (cross-check AI findings, add improvement suggestions, required when requesting changes)..."
                        className="block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
                      />
                      {(item.aiReviewStatus === 'QUEUED' || item.aiReviewStatus === 'PROCESSING') && (
                        <p className="text-xs text-on-surface-variant">
                          AI code review is still running. You can wait for its results to cross-check or submit your manual review anytime.
                        </p>
                      )}
                      <div className="flex flex-wrap gap-3">
                        {item.status !== 'UNDER_REVIEW' && (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => void submitReview(item.id, 'UNDER_REVIEW')}
                            className="rounded-lg border border-outline-variant px-4 py-2 text-xs font-semibold text-heading-gray hover:bg-surface-container-low disabled:opacity-50"
                          >
                            Mark Under Review
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void submitReview(item.id, 'CHANGES_REQUESTED')}
                          className="rounded-lg border border-error px-4 py-2 text-xs font-semibold text-error hover:bg-error-container/40 disabled:opacity-50"
                        >
                          Request Changes
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => void submitReview(item.id, 'APPROVED')}
                          className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary hover:bg-primary-container disabled:opacity-50"
                        >
                          Approve Project
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
            {totalPages > 1 && (
              <div className="flex items-center justify-between rounded-2xl border border-outline-variant bg-surface-container-lowest px-5 py-3 text-sm text-body-gray">
                <span>
                  Page {page} of {totalPages} ({total} total)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className="rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                    className="rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </>
  );
}
