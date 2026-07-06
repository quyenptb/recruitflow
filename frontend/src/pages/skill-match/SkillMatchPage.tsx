import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { candidatesApi } from '../../api/candidatesApi';
import { jobsApi } from '../../api/jobsApi';
import { skillMatchApi } from '../../api/skillMatchApi';
import { Button, ErrorState, LoadingState, Lozenge, Panel } from '../../components';
import { PageHeader } from '../../layout/PageHeader';
import { getErrorMessage } from '../../utils/format';

export function SkillMatchPage() {
  const [candidateId, setCandidateId] = useState('');
  const [jobId, setJobId] = useState('');
  const candidatesQuery = useQuery({ queryKey: ['skill-candidates'], queryFn: () => candidatesApi.getAll({ page: 1, pageSize: 100 }) });
  const jobsQuery = useQuery({ queryKey: ['skill-jobs'], queryFn: () => jobsApi.getAll({ page: 1, pageSize: 100, status: 'Open' }) });
  const matchQuery = useQuery({ queryKey: ['skill-match', candidateId, jobId], queryFn: () => skillMatchApi.run(candidateId, jobId), enabled: false });

  const selectedCandidate = useMemo(() => candidatesQuery.data?.items.find((c) => c.id === candidateId), [candidatesQuery.data?.items, candidateId]);
  const selectedJob = useMemo(() => jobsQuery.data?.items.find((j) => j.id === jobId), [jobsQuery.data?.items, jobId]);

  const isLoading = candidatesQuery.isLoading || jobsQuery.isLoading;
  const loadError = candidatesQuery.error || jobsQuery.error;

  return (
    <div className="rf-page">
      <PageHeader title="Skill Match" description="Candidate-to-job skill comparison using the backend rule-based matcher." />
      {isLoading ? <LoadingState message="Loading candidates and jobs..." /> : loadError ? <ErrorState message={getErrorMessage(loadError)} /> : (
        <>
          <Panel title="Select comparison">
            <div className="rf-form-grid">
              <label className="rf-form-field"><span className="rf-label">Candidate</span><select className="rf-select" value={candidateId} onChange={(e) => setCandidateId(e.target.value)}><option value="">Select candidate</option>{candidatesQuery.data!.items.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.fullName} — {candidate.skills.join(', ')}</option>)}</select></label>
              <label className="rf-form-field"><span className="rf-label">Job</span><select className="rf-select" value={jobId} onChange={(e) => setJobId(e.target.value)}><option value="">Select job</option>{jobsQuery.data!.items.map((job) => <option key={job.id} value={job.id}>{job.title} — {job.requiredSkills.join(', ')}</option>)}</select></label>
            </div>
            <div className="rf-form-actions"><Button appearance="primary" disabled={!candidateId || !jobId} isLoading={matchQuery.isFetching} onClick={() => matchQuery.refetch()}>Run match</Button></div>
          </Panel>

          <div className="rf-two-col-wide">
            <Panel title="Candidate skills">
              {selectedCandidate ? <div className="rf-chip-row rf-chip-row-large">{selectedCandidate.skills.map((skill) => <span className="rf-chip" key={skill}>{skill}</span>)}</div> : <p>Select a candidate.</p>}
            </Panel>
            <Panel title="Job required skills">
              {selectedJob ? <div className="rf-chip-row rf-chip-row-large">{selectedJob.requiredSkills.map((skill) => <span className="rf-chip" key={skill}>{skill}</span>)}</div> : <p>Select a job.</p>}
            </Panel>
          </div>

          {matchQuery.isError && <ErrorState message={getErrorMessage(matchQuery.error)} />}
          {matchQuery.data && (
            <Panel title="Match result">
              <div className="rf-match-score"><strong>{matchQuery.data.matchScore}%</strong><span>match score</span></div>
              <div className="rf-three-col">
                <section><h3>Matched required skills</h3><div className="rf-chip-row">{matchQuery.data.matchedRequiredSkills.map((skill) => <Lozenge key={skill} appearance="success">{skill}</Lozenge>)}</div></section>
                <section><h3>Missing required skills</h3><div className="rf-chip-row">{matchQuery.data.missingRequiredSkills.map((skill) => <Lozenge key={skill} appearance="removed">{skill}</Lozenge>)}</div></section>
                <section><h3>Nice-to-have matches</h3><div className="rf-chip-row">{matchQuery.data.niceToHaveMatches.map((skill) => <Lozenge key={skill} appearance="discovery">{skill}</Lozenge>)}</div></section>
              </div>
              <h3 className="rf-mt-16">Suggested interview questions</h3>
              <ol className="rf-question-list">{matchQuery.data.suggestedInterviewQuestions.map((question) => <li key={question}>{question}</li>)}</ol>
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
