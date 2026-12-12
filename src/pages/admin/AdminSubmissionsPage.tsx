import { useCallback, useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { Link } from 'react-router-dom';
import Header from '../../components/Header';
import type { AdminProject, AdminSubmissionRow, PaginatedResponse, ProjectSubmissionStatus } from '../../types/project';
import type { AdminPath } from '../../types/admin';
import apiClient from '../../utils/auth';

export default function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState<AdminSubmissionRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<'' | ProjectSubmissionStatus>('');
  const [projectFilter, setProjectFilter] = useState('');
  const [pathFilter, setPathFilter] = useState('');
  const [projects, setProjects] = useState<Array<{ id: string; title: string }>>([]);
  const [paths, setPaths] = useState<Array<{ id: string; title: string }>>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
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

  const loadSubmissions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await apiClient.get<PaginatedResponse<AdminSubmissionRow>>('/admin/projects/submissions', {
        params: {
          page,
          ...(statusFilter ? { status: statusFilter } : {}),
          ...(projectFilter ? { projectId: projectFilter } : {}),
          ...(pathFilter ? { pathId: pathFilter } : {}),
        },
      });
      setSubmissions(data.items);
      setTotalPages(Math.max(1, data.pagination.totalPages));
      setTotal(data.pagination.total);
    } catch (requestError: unknown) {
      setError(isAxiosError(requestError)
        ? requestError.response?.data?.message ?? 'Could not load project submissions.'
        : 'Could not load project submissions.');
    } finally {
      setIsLoading(false);
    }
  }, [page, pathFilter, projectFilter, statusFilter]);

  useEffect(() => {
    let active = true;
    void apiClient.get<PaginatedResponse<AdminSubmissionRow>>('/admin/projects/submissions', {
      params: {
        page,
        ...(statusFilter ? { status: statusFilter } : {}),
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
  }, [page, pathFilter, projectFilter, statusFilter]);

  const submitReview = async (submissionId: string, decision: 'UNDER_REVIEW' | 'CHANGES_REQUESTED' | 'APPROVED') => {
    setBusyId(submissionId);
    setError(null);
    try {
      await apiClient.patch(`/admin/projects/submissions/${submissionId}/review`, {
        status: decision,
        decisionNote: (notesById[submissionId] ?? '').trim() || undefined,
      });
      await loadSubmissions();
    } catch (requestError: unknown) {
      setError(isAxiosError(requestError)
        ? requestError.response?.data?.message ?? 'Could not record review decision.'
        : 'Could not record review decision.');
    } finally {
      setBusyId(null);
    }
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
            {submissions.map((item) => (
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
                      {!item.isLatest && (
                        <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-xs text-on-surface-variant">
                          Superseded version
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-heading-gray">{item.project.title}</h2>
                    <p className="text-sm text-body-gray">
                      Student: <strong>{item.student.name}</strong> ({item.student.email}) · Path: {item.pathProject.path.title}
                      {item.pathProject.node ? ` · Node: ${item.pathProject.node.title}` : ''}
                    </p>
                  </div>
                  <time className="text-xs text-on-surface-variant">{new Date(item.submittedAt).toLocaleString()}</time>
                </div>

                <div className="rounded-xl bg-surface-container-low p-3 text-xs space-y-1">
                  <a href={item.repositoryUrl} target="_blank" rel="noreferrer" className="font-semibold text-primary hover:underline">
                    {item.repositoryUrl}
                  </a>
                  <div className="flex flex-wrap gap-3 text-on-surface-variant">
                    {item.branchName && <span>Branch: {item.branchName}</span>}
                    {item.commitSha && <span className="font-mono">Commit: {item.commitSha}</span>}
                    <span>Verification: {item.repoVerificationStatus}</span>
                  </div>
                  {item.liveUrl && (
                    <a href={item.liveUrl} target="_blank" rel="noreferrer" className="block text-primary hover:underline">
                      Live Demo: {item.liveUrl}
                    </a>
                  )}
                  {item.notes && <p className="pt-1 text-heading-gray whitespace-pre-wrap">Notes: {item.notes}</p>}
                  {item.decisionNote && <p className="pt-1 text-body-gray">Previous review note: {item.decisionNote}</p>}
                </div>

                {item.isLatest && item.status !== 'APPROVED' && (
                  <div className="space-y-3 border-t border-outline-variant pt-4">
                    <textarea
                      rows={2}
                      value={notesById[item.id] ?? ''}
                      onChange={(event) => setNotesById((current) => ({ ...current, [item.id]: event.target.value }))}
                      placeholder="Reviewer feedback (required when requesting changes, optional when approving)..."
                      className="block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
                    />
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
            ))}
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
