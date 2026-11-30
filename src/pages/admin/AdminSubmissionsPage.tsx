import { useCallback, useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { Link } from 'react-router-dom';
import Header from '../../components/Header';
import type { AdminSubmissionRow, ProjectSubmissionStatus } from '../../types/project';
import apiClient from '../../utils/auth';

export default function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState<AdminSubmissionRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<'' | ProjectSubmissionStatus>('');
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSubmissions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await apiClient.get<AdminSubmissionRow[]>('/admin/projects/submissions', {
        params: statusFilter ? { status: statusFilter } : undefined,
      });
      setSubmissions(data);
    } catch (requestError: unknown) {
      setError(isAxiosError(requestError)
        ? requestError.response?.data?.message ?? 'Could not load project submissions.'
        : 'Could not load project submissions.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    let active = true;
    void apiClient.get<AdminSubmissionRow[]>('/admin/projects/submissions', {
      params: statusFilter ? { status: statusFilter } : undefined,
    })
      .then(({ data }) => {
        if (!active) return;
        setSubmissions(data);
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
  }, [statusFilter]);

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
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as '' | ProjectSubmissionStatus)}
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
          </div>
        )}
      </main>
    </>
  );
}
