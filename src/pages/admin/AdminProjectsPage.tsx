import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { Link } from 'react-router-dom';
import Header from '../../components/Header';
import { STAGE_LABELS, type AdminProject, type PaginatedResponse, type ProjectStage, type ProjectStatus } from '../../types/project';
import type { AdminRoleOption } from '../../types/admin';
import apiClient from '../../utils/auth';

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [roles, setRoles] = useState<AdminRoleOption[]>([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [stageFilter, setStageFilter] = useState<'' | ProjectStage>('');
  const [statusFilter, setStatusFilter] = useState<'' | ProjectStatus>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiClient.get<AdminRoleOption[]>('/admin/roles')
      .then(({ data }) => setRoles(data))
      .catch(() => {
        // Non-blocking: list still works without role filter options.
      });
  }, []);

  useEffect(() => {
    let active = true;
    void apiClient.get<PaginatedResponse<AdminProject>>('/admin/projects', {
      params: {
        page,
        ...(roleFilter ? { roleId: roleFilter } : {}),
        ...(stageFilter ? { stage: stageFilter } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      },
    })
      .then(({ data }) => {
        if (!active) return;
        setProjects(data.items);
        setTotalPages(Math.max(1, data.pagination.totalPages));
        setTotal(data.pagination.total);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(isAxiosError(requestError) ? requestError.response?.data?.message ?? 'Failed to fetch projects.' : 'Failed to fetch projects.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [page, roleFilter, stageFilter, statusFilter]);

  const handleDelete = async (projectId: string) => {
    if (!window.confirm('Delete this project? Projects already attached to paths or submissions cannot be deleted.')) return;
    setError(null);
    try {
      await apiClient.delete(`/admin/projects/${projectId}`);
      setProjects((current) => current.filter((item) => item.id !== projectId));
    } catch (requestError: unknown) {
      setError(isAxiosError(requestError) ? requestError.response?.data?.message ?? 'Failed to delete project.' : 'Failed to delete project.');
    }
  };

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl p-6 pt-24 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/admin" className="text-sm font-semibold text-primary hover:underline">← Admin Dashboard</Link>
            <h1 className="mt-1 font-headline-h2 text-headline-h2 text-heading-gray">Manage Projects</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/admin/projects/submissions"
              className="rounded-lg border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/10"
            >
              View Submissions
            </Link>
            <Link
              to="/admin/projects/new"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary/90"
            >
              Add New Project
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={roleFilter}
            onChange={(event) => {
              setPage(1);
              setRoleFilter(event.target.value);
            }}
            className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
          >
            <option value="">All roles</option>
            <option value="SHARED">Shared (All roles)</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>{role.title}</option>
            ))}
          </select>
          <select
            value={stageFilter}
            onChange={(event) => {
              setPage(1);
              setStageFilter(event.target.value as '' | ProjectStage);
            }}
            className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
          >
            <option value="">All stages (FS-0 & FS-1)</option>
            <option value="FS_0">{STAGE_LABELS.FS_0}</option>
            <option value="FS_1">{STAGE_LABELS.FS_1}</option>
          </select>
          <select
            value={statusFilter}
            onChange={(event) => {
              setPage(1);
              setStatusFilter(event.target.value as '' | ProjectStatus);
            }}
            className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        {error && <div className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">{error}</div>}

        {isLoading ? (
          <div className="py-12 text-center text-body-gray">Loading projects...</div>
        ) : (
          <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-sm overflow-hidden">
            <ul className="divide-y divide-outline-variant">
              {projects.length === 0 ? (
                <li className="p-8 text-center text-on-surface-variant">No projects match the current filter.</li>
              ) : (
                projects.map((project) => (
                  <li key={project.id} className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                          {project.stage.replace('_', '-')}
                        </span>
                        <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-xs font-semibold text-on-surface-variant">
                          {project.status}
                        </span>
                        <span className="rounded-full bg-surface-container-high px-2.5 py-0.5 text-xs font-medium text-on-surface-variant">
                          {project.role?.title ?? 'Shared'}
                        </span>
                        {project.isAiReviewPilot && (
                          <span className="rounded-full bg-tertiary/15 px-2.5 py-0.5 text-xs font-semibold text-tertiary">
                            AI Review
                          </span>
                        )}
                        {project.requiresAutomatedTests && (
                          <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-xs font-medium text-heading-gray">
                            Tests Required
                          </span>
                        )}
                        {project.requiresGitHubActionsEvidence && (
                          <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-xs font-medium text-heading-gray">
                            CI Required
                          </span>
                        )}
                      </div>
                      <h2 className="text-lg font-bold text-heading-gray">{project.title}</h2>
                      <p className="text-sm text-body-gray line-clamp-2">{project.description}</p>
                      <p className="text-xs text-on-surface-variant">
                        Slug: <code className="font-mono">{project.slug}</code> · Paths: {project.counts?.pathLinks ?? 0} · Submissions: {project.counts?.submissions ?? 0}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-4 text-sm font-semibold">
                      <Link to={`/admin/projects/${project.id}/edit`} className="text-primary hover:underline">
                        Edit
                      </Link>
                      <button type="button" onClick={() => void handleDelete(project.id)} className="text-error hover:underline">
                        Delete
                      </button>
                    </div>
                  </li>
                ))
              )}
            </ul>
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-outline-variant px-5 py-3 text-sm text-body-gray">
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
