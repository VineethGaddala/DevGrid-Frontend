import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { isAxiosError } from 'axios';
import { useParams } from 'react-router-dom';
import Header from '../../components/Header';
import apiClient from '../../utils/auth';

type Difficulty = 'EASY' | 'MEDIUM' | 'ADVANCED';
interface TranscriptSection { id: string; sequence: number; startMs: number; endMs: number; text: string }
interface AdminQuestion {
  id: string;
  primaryTechnology: string;
  relatedTechnologies: string[];
  difficulty: Difficulty;
  type: 'CONCEPTUAL_MCQ' | 'CODE_OUTPUT_MCQ' | 'DEBUGGING_MCQ';
  prompt: string;
  codeSnippet?: string | null;
  options: Array<{ id: string; text: string }>;
  correctOptionId: string;
  explanation: string;
  evidence: Array<{ sectionId: string; startMs: number; endMs: number }>;
  aiValidation: { status: 'PASSED' | 'FAILED'; issues: string[] };
  adminReview: { status: 'PENDING' | 'APPROVED' | 'REJECTED'; editedAt?: string | null; reviewedById?: string | null };
}
interface AssessmentSummary {
  id: string; status: string; bankRevision: number; transcriptFormat: string | null; sourceName: string | null;
  publishedAt: string | null; generationError: string | null; sectionCount: number; questionCount: number;
  generationProgress: { required: number; accepted: number; remaining: number; byDifficulty: Record<Difficulty, { required: number; accepted: number; remaining: number }> };
  generationJob: { id: string; status: string; attempts: number; maxAttempts: number; lastError: string | null; availableAt: string; lockedAt: string | null } | null;
}
interface WorkspacePath {
  path: { id: string; title: string };
  nodes: Array<{ id: string; title: string; technologies: string[]; videos: Array<{ resource: { id: string; title: string; url: string; isPrimary: boolean }; assessment: AssessmentSummary | null }> }>;
}

const errorMessage = (error: unknown, fallback: string) => isAxiosError(error) ? error.response?.data?.message ?? fallback : fallback;

function TranscriptForm({ pathId, nodeId, resourceId, onUploaded }: { pathId: string; nodeId: string; resourceId: string; onUploaded: (assessmentId: string) => void }) {
  const [content, setContent] = useState('');
  const [format, setFormat] = useState<'VTT' | 'SRT'>('VTT');
  const [sourceName, setSourceName] = useState('');
  const [basis, setBasis] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const chooseFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setContent(await file.text());
    setSourceName(file.name);
    setFormat(file.name.toLowerCase().endsWith('.srt') ? 'SRT' : 'VTT');
  };
  const upload = async () => {
    setSaving(true); setMessage(null);
    try {
      const { data } = await apiClient.put(`/admin/paths/${pathId}/nodes/${nodeId}/resources/${resourceId}/transcript`, {
        content, format, sourceName, authorizationBasis: basis, authorizationConfirmed: confirmed,
      });
      setMessage(`Saved ${data.sections.length} timestamped sections.`);
      onUploaded(data.assessment.id);
    } catch (error) {
      setMessage(errorMessage(error, 'Could not save the transcript.'));
    } finally { setSaving(false); }
  };
  return (
    <div className="space-y-3 rounded-lg border border-outline-variant p-4">
      <div className="flex flex-wrap gap-3 items-center">
        <input type="file" accept=".vtt,.srt,text/vtt,text/plain" onChange={(event) => void chooseFile(event)} />
        <select value={format} onChange={(event) => setFormat(event.target.value as 'VTT' | 'SRT')} className="rounded-md border-gray-300"><option>VTT</option><option>SRT</option></select>
      </div>
      <input value={sourceName} onChange={(event) => setSourceName(event.target.value)} placeholder="Source filename or label" className="block w-full rounded-md border-gray-300" />
      <textarea value={content} onChange={(event) => setContent(event.target.value)} rows={5} placeholder="Paste an authorized timestamped transcript" className="block w-full rounded-md border-gray-300 font-mono text-xs" />
      <textarea value={basis} onChange={(event) => setBasis(event.target.value)} rows={2} placeholder="Authorization basis (owner permission, licensed source, etc.)" className="block w-full rounded-md border-gray-300" />
      <label className="flex gap-2 text-sm"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />I confirm this transcript is authorized for use.</label>
      <button type="button" onClick={() => void upload()} disabled={saving || !content || !basis || !confirmed} className="px-4 py-2 rounded-md bg-primary text-on-primary font-semibold disabled:opacity-50">{saving ? 'Saving…' : 'Parse and save transcript'}</button>
      {message && <p className="text-sm text-on-surface-variant">{message}</p>}
    </div>
  );
}

