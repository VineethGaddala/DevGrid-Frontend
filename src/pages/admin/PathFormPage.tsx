import { useEffect, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Header from '../../components/Header';
import type { AdminPath, AdminRoleOption } from '../../types/admin';
import type { LearningNode, LearningResource } from '../../types/learningPath';
import apiClient from '../../utils/auth';

const newId = () => crypto.randomUUID();
type SharedLearningNode = LearningNode & { usedByPathIds: string[] };

interface PathAssessmentLookupResponse {
  nodes: Array<{
    id: string;
    videos: Array<{
      resource: { id: string; title: string };
      assessment: { id: string; status: string } | null;
    }>;
  }>;
}

const sameTechnologies = (left: string[], right: string[]) =>
  left.length === right.length && left.every((tech, index) => tech === right[index]);

export default function PathFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [complexity, setComplexity] = useState('');
  const [salary, setSalary] = useState('');
  const [fresherDemand, setFresherDemand] = useState(50);
  const [employers, setEmployers] = useState('');
  const [roleId, setRoleId] = useState('');
  const [nodes, setNodes] = useState<LearningNode[]>([]);
  const [roles, setRoles] = useState<AdminRoleOption[]>([]);
  const [sharedNodes, setSharedNodes] = useState<SharedLearningNode[]>([]);
  const [selectedSharedNodeId, setSelectedSharedNodeId] = useState('');
  const [baselineNodesById, setBaselineNodesById] = useState<Record<string, LearningNode>>({});
  const [assessmentsByResourceId, setAssessmentsByResourceId] = useState<Record<string, { id: string; status: string }>>({});
  const [isLoading, setIsLoading] = useState(isEditing);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiClient.get<AdminRoleOption[]>('/admin/roles').then(({ data }) => setRoles(data)).catch(() => setError('Could not load roles.'));
    if (!id) return;
    void Promise.all([
      apiClient.get<AdminPath>(`/admin/paths/${id}`),
      apiClient.get<PathAssessmentLookupResponse>(`/admin/paths/${id}/assessments`).catch(() => null),
    ]).then(([pathRes, assessmentRes]) => {
      const { data } = pathRes;
      setTitle(data.title);
      setDescription(data.description);
      setComplexity(data.complexity);
      setSalary(data.salary);
      setFresherDemand(data.fresherDemand ?? 50);
      setEmployers(data.employers.join(', '));
      setRoleId(data.roleId);
      setNodes(data.technologiesJson);
      setBaselineNodesById(Object.fromEntries(data.technologiesJson.map((node) => [node.id, node])));

      if (assessmentRes?.data?.nodes) {
        const lookup: Record<string, { id: string; status: string }> = {};
        for (const node of assessmentRes.data.nodes) {
          for (const video of node.videos) {
            if (video.assessment) {
              lookup[video.resource.id] = {
                id: video.assessment.id,
                status: video.assessment.status,
              };
            }
          }
        }
        setAssessmentsByResourceId(lookup);
      }
    }).catch(() => setError('Could not load the path.')).finally(() => setIsLoading(false));
  }, [id]);

  useEffect(() => {
    if (!roleId) return;
    let active = true;
    void apiClient.get<SharedLearningNode[]>('/admin/paths/learning-nodes', { params: { roleId } })
      .then(({ data }) => {
        if (active) setSharedNodes(data);
      })
      .catch(() => {
        if (active) setError('Could not load the shared learning-node library.');
      });
    return () => { active = false; };
  }, [roleId]);

  const updateNode = (nodeIndex: number, update: Partial<LearningNode>) => {
    setNodes((current) => current.map((node, index) => index === nodeIndex ? { ...node, ...update } : node));
  };
  const updateResource = (nodeIndex: number, resourceIndex: number, update: Partial<LearningResource>) => {
    setNodes((current) => current.map((node, index) => index !== nodeIndex ? node : {
      ...node,
      resources: node.resources.map((resource, candidateIndex) => candidateIndex === resourceIndex ? { ...resource, ...update } : resource),
    }));
  };
  const setPrimaryVideo = (nodeIndex: number, resourceIndex: number) => {
    setNodes((current) => current.map((node, index) => index !== nodeIndex ? node : {
      ...node,
      resources: node.resources.map((resource, candidateIndex) => ({
        ...resource,
        isPrimary: resource.type === 'VIDEO' && candidateIndex === resourceIndex,
      })),
    }));
  };

  const collectAssessmentWarnings = () => {
    const resetWarnings: string[] = [];
    const archiveWarnings: string[] = [];
    const currentNodeIds = new Set(nodes.map((node) => node.id));

    for (const node of nodes) {
      const baseline = baselineNodesById[node.id];
      if (!baseline) continue;

      const techEdited = !sameTechnologies(node.technologies, baseline.technologies);
      if (techEdited) {
        const affectedAssessments = baseline.resources
          .filter((resource) => resource.type === 'VIDEO' && assessmentsByResourceId[resource.id] && assessmentsByResourceId[resource.id].status !== 'ARCHIVED')
          .map((resource) => `"${resource.title}" (${assessmentsByResourceId[resource.id].status})`);
        if (affectedAssessments.length > 0) {
          resetWarnings.push(
            `Node "${node.title || baseline.title}" technologies changed → resets assessment(s) ${affectedAssessments.join(', ')} to DRAFT for re-review and invalidates IN_PROGRESS learner attempts.`,
          );
        }
      }

      for (const resource of node.resources) {
        const baselineResource = baseline.resources.find((candidate) => candidate.id === resource.id);
        if (!baselineResource) continue;
        const assessment = assessmentsByResourceId[resource.id];
        if (!assessment || assessment.status === 'ARCHIVED') continue;

        if (baselineResource.type === 'VIDEO' && resource.type !== 'VIDEO') {
          archiveWarnings.push(
            `Resource "${resource.title || baselineResource.title}" type changed from VIDEO → marks assessment (${assessment.status}) as ARCHIVED and invalidates IN_PROGRESS learner attempts.`,
          );
        } else if (
          baselineResource.type === 'VIDEO'
          && resource.type === 'VIDEO'
          && resource.url.trim() !== baselineResource.url.trim()
        ) {
          resetWarnings.push(
            `Video "${resource.title || baselineResource.title}" URL changed → resets assessment (${assessment.status}) to DRAFT for re-review and invalidates IN_PROGRESS learner attempts.`,
          );
        }
      }

      const currentResourceIds = new Set(node.resources.map((resource) => resource.id));
      for (const baselineResource of baseline.resources) {
        if (!currentResourceIds.has(baselineResource.id) && baselineResource.type === 'VIDEO') {
          const assessment = assessmentsByResourceId[baselineResource.id];
          if (assessment && assessment.status !== 'ARCHIVED') {
            archiveWarnings.push(
              `Removed video "${baselineResource.title}" → marks its assessment (${assessment.status}) as ARCHIVED and invalidates IN_PROGRESS learner attempts.`,
            );
          }
        }
      }
    }

    for (const baseline of Object.values(baselineNodesById)) {
      if (currentNodeIds.has(baseline.id)) continue;
      for (const baselineResource of baseline.resources) {
        if (baselineResource.type !== 'VIDEO') continue;
        const assessment = assessmentsByResourceId[baselineResource.id];
        if (assessment && assessment.status !== 'ARCHIVED') {
          archiveWarnings.push(
            `Removed node "${baseline.title}" video "${baselineResource.title}" → marks its assessment (${assessment.status}) as ARCHIVED and invalidates IN_PROGRESS learner attempts.`,
          );
        }
      }
    }

    return { resetWarnings, archiveWarnings };
  };

  const { resetWarnings, archiveWarnings } = collectAssessmentWarnings();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const allImpactWarnings = [...resetWarnings, ...archiveWarnings];
    if (allImpactWarnings.length > 0) {
      const confirmed = window.confirm(
        `Saving these changes will affect existing assessments:\n\n`
        + `${allImpactWarnings.map((warning) => `• ${warning}`).join('\n')}\n\n`
        + `Learners who already completed the node keep their progress.\n\nDo you want to continue?`,
      );
      if (!confirmed) return;
    }

    setIsLoading(true);
    setError(null);
    const payload = {
      title,
      description,
      complexity,
      salary,
      fresherDemand,
      employers: employers.split(',').map((value) => value.trim()).filter(Boolean),
      roleId,
      technologiesJson: nodes,
    };
    try {
      if (id) await apiClient.put(`/admin/paths/${id}`, payload);
      else await apiClient.post('/admin/paths', payload);
      navigate('/admin/paths');
    } catch (requestError) {
      setError(isAxiosError(requestError) ? requestError.response?.data?.message ?? 'Could not save the path.' : 'Could not save the path.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && isEditing && !title) return <div className="p-8">Loading path…</div>;
  return (
    <>
      <Header />
      <main className="p-8 max-w-4xl mx-auto mt-12">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h1 className="font-headline-h2 text-headline-h2 text-heading-gray">{isEditing ? 'Edit Learning Path' : 'Create Learning Path'}</h1>
          {id && <Link to={`/admin/paths/${id}/assessments`} className="text-primary font-semibold hover:underline">Assessment workspace</Link>}
        </div>
        <form onSubmit={submit} className="space-y-6">
          <label className="block text-sm font-medium">Parent role
            <select value={roleId} onChange={(event) => {
              const nextRoleId = event.target.value;
              setRoleId(nextRoleId);
              if (!nextRoleId) setSharedNodes([]);
            }} disabled={isEditing} required className="mt-1 block w-full rounded-md border-gray-300">
              <option value="" disabled>Select a role</option>
              {roles.map((role) => <option key={role.id} value={role.id}>{role.title}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Path title
            <input value={title} onChange={(event) => setTitle(event.target.value)} required className="mt-1 block w-full rounded-md border-gray-300" />
          </label>
          <label className="block text-sm font-medium">Description
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} required rows={3} className="mt-1 block w-full rounded-md border-gray-300" />
          </label>
          <div className="grid md:grid-cols-2 gap-4">
            <label className="block text-sm font-medium">Complexity
              <input value={complexity} onChange={(event) => setComplexity(event.target.value)} required className="mt-1 block w-full rounded-md border-gray-300" />
            </label>
            <label className="block text-sm font-medium">Salary range
              <input value={salary} onChange={(event) => setSalary(event.target.value)} required className="mt-1 block w-full rounded-md border-gray-300" />
            </label>
          </div>
          <label className="block text-sm font-medium">Fresher demand score: {fresherDemand}/100
            <input type="range" min="0" max="100" step="1" value={fresherDemand} onChange={(event) => setFresherDemand(Number(event.target.value))} className="mt-3 block w-full accent-primary" />
            <span className="mt-1 block text-xs text-on-surface-variant">A comparative estimate of entry-level demand for this specialization.</span>
          </label>
          <label className="block text-sm font-medium">Top employers (comma-separated)
            <input value={employers} onChange={(event) => setEmployers(event.target.value)} className="mt-1 block w-full rounded-md border-gray-300" />
          </label>

          <section className="space-y-5">
            <div>
              <h2 className="text-lg font-semibold">Learning nodes</h2>
              <p className="text-sm text-on-surface-variant">Nodes are shared by paths under this role. Editing a reused node updates every path using it.</p>
            </div>
            {roleId && sharedNodes.filter((node) => !nodes.some((current) => current.id === node.id)).length > 0 && (
              <div className="flex flex-wrap items-end gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
                <label className="flex-1 text-sm font-medium">Add an existing node
                  <select value={selectedSharedNodeId} onChange={(event) => setSelectedSharedNodeId(event.target.value)} className="mt-1 block w-full rounded-md border-gray-300">
                    <option value="" disabled>Select a reusable node</option>
                    {sharedNodes.filter((node) => !nodes.some((current) => current.id === node.id)).map((node) => (
                      <option key={node.id} value={node.id}>{node.title}{node.usedByPathIds.length ? ` (${node.usedByPathIds.length} path${node.usedByPathIds.length === 1 ? '' : 's'})` : ''}</option>
                    ))}
                  </select>
                </label>
                <button type="button" onClick={() => {
                  const selected = sharedNodes.find((node) => node.id === selectedSharedNodeId);
                  if (!selected) return;
                  setNodes((current) => [...current, {
                    id: selected.id, order: current.length + 1, title: selected.title, icon: selected.icon,
                    technologies: selected.technologies, resources: selected.resources,
                  }]);
                  setBaselineNodesById((current) => (current[selected.id] ? current : { ...current, [selected.id]: selected }));
                  setSelectedSharedNodeId('');
                }} className="rounded-lg border border-primary px-4 py-2 text-sm font-semibold text-primary">Reuse node</button>
              </div>
            )}
            {nodes.map((node, nodeIndex) => {
              const baselineNode = baselineNodesById[node.id];
              const sharedMeta = sharedNodes.find((candidate) => candidate.id === node.id);
              const isSharedAcrossPaths = (sharedMeta?.usedByPathIds.length ?? 0) > 1;
              const technologiesEdited = Boolean(baselineNode && !sameTechnologies(node.technologies, baselineNode.technologies));
              const nodeVideoAssessments = (baselineNode?.resources ?? [])
                .filter((resource) => resource.type === 'VIDEO' && assessmentsByResourceId[resource.id] && assessmentsByResourceId[resource.id].status !== 'ARCHIVED');

              return (
              <div key={node.id} className="p-5 border border-outline-variant rounded-xl space-y-4 bg-surface-container-lowest">
                <div className="flex justify-between">
                  <h3 className="font-semibold">Node {nodeIndex + 1}</h3>
                  <button type="button" onClick={() => setNodes((current) => current.filter((_, index) => index !== nodeIndex))} className="text-error text-sm">Remove</button>
                </div>
                <div className="grid md:grid-cols-3 gap-3">
                  <input type="number" value={node.order} onChange={(event) => updateNode(nodeIndex, { order: Number(event.target.value) })} placeholder="Order" className="rounded-md border-gray-300" />
                  <input value={node.title} onChange={(event) => updateNode(nodeIndex, { title: event.target.value })} placeholder="Node title" required className="rounded-md border-gray-300" />
                  <input value={node.icon} onChange={(event) => updateNode(nodeIndex, { icon: event.target.value })} placeholder="Material icon" className="rounded-md border-gray-300" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Technologies (comma-separated)
                    <input
                      value={node.technologies.join(', ')}
                      onChange={(event) => updateNode(nodeIndex, { technologies: event.target.value.split(',').map((value) => value.trim()).filter(Boolean) })}
                      placeholder="Node.js, Express, PostgreSQL"
                      required
                      className="mt-1 block w-full rounded-md border-gray-300"
                    />
                  </label>
                  {technologiesEdited && (nodeVideoAssessments.length > 0 || baselineNode?.resources.some((resource) => resource.type === 'VIDEO')) && (
                    <div className="rounded-lg border border-amber-400/60 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                      <strong>Assessment impact:</strong>{' '}
                      {nodeVideoAssessments.length > 0
                        ? `Changing node technologies will keep the attached ResourceAssessment (${nodeVideoAssessments.map((resource) => `${resource.title}: ${assessmentsByResourceId[resource.id].status}`).join(', ')}) attached, drop it to DRAFT for transcript/question bank re-review, and invalidate any learners' IN_PROGRESS attempts. Learners who already completed this node keep their progress.`
                        : 'Changing node technologies will drop any attached video ResourceAssessment to DRAFT for re-review and invalidate learners’ IN_PROGRESS attempts (already-completed learners keep their progress).'}
                      {isSharedAcrossPaths && ' Because this node is shared across multiple paths, this update applies to all paths using it.'}
                    </div>
                  )}
                </div>
                <div className="pl-4 border-l-2 border-outline-variant space-y-3">
                  <h4 className="text-sm font-semibold">Resources</h4>
                  {node.resources.map((resource, resourceIndex) => {
                    const baselineResource = baselineNode?.resources.find((candidate) => candidate.id === resource.id);
                    const resourceAssessment = assessmentsByResourceId[resource.id];
                    const hasActiveAssessment = Boolean(resourceAssessment && resourceAssessment.status !== 'ARCHIVED');
                    const urlEditedOnVideo = Boolean(
                      baselineResource
                      && baselineResource.type === 'VIDEO'
                      && resource.type === 'VIDEO'
                      && resource.url.trim() !== baselineResource.url.trim(),
                    );
                    const typeChangedAwayFromVideo = Boolean(
                      baselineResource
                      && baselineResource.type === 'VIDEO'
                      && resource.type !== 'VIDEO',
                    );

                    return (
                    <div key={resource.id} className="p-3 rounded-lg border border-outline-variant grid gap-2">
                      <div className="flex justify-between">
                        <span className="text-xs font-semibold">Resource {resourceIndex + 1}</span>
                        <button type="button" onClick={() => updateNode(nodeIndex, { resources: node.resources.filter((_, index) => index !== resourceIndex) })} className="text-xs text-error">Remove</button>
                      </div>
                      <input value={resource.title} onChange={(event) => updateResource(nodeIndex, resourceIndex, { title: event.target.value })} placeholder="Title" required className="rounded-md border-gray-300" />
                      <input type="url" value={resource.url} onChange={(event) => updateResource(nodeIndex, resourceIndex, { url: event.target.value })} placeholder="URL" required className="rounded-md border-gray-300" />
                      {urlEditedOnVideo && (
                        <div className="rounded-lg border border-amber-400/60 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                          <strong>Assessment impact:</strong>{' '}
                          {hasActiveAssessment
                            ? `Changing this video URL will keep the ResourceAssessment (${resourceAssessment.status}) attached, drop it to DRAFT for transcript/question bank re-review, and invalidate learners' IN_PROGRESS attempts. Already-completed learners keep their progress.`
                            : 'Changing this video URL will drop any attached ResourceAssessment to DRAFT for re-review and invalidate learners’ IN_PROGRESS attempts (already-completed learners keep their progress).'}
                        </div>
                      )}
                      {typeChangedAwayFromVideo && (
                        <div className="rounded-lg border border-error/40 bg-error-container/40 px-3 py-2 text-xs text-on-error-container">
                          <strong>Assessment impact:</strong>{' '}
                          {hasActiveAssessment
                            ? `Changing type away from Video will mark the attached ResourceAssessment (${resourceAssessment.status}) as ARCHIVED and invalidate learners' IN_PROGRESS attempts.`
                            : 'Changing type away from Video will ARCHIVE any attached ResourceAssessment and invalidate learners’ IN_PROGRESS attempts.'}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-4 items-center">
                        <select
                          value={resource.type}
                          onChange={(event) => updateResource(nodeIndex, resourceIndex, { type: event.target.value as LearningResource['type'], isPrimary: false })}
                          className="rounded-md border-gray-300"
                        >
                          <option value="ARTICLE">Article</option><option value="VIDEO">Video</option><option value="DOCUMENTATION">Documentation</option>
                        </select>
                        {resource.type === 'VIDEO' && (
                          <label className="flex items-center gap-2 text-sm"><input type="radio" checked={resource.isPrimary} onChange={() => setPrimaryVideo(nodeIndex, resourceIndex)} />Primary video</label>
                        )}
                      </div>
                    </div>
                    );
                  })}
                  <button type="button" onClick={() => updateNode(nodeIndex, { resources: [...node.resources, { id: newId(), title: '', url: '', type: 'VIDEO', isPrimary: !node.resources.some((resource) => resource.type === 'VIDEO') }] })} className="text-sm font-semibold text-primary">+ Add resource</button>
                </div>
              </div>
              );
            })}
            <button type="button" onClick={() => setNodes((current) => [...current, { id: newId(), order: current.length + 1, title: '', icon: 'school', technologies: [], resources: [] }])} className="w-full py-3 border-2 border-dashed border-outline-variant rounded-lg text-primary font-semibold">+ Add learning node</button>
          </section>
          {(resetWarnings.length > 0 || archiveWarnings.length > 0) && (
            <div className="rounded-xl border border-amber-400/70 bg-amber-50 p-4 text-sm text-amber-950 space-y-2">
              <p className="font-semibold">Pending assessment effects on save:</p>
              <ul className="list-disc pl-5 space-y-1 text-xs">
                {[...resetWarnings, ...archiveWarnings].map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
              <p className="text-xs text-amber-900">Learners who have already completed/mastered these nodes keep their progress.</p>
            </div>
          )}
          {error && <p className="p-3 rounded-lg bg-error-container text-on-error-container">{error}</p>}
          <div className="flex justify-end"><button disabled={isLoading} className="bg-primary text-on-primary font-semibold px-6 py-2 rounded-lg disabled:opacity-50">{isLoading ? 'Saving…' : 'Save path'}</button></div>
        </form>
      </main>
    </>
  );
}
