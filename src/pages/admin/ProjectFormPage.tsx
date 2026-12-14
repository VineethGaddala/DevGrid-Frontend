import { useEffect, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Header from '../../components/Header';
import {
  STAGE_LABELS,
  type AdminProject,
  type ProjectMode,
  type ProjectReferenceResource,
  type ProjectStage,
  type ProjectStatus,
  type RubricCriterion,
  type RubricDimension,
} from '../../types/project';
import type { AdminRoleOption } from '../../types/admin';
import apiClient from '../../utils/auth';

const RUBRIC_DIMENSIONS: RubricDimension[] = [
  'FUNCTIONAL_COMPLETENESS',
  'CODE_ORGANIZATION',
  'REACT_IMPLEMENTATION',
  'BACKEND_ARCHITECTURE',
  'API_DESIGN',
  'DATABASE_DESIGN',
  'AUTH_AND_AUTHZ',
  'INPUT_VALIDATION',
  'ERROR_HANDLING',
  'SECURITY_FUNDAMENTALS',
  'TESTING',
  'MAINTAINABILITY',
  'DEPLOYMENT',
  'DOCUMENTATION',
];

const linesToArray = (value: string) =>
  value.split('\n').map((line) => line.trim()).filter(Boolean);

const arrayToLines = (items: string[] | undefined) => (items ?? []).join('\n');

export default function ProjectFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [problemStatement, setProblemStatement] = useState('');
  const [submissionInstructions, setSubmissionInstructions] = useState('');
  const [stage, setStage] = useState<ProjectStage>('FS_0');
  const [mode, setMode] = useState<ProjectMode>('INDIVIDUAL');
  const [status, setStatus] = useState<ProjectStatus>('DRAFT');
  const [roleId, setRoleId] = useState('');
  const [roles, setRoles] = useState<AdminRoleOption[]>([]);
  const [isAiReviewPilot, setIsAiReviewPilot] = useState(false);
  const [requiresAutomatedTests, setRequiresAutomatedTests] = useState(false);
  const [requiresGitHubActionsEvidence, setRequiresGitHubActionsEvidence] = useState(false);

  const [learningObjectives, setLearningObjectives] = useState('');
  const [prerequisites, setPrerequisites] = useState('');
  const [functionalRequirements, setFunctionalRequirements] = useState('');
  const [technicalRequirements, setTechnicalRequirements] = useState('');
  const [constraints, setConstraints] = useState('');
  const [expectedDeliverables, setExpectedDeliverables] = useState('');
  const [rubric, setRubric] = useState<RubricCriterion[]>([]);
  const [referenceResources, setReferenceResources] = useState<ProjectReferenceResource[]>([]);

  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiClient.get<AdminRoleOption[]>('/admin/roles')
      .then(({ data }) => setRoles(data))
      .catch(() => {
        // Non-blocking: admin can still save without a role filter tag.
      });
    if (!id) return;
    void apiClient.get<AdminProject>(`/admin/projects/${id}`)
      .then(({ data }) => {
        setSlug(data.slug);
        setTitle(data.title);
        setDescription(data.description);
        setProblemStatement(data.problemStatement);
        setSubmissionInstructions(data.submissionInstructions);
        setStage(data.stage);
        setMode(data.mode);
        setStatus(data.status);
        setRoleId(data.roleId ?? '');
        setIsAiReviewPilot(data.isAiReviewPilot);
        setRequiresAutomatedTests(Boolean(data.requiresAutomatedTests));
        setRequiresGitHubActionsEvidence(data.requiresGitHubActionsEvidence);
        setLearningObjectives(arrayToLines(data.learningObjectives));
        setPrerequisites(arrayToLines(data.prerequisites));
        setFunctionalRequirements(arrayToLines(data.functionalRequirements));
        setTechnicalRequirements(arrayToLines(data.technicalRequirements));
        setConstraints(arrayToLines(data.constraints));
        setExpectedDeliverables(arrayToLines(data.expectedDeliverables));
        setRubric(data.evaluationRubric ?? []);
        setReferenceResources(data.referenceResources ?? []);
      })
      .catch(() => setError('Could not load project details.'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);

    const payload = {
      slug: slug.trim(),
      title: title.trim(),
      description: description.trim(),
      problemStatement: problemStatement.trim(),
      submissionInstructions: submissionInstructions.trim(),
      stage,
      mode,
      status,
      roleId: roleId || null,
      isAiReviewPilot,
      requiresAutomatedTests,
      requiresGitHubActionsEvidence,
      learningObjectives: linesToArray(learningObjectives),
      prerequisites: linesToArray(prerequisites),
      functionalRequirements: linesToArray(functionalRequirements),
      technicalRequirements: linesToArray(technicalRequirements),
      constraints: linesToArray(constraints),
      expectedDeliverables: linesToArray(expectedDeliverables),
      evaluationRubric: rubric,
      referenceResources,
    };

    try {
      if (id) await apiClient.put(`/admin/projects/${id}`, payload);
      else await apiClient.post('/admin/projects', payload);
      navigate('/admin/projects');
    } catch (requestError: unknown) {
      setError(isAxiosError(requestError)
        ? requestError.response?.data?.message ?? 'Could not save project.'
        : 'Could not save project.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="p-8 pt-24">Loading project...</div>;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl p-6 pt-24 pb-20 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Link to="/admin/projects" className="text-sm font-semibold text-primary hover:underline">← Back to Projects</Link>
            <h1 className="mt-1 font-headline-h2 text-headline-h2 text-heading-gray">
              {isEditing ? 'Edit Project' : 'Create Project'}
            </h1>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-6">
          <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 space-y-4">
            <h2 className="text-lg font-semibold text-heading-gray">Core Specification</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Title *
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
                />
              </label>
              <label className="block text-sm font-medium">
                Slug (optional, auto-generated if empty)
                <input
                  value={slug}
                  onChange={(event) => setSlug(event.target.value)}
                  placeholder="fs0-general-ecommerce"
                  className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm font-mono"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block text-sm font-medium">
                Stage (FS-0 & FS-1 only) *
                <select
                  value={stage}
                  onChange={(event) => setStage(event.target.value as ProjectStage)}
                  className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
                >
                  <option value="FS_0">{STAGE_LABELS.FS_0}</option>
                  <option value="FS_1">{STAGE_LABELS.FS_1}</option>
                </select>
              </label>
              <label className="block text-sm font-medium">
                Mode
                <select
                  value={mode}
                  onChange={(event) => setMode(event.target.value as ProjectMode)}
                  className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
                >
                  <option value="INDIVIDUAL">Individual</option>
                  <option value="GROUP">Group</option>
                </select>
              </label>
              <label className="block text-sm font-medium">
                Status
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value as ProjectStatus)}
                  className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </label>
              <label className="block text-sm font-medium sm:col-span-2">
                Role (optional — used for filtering when adding project nodes to paths)
                <select
                  value={roleId}
                  onChange={(event) => setRoleId(event.target.value)}
                  className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
                >
                  <option value="">Shared across all roles</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>{role.title}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block text-sm font-medium">
              Description *
              <textarea
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                required
                className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm font-medium">
              Problem Statement *
              <textarea
                rows={3}
                value={problemStatement}
                onChange={(event) => setProblemStatement(event.target.value)}
                required
                className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-sm font-medium">
              Submission Instructions *
              <textarea
                rows={2}
                value={submissionInstructions}
                onChange={(event) => setSubmissionInstructions(event.target.value)}
                required
                className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
              />
            </label>

            <div className="space-y-3 pt-2 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isAiReviewPilot}
                  onChange={(event) => setIsAiReviewPilot(event.target.checked)}
                />
                Enable AI Code Reviewer (runs LangGraph AI analysis after Git verification for admin cross-check)
              </label>
              <div className="rounded-xl border border-outline-variant bg-surface-container-low/50 p-3.5 space-y-2.5">
                <p className="text-xs font-semibold text-heading-gray">
                  Optional Review Checks (leave unchecked for beginner projects)
                </p>
                <div className="flex flex-wrap gap-6">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={requiresAutomatedTests}
                      onChange={(event) => setRequiresAutomatedTests(event.target.checked)}
                    />
                    Require Unit / Integration Tests
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={requiresGitHubActionsEvidence}
                      onChange={(event) => setRequiresGitHubActionsEvidence(event.target.checked)}
                    />
                    Require CI (Configure GitHub Actions CI)
                  </label>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 space-y-4">
            <h2 className="text-lg font-semibold text-heading-gray">Requirements & Deliverables (one item per line)</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Learning Objectives
                <textarea rows={4} value={learningObjectives} onChange={(event) => setLearningObjectives(event.target.value)} className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              </label>
              <label className="block text-sm font-medium">
                Prerequisites
                <textarea rows={4} value={prerequisites} onChange={(event) => setPrerequisites(event.target.value)} className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              </label>
              <label className="block text-sm font-medium">
                Functional Requirements
                <textarea rows={4} value={functionalRequirements} onChange={(event) => setFunctionalRequirements(event.target.value)} className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              </label>
              <label className="block text-sm font-medium">
                Technical Requirements
                <textarea rows={4} value={technicalRequirements} onChange={(event) => setTechnicalRequirements(event.target.value)} className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              </label>
              <label className="block text-sm font-medium">
                Constraints
                <textarea rows={3} value={constraints} onChange={(event) => setConstraints(event.target.value)} className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              </label>
              <label className="block text-sm font-medium">
                Expected Deliverables
                <textarea rows={3} value={expectedDeliverables} onChange={(event) => setExpectedDeliverables(event.target.value)} className="mt-1 block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-heading-gray">Evaluation Rubric</h2>
              <button
                type="button"
                onClick={() =>
                  setRubric((current) => [
                    ...current,
                    {
                      key: `criterion-${current.length + 1}`,
                      title: '',
                      dimension: 'FUNCTIONAL_COMPLETENESS',
                      description: '',
                      required: true,
                    },
                  ])
                }
                className="text-sm font-semibold text-primary hover:underline"
              >
                + Add Criterion
              </button>
            </div>
            {rubric.map((item, index) => (
              <div key={`${item.key}-${index}`} className="rounded-xl border border-outline-variant p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-on-surface-variant">Criterion {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => setRubric((current) => current.filter((_, i) => i !== index))}
                    className="text-xs font-semibold text-error"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    value={item.title}
                    onChange={(event) =>
                      setRubric((current) => current.map((row, i) => (i === index ? { ...row, title: event.target.value } : row)))
                    }
                    placeholder="Criterion title"
                    required
                    className="rounded-lg border border-outline-variant px-3 py-2 text-sm"
                  />
                  <select
                    value={item.dimension}
                    onChange={(event) =>
                      setRubric((current) =>
                        current.map((row, i) => (i === index ? { ...row, dimension: event.target.value as RubricDimension } : row)),
                      )
                    }
                    className="rounded-lg border border-outline-variant px-3 py-2 text-sm"
                  >
                    {RUBRIC_DIMENSIONS.map((dimension) => (
                      <option key={dimension} value={dimension}>
                        {dimension.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={item.required}
                      onChange={(event) =>
                        setRubric((current) =>
                          current.map((row, i) => (i === index ? { ...row, required: event.target.checked } : row)),
                        )
                      }
                    />
                    Required to pass
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={item.description}
                  onChange={(event) =>
                    setRubric((current) => current.map((row, i) => (i === index ? { ...row, description: event.target.value } : row)))
                  }
                  placeholder="Evaluation expectation"
                  required
                  className="block w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
                />
              </div>
            ))}
          </section>

          <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-heading-gray">Reference Resources</h2>
              <button
                type="button"
                onClick={() =>
                  setReferenceResources((current) => [
                    ...current,
                    { title: '', url: '', type: 'DOCUMENTATION' },
                  ])
                }
                className="text-sm font-semibold text-primary hover:underline"
              >
                + Add Resource
              </button>
            </div>
            {referenceResources.map((resource, index) => (
              <div key={`res-${index}`} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] items-center">
                <input
                  value={resource.title}
                  onChange={(event) =>
                    setReferenceResources((current) =>
                      current.map((row, i) => (i === index ? { ...row, title: event.target.value } : row)),
                    )
                  }
                  placeholder="Resource title"
                  required
                  className="rounded-lg border border-outline-variant px-3 py-2 text-sm"
                />
                <input
                  type="url"
                  value={resource.url}
                  onChange={(event) =>
                    setReferenceResources((current) =>
                      current.map((row, i) => (i === index ? { ...row, url: event.target.value } : row)),
                    )
                  }
                  placeholder="https://..."
                  required
                  className="rounded-lg border border-outline-variant px-3 py-2 text-sm"
                />
                <select
                  value={resource.type}
                  onChange={(event) =>
                    setReferenceResources((current) =>
                      current.map((row, i) =>
                        i === index ? { ...row, type: event.target.value as ProjectReferenceResource['type'] } : row,
                      ),
                    )
                  }
                  className="rounded-lg border border-outline-variant px-3 py-2 text-sm"
                >
                  <option value="DOCUMENTATION">Documentation</option>
                  <option value="ARTICLE">Article</option>
                  <option value="VIDEO">Video</option>
                  <option value="REPOSITORY">Repository</option>
                </select>
                <button
                  type="button"
                  onClick={() => setReferenceResources((current) => current.filter((_, i) => i !== index))}
                  className="text-xs font-semibold text-error"
                >
                  Remove
                </button>
              </div>
            ))}
          </section>

          {error && <div className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">{error}</div>}

          <div className="flex justify-end gap-3">
            <Link to="/admin/projects" className="rounded-lg border border-outline-variant px-5 py-2 text-sm font-semibold">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-on-primary disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : 'Save Project'}
            </button>
          </div>
        </form>
      </main>
    </>
  );
}