export default function AssessmentWorkspacePage() {
  const { pathId = '' } = useParams<{ pathId: string }>();
  const [workspace, setWorkspace] = useState<WorkspacePath | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [sections, setSections] = useState<TranscriptSection[]>([]);
  const [technologies, setTechnologies] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<string>('');
  const [technology, setTechnology] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [acceptingAll, setAcceptingAll] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, AdminQuestion>>({});
  const bankPanelRef = useRef<HTMLElement>(null);

  const loadWorkspace = useCallback(async () => {
    const { data } = await apiClient.get<WorkspacePath>(`/admin/paths/${pathId}/assessments`);
    setWorkspace(data);
  }, [pathId]);
  const loadQuestions = useCallback(async (assessmentId: string) => {
    const { data } = await apiClient.get(`/admin/assessments/${assessmentId}/questions`);
    setQuestions(data.questions);
    setDrafts(Object.fromEntries((data.questions as AdminQuestion[]).map((question) => [question.id, question])));
    setSections(data.transcriptSections);
    setTechnologies(data.assessment.technologies);
  }, []);

  useEffect(() => {
    let active = true;
    void apiClient.get<WorkspacePath>(`/admin/paths/${pathId}/assessments`)
      .then(({ data }) => {
        if (!active) return;
        setWorkspace(data);
      })
      .catch((error) => { if (active) setMessage(errorMessage(error, 'Could not load assessments.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [pathId]);
  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    void apiClient.get(`/admin/assessments/${selectedId}/questions`)
      .then(({ data }) => {
        if (!active) return;
        setQuestions(data.questions);
        setDrafts(Object.fromEntries((data.questions as AdminQuestion[]).map((question) => [question.id, question])));
        setSections(data.transcriptSections);
        setTechnologies(data.assessment.technologies);
      })
      .catch((error) => { if (active) setMessage(errorMessage(error, 'Could not load questions.')); });
    return () => { active = false; };
  }, [selectedId]);

  const selectedAssessment = workspace?.nodes.flatMap((node) => node.videos).find((video) => video.assessment?.id === selectedId)?.assessment ?? null;
  const generationActive = selectedAssessment?.status === 'GENERATION_QUEUED' || selectedAssessment?.status === 'GENERATING';

  useEffect(() => {
    const hasActiveGeneration = workspace?.nodes.some((node) => node.videos.some((video) => video.assessment?.status === 'GENERATION_QUEUED' || video.assessment?.status === 'GENERATING'));
    if (!hasActiveGeneration) return;
    const timer = window.setInterval(() => {
      void loadWorkspace().then(() => selectedId ? loadQuestions(selectedId) : undefined).catch((error) => setMessage(errorMessage(error, 'Could not refresh generation progress.')));
    }, 3000);
    return () => window.clearInterval(timer);
  }, [workspace, selectedId, loadWorkspace, loadQuestions]);
  const counts = useMemo(() => Object.fromEntries(['EASY', 'MEDIUM', 'ADVANCED'].map((level) => [level, Object.fromEntries(technologies.map((tech) => [tech, questions.filter((question) => question.difficulty === level && question.primaryTechnology === tech && question.adminReview.status === 'APPROVED').length]))])), [questions, technologies]);
  const displayedQuestions = questions.filter((question) => (!difficulty || question.difficulty === difficulty) && (!technology || question.primaryTechnology === technology));

  const openBank = async (assessmentId: string) => {
    setSelectedId(assessmentId);
    setMessage(null);
    try {
      await loadQuestions(assessmentId);
      requestAnimationFrame(() => bankPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } catch (error) {
      setMessage(errorMessage(error, 'Could not open the question bank.'));
    }
  };

  const saveQuestion = async (questionId: string) => {
    if (!selectedId) return;
    try {
      await apiClient.patch(`/admin/assessments/${selectedId}/questions/${questionId}`, drafts[questionId]);
      setMessage('Question saved. It must now be approved.');
      await loadQuestions(selectedId);
    } catch (error) { setMessage(errorMessage(error, 'Could not save the question.')); }
  };
  const reviewQuestion = async (questionId: string, action: 'approve' | 'reject') => {
    if (!selectedId) return;
    try {
      await apiClient.post(`/admin/assessments/${selectedId}/questions/${questionId}/${action}`);
      await loadQuestions(selectedId);
    } catch (error) { setMessage(errorMessage(error, `Could not ${action} the question.`)); }
  };
  const acceptAllQuestions = async () => {
    if (!selectedId || !window.confirm(`Accept all ${questions.length} questions in this bank?`)) return;
    setAcceptingAll(true);
    try {
      const { data } = await apiClient.post(`/admin/assessments/${selectedId}/questions/approve-all`);
      setMessage(`${data.approvedCount} questions accepted.`);
      await loadWorkspace();
      await loadQuestions(selectedId);
    } catch (error) {
      setMessage(errorMessage(error, 'Could not accept all questions.'));
    } finally {
      setAcceptingAll(false);
    }
  };
  const assessmentAction = async (action: 'generate' | 'publish' | 'unpublish') => {
    if (!selectedId) return;
    try {
      await apiClient.post(`/admin/assessments/${selectedId}/${action}`);
      setMessage(action === 'generate' ? 'Generation queued.' : `Assessment ${action === 'publish' ? 'published' : 'unpublished'}.`);
      await loadWorkspace(); await loadQuestions(selectedId);
    } catch (error) { setMessage(errorMessage(error, `Could not ${action} the assessment.`)); }
  };

  if (loading) return <div className="p-8">Loading assessment workspace…</div>;
  return (
    <>
      <Header />
      <main className="max-w-6xl mx-auto px-6 py-20 space-y-6">
        <div><h1 className="text-headline-h2">Assessment workspace</h1><p className="text-on-surface-variant">{workspace?.path.title}</p><p className="mt-2 text-sm text-on-surface-variant">Assessment transcripts and question banks are shared with every path that reuses the same learning node resource.</p></div>
        {message && <p className="rounded-lg bg-surface-container-low p-4">{message}</p>}
        {workspace?.nodes.map((node) => (
          <section key={node.id} className="rounded-xl border border-outline-variant bg-surface-container-lowest p-5 space-y-4">
            <div><h2 className="text-lg font-semibold">{node.title}</h2><p className="text-sm text-on-surface-variant">{node.technologies.join(' · ')}</p></div>
            {node.videos.length ? node.videos.map((video) => (
              <div key={video.resource.id} className="space-y-3 border-t border-outline-variant pt-4">
                <div className="flex flex-wrap justify-between gap-3"><div><strong>{video.resource.title}</strong>{video.resource.isPrimary && <span className="ml-2 text-xs text-primary">PRIMARY</span>}<p className="text-xs text-on-surface-variant break-all">{video.resource.url}</p></div>{video.assessment && <button type="button" onClick={() => void openBank(video.assessment!.id)} className="px-3 py-2 rounded-md border border-primary text-primary font-semibold hover:bg-primary/10">Open bank · {video.assessment.questionCount} questions</button>}</div>
                <TranscriptForm pathId={pathId} nodeId={node.id} resourceId={video.resource.id} onUploaded={(assessmentId) => { void loadWorkspace(); void openBank(assessmentId); }} />
              </div>
            )) : <p className="text-sm text-on-surface-variant">Add a video resource before creating an assessment.</p>}
          </section>
        ))}

        {selectedAssessment && selectedId && (
          <section ref={bankPanelRef} className="scroll-mt-20 rounded-xl border border-outline-variant bg-surface-container-lowest p-5 space-y-5">
            <div className="flex flex-wrap justify-between gap-3">
              <div><h2 className="text-xl font-semibold">Question bank</h2><p className="text-sm text-on-surface-variant">{selectedAssessment.status} · revision {selectedAssessment.bankRevision} · {selectedAssessment.sectionCount} sections</p></div>
              <div className="flex gap-2">
                <button disabled={acceptingAll || generationActive || selectedAssessment.status === 'PUBLISHED' || !questions.length} onClick={() => void acceptAllQuestions()} className="px-3 py-2 rounded-md bg-primary text-on-primary disabled:opacity-50">{acceptingAll ? 'Accepting…' : 'Accept all'}</button>
                <button disabled={generationActive || selectedAssessment.status === 'PUBLISHED'} onClick={() => void assessmentAction('generate')} className="px-3 py-2 rounded-md border border-primary text-primary disabled:opacity-50">{selectedAssessment.status === 'GENERATION_QUEUED' ? 'Queued…' : selectedAssessment.status === 'GENERATING' ? 'Generating…' : 'Generate'}</button>
                {selectedAssessment.status === 'PUBLISHED' ? <button onClick={() => void assessmentAction('unpublish')} className="px-3 py-2 rounded-md border border-primary text-primary">Unpublish</button> : <button disabled={generationActive} onClick={() => void assessmentAction('publish')} className="px-3 py-2 rounded-md bg-primary text-on-primary disabled:opacity-50">Publish</button>}
              </div>
            </div>
            <div className="rounded-lg bg-surface-container-low p-3 text-sm">
              <div className="flex justify-between gap-3"><span>Generation progress</span><strong>{selectedAssessment.generationProgress.accepted}/{selectedAssessment.generationProgress.required}</strong></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-outline-variant"><div className="h-full bg-primary transition-all" style={{ width: `${Math.round(100 * selectedAssessment.generationProgress.accepted / selectedAssessment.generationProgress.required)}%` }} /></div>
              <p className="mt-2 text-xs text-on-surface-variant">Easy {selectedAssessment.generationProgress.byDifficulty.EASY.accepted}/10 · Medium {selectedAssessment.generationProgress.byDifficulty.MEDIUM.accepted}/10 · Advanced {selectedAssessment.generationProgress.byDifficulty.ADVANCED.accepted}/10</p>
              {selectedAssessment.generationError && <p className="mt-2 text-error">{selectedAssessment.generationError}</p>}
              {selectedAssessment.generationJob && <p className="mt-2 text-xs text-on-surface-variant">Outbox job: {selectedAssessment.generationJob.status} · attempt {selectedAssessment.generationJob.attempts}/{selectedAssessment.generationJob.maxAttempts}</p>}
              {generationActive && !selectedAssessment.generationJob && <p className="mt-2 text-error">No active assessment-generation outbox job exists. Refresh the page, then retry generation.</p>}
            </div>
            <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr><th className="text-left p-2">Level</th>{technologies.map((tech) => <th key={tech} className="text-left p-2">{tech}</th>)}</tr></thead><tbody>{(['EASY', 'MEDIUM', 'ADVANCED'] as Difficulty[]).map((level) => <tr key={level}><td className="p-2 font-semibold">{level}</td>{technologies.map((tech) => <td key={tech} className="p-2">{counts[level]?.[tech] ?? 0}</td>)}</tr>)}</tbody></table></div>
            <details><summary className="cursor-pointer font-semibold">Transcript section preview ({sections.length})</summary><div className="mt-3 max-h-80 overflow-y-auto space-y-2">{sections.map((section) => <div key={section.id} className="p-3 rounded-lg bg-surface-container-low text-sm"><strong>{section.id} · {Math.floor(section.startMs / 1000)}s–{Math.floor(section.endMs / 1000)}s</strong><p>{section.text}</p></div>)}</div></details>
            <div className="flex flex-wrap gap-3"><select value={difficulty} onChange={(event) => setDifficulty(event.target.value)} className="rounded-md border-gray-300"><option value="">All levels</option><option>EASY</option><option>MEDIUM</option><option>ADVANCED</option></select><select value={technology} onChange={(event) => setTechnology(event.target.value)} className="rounded-md border-gray-300"><option value="">All technologies</option>{technologies.map((tech) => <option key={tech}>{tech}</option>)}</select></div>
            <div className="space-y-4">
              {displayedQuestions.map((question) => {
                const draft = drafts[question.id] ?? question;
                return <article key={question.id} className="rounded-lg border border-outline-variant p-4 space-y-3">
                  <div className="flex flex-wrap justify-between gap-2 text-xs"><span>{question.difficulty} · {question.primaryTechnology} · AI {question.aiValidation.status}</span><span>Review: {question.adminReview.status}</span></div>
                  <div className="grid md:grid-cols-3 gap-2">
                    <select value={draft.difficulty} onChange={(event) => setDrafts((current) => ({ ...current, [question.id]: { ...draft, difficulty: event.target.value as Difficulty } }))} className="rounded-md border-gray-300"><option>EASY</option><option>MEDIUM</option><option>ADVANCED</option></select>
                    <select value={draft.primaryTechnology} onChange={(event) => setDrafts((current) => ({ ...current, [question.id]: { ...draft, primaryTechnology: event.target.value } }))} className="rounded-md border-gray-300">{technologies.map((tech) => <option key={tech}>{tech}</option>)}</select>
                    <select value={draft.type} onChange={(event) => setDrafts((current) => ({ ...current, [question.id]: { ...draft, type: event.target.value as AdminQuestion['type'] } }))} className="rounded-md border-gray-300"><option value="CONCEPTUAL_MCQ">Conceptual</option><option value="CODE_OUTPUT_MCQ">Code output</option><option value="DEBUGGING_MCQ">Debugging</option></select>
                  </div>
                  <input value={draft.relatedTechnologies.join(', ')} onChange={(event) => setDrafts((current) => ({ ...current, [question.id]: { ...draft, relatedTechnologies: event.target.value.split(',').map((value) => value.trim()).filter(Boolean) } }))} placeholder="Related technologies (comma-separated)" className="block w-full rounded-md border-gray-300" />
                  <textarea value={draft.prompt} onChange={(event) => setDrafts((current) => ({ ...current, [question.id]: { ...draft, prompt: event.target.value } }))} rows={2} className="block w-full rounded-md border-gray-300" />
                  <textarea value={draft.codeSnippet ?? ''} onChange={(event) => setDrafts((current) => ({ ...current, [question.id]: { ...draft, codeSnippet: event.target.value || null } }))} rows={2} placeholder="Optional code snippet" className="block w-full rounded-md border-gray-300 font-mono text-sm" />
                  <div className="grid md:grid-cols-2 gap-2">{draft.options.map((option, optionIndex) => <label key={option.id} className="flex gap-2 items-center"><input type="radio" checked={draft.correctOptionId === option.id} onChange={() => setDrafts((current) => ({ ...current, [question.id]: { ...draft, correctOptionId: option.id } }))} /><input value={option.text} onChange={(event) => setDrafts((current) => ({ ...current, [question.id]: { ...draft, options: draft.options.map((candidate, index) => index === optionIndex ? { ...candidate, text: event.target.value } : candidate) } }))} className="w-full rounded-md border-gray-300" /></label>)}</div>
                  <textarea value={draft.explanation} onChange={(event) => setDrafts((current) => ({ ...current, [question.id]: { ...draft, explanation: event.target.value } }))} rows={2} placeholder="Private explanation" className="block w-full rounded-md border-gray-300" />
                  <label className="block text-xs font-semibold">Primary evidence section
                    <select value={draft.evidence[0]?.sectionId ?? ''} onChange={(event) => { const section = sections.find((candidate) => candidate.id === event.target.value); if (section) setDrafts((current) => ({ ...current, [question.id]: { ...draft, evidence: [{ sectionId: section.id, startMs: section.startMs, endMs: section.endMs }] } })); }} className="mt-1 block w-full rounded-md border-gray-300"><option value="" disabled>Select evidence</option>{sections.map((section) => <option key={section.id} value={section.id}>{section.id} ({Math.floor(section.startMs / 1000)}s–{Math.floor(section.endMs / 1000)}s)</option>)}</select>
                  </label>
                  <div className="flex gap-2"><button onClick={() => void saveQuestion(question.id)} className="px-3 py-2 rounded-md border border-primary text-primary">Save review</button><button onClick={() => void reviewQuestion(question.id, 'approve')} className="px-3 py-2 rounded-md bg-primary text-on-primary">Approve</button><button onClick={() => void reviewQuestion(question.id, 'reject')} className="px-3 py-2 rounded-md border border-error text-error">Reject</button></div>
                </article>;
              })}
              {!displayedQuestions.length && <p className="text-sm text-on-surface-variant">No generated candidates match these filters yet.</p>}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
