import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Link, useParams } from 'react-router-dom';
import Header from '../../components/Header';
import { STAGE_LABELS, type AdminPathProjectsResponse, type ProjectStage } from '../../types/project';
import apiClient from '../../utils/auth';

interface EditableAssociation {
  projectId: string;
  nodeId: string;
  order: number;
  stage: ProjectStage;
  isProgressionRequirement: boolean;
  requireNodeAssessmentBeforeSubmit: boolean;
  submissionCount: number;
}

export default function AdminPathProjectsPage() {
  const { pathId = '' } = useParams<{ pathId: string }>();
  const [data, setData] = useState<AdminPathProjectsResponse | null>(null);
  const [items, setItems] = useState<EditableAssociation[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const applyResponse = useCallback((response: AdminPathProjectsResponse) => {
    setData(response);
    setError(null);
    setItems(
      response.pathProjects.map((entry) => ({
        projectId: entry.projectId,
        nodeId: entry.nodeId ?? '',
        order: entry.order,
        stage: entry.stage,
        isProgressionRequirement: entry.isProgressionRequirement,
        requireNodeAssessmentBeforeSubmit: entry.requireNodeAssessmentBeforeSubmit,
        submissionCount: entry.submissionCount,
      })),
    );
  }, []);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data: response } = await apiClient.get<AdminPathProjectsResponse>(`/admin/paths/${pathId}/projects`);
      applyResponse(response);
    } catch (requestError: unknown) {
      setError(isAxiosError(requestError)
        ? requestError.response?.data?.message ?? 'Could not load path project associations.'
        : 'Could not load path project associations.');
    } finally {
      setIsLoading(false);
    }
  }, [applyResponse, pathId]);

  useEffect(() => {
    let active = true;
    void apiClient.get<AdminPathProjectsResponse>(`/admin/paths/${pathId}/projects`)
      .then(({ data: response }) => {
        if (active) applyResponse(response);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(isAxiosError(requestError)
          ? requestError.response?.data?.message ?? 'Could not load path project associations.'
          : 'Could not load path project associations.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [applyResponse, pathId]);

  const unlinkedProjects = (data?.availableProjects ?? []).filter(
    (project) => !items.some((item) => item.projectId === project.id),
  );

  const addProject = () => {
    const chosen = data?.availableProjects.find((project) => project.id === selectedProjectId);
    if (!chosen) return;
    setItems((current) => [
      ...current,
      {
        projectId: chosen.id,
        nodeId: '',
        order: current.reduce((max, item) => Math.max(max, item.order), 0) + 1,
        stage: chosen.stage,
        isProgressionRequirement: true,
        requireNodeAssessmentBeforeSubmit: false,
        submissionCount: 0,
      },
    ]);
    setSelectedProjectId('');
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setMessage(null);
    try {
      await apiClient.put(`/admin/paths/${pathId}/projects`, {
        projects: items.map((item) => ({
          projectId: item.projectId,
          nodeId: item.nodeId || null,
          order: Number(item.order),
          stage: item.stage,
          isProgressionRequirement: item.isProgressionRequirement,
          requireNodeAssessmentBeforeSubmit: item.requireNodeAssessmentBeforeSubmit,
        })),
      });
      setMessage('Path project associations saved.');
      await load();
    } catch (requestError: unknown) {
      setError(isAxiosError(requestError)
        ? requestError.response?.data?.message ?? 'Could not save associations.'
        : 'Could not save associations.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl p-6 pt-24 pb-20 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/admin/paths" className="text-sm font-semibold text-primary hover:underline">← Back to Learning Paths</Link>
            <h1 className="mt-1 font-headline-h2 text-headline-h2 text-heading-gray">
              {data ? `${data.path.title} — Projects` : 'Path Projects'}
            </h1>
          </div>
          <Link to="/admin/projects" className="text-sm font-semibold text-primary hover:underline">
            Manage Project Catalog
          </Link>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-body-gray">Loading associations...</div>
        ) : (
          <form onSubmit={save} className="space-y-6">
            <div className="rounded-2xl border border-outline-variant bg-surface-container-low p-4 flex flex-wrap items-end gap-3">
              <label className="flex-1 text-sm font-medium">
                Attach a project to this learning path
                <select
                  value={selectedProjectId}
                  onChange={(event) => setSelectedProjectId(event.target.value)}
                  className="mt-1 block w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm"
                >
                  <option value="">Select a project...</option>
                  {unlinkedProjects.map((project) => (
                    <option key={project.id} value={project.id}>
                      [{project.stage.replace('_', '-')}] {project.title} ({project.status})
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                disabled={!selectedProjectId}
                onClick={addProject}
                className="rounded-lg border border-primary px-4 py-2 text-sm font-semibold text-primary disabled:opacity-50"
              >
                Attach Project
              </button>
            </div>

            <div className="space-y-4">
              {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-outline-variant p-8 text-center text-sm text-body-gray">
                  No projects attached to this path yet.
                </div>
              ) : (
                items.map((item, index) => {
                  const projectMeta = data?.availableProjects.find((project) => project.id === item.projectId)
                    ?? data?.pathProjects.find((entry) => entry.projectId === item.projectId)?.project;
                  return (
                    <div key={item.projectId} className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2 className="text-base font-semibold text-heading-gray">
                            {projectMeta?.title ?? item.projectId}
                          </h2>
                          <p className="text-xs text-on-surface-variant">
                            Status: {projectMeta?.status ?? 'UNKNOWN'} · Submissions: {item.submissionCount}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={item.submissionCount > 0}
                          onClick={() => setItems((current) => current.filter((_, i) => i !== index))}
                          className="text-xs font-semibold text-error disabled:opacity-40"
                          title={item.submissionCount > 0 ? 'Cannot remove project with existing submissions' : 'Remove from path'}
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <label className="block text-xs font-medium">
                          Order
                          <input
                            type="number"
                            min={1}
                            value={item.order}
                            onChange={(event) =>
                              setItems((current) =>
                                current.map((row, i) => (i === index ? { ...row, order: Number(event.target.value) } : row)),
                              )
                            }
                            className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
                          />
                        </label>

                        <label className="block text-xs font-medium">
                          Stage
                          <select
                            value={item.stage}
                            onChange={(event) =>
                              setItems((current) =>
                                current.map((row, i) => (i === index ? { ...row, stage: event.target.value as ProjectStage } : row)),
                              )
                            }
                            className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
                          >
                            <option value="FS_0">{STAGE_LABELS.FS_0}</option>
                            <option value="FS_1">{STAGE_LABELS.FS_1}</option>
                          </select>
                        </label>

                        <label className="block text-xs font-medium">
                          Associated Learning Node (optional)
                          <select
                            value={item.nodeId}
                            onChange={(event) =>
                              setItems((current) =>
                                current.map((row, i) => (i === index ? { ...row, nodeId: event.target.value } : row)),
                              )
                            }
                            className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
                          >
                            <option value="">Path-level milestone (after all nodes)</option>
                            {(data?.path.nodes ?? []).map((node) => (
                              <option key={node.id} value={node.id}>
                                {node.order}. {node.title}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      <div className="flex flex-wrap gap-6 text-sm">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={item.isProgressionRequirement}
                            onChange={(event) =>
                              setItems((current) =>
                                current.map((row, i) =>
                                  i === index ? { ...row, isProgressionRequirement: event.target.checked } : row,
                                ),
                              )
                            }
                          />
                          Required for path/node progression
                        </label>
                        {item.nodeId && (
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={item.requireNodeAssessmentBeforeSubmit}
                              onChange={(event) =>
                                setItems((current) =>
                                  current.map((row, i) =>
                                    i === index ? { ...row, requireNodeAssessmentBeforeSubmit: event.target.checked } : row,
                                  ),
                                )
                              }
                            />
                            Require node completion before project submission
                          </label>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {message && <div className="rounded-xl bg-secondary-container/50 p-4 text-sm text-on-secondary-container">{message}</div>}
            {error && <div className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">{error}</div>}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-on-primary disabled:opacity-60"
              >
                {isSaving ? 'Saving...' : 'Save Path Projects'}
              </button>
            </div>
          </form>
        )}
      </main>
    </>
  );
}
