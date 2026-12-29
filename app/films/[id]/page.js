'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useFilms, filled, sampleApplicants, STAGES } from '@/lib/store';

export default function Workspace() {
  const { id } = useParams();
  const { films, ready, updateFilm } = useFilms();
  const film = films.find((f) => f.id === id);
  if (!ready) return <p className="loading-state">Loading…</p>;
  if (!film) return (
    <div>
      <Link href="/" className="back-link">← Back to workspace</Link>
      <p>This film is not saved in this browser.</p>
    </div>
  );

  const applicants = film.applicants || [];
  const roles = film.roles || [];

  const decide = (applicantId, status) =>
    updateFilm(id, { applicants: applicants.map((a) => (a.id === applicantId ? { ...a, status } : a)) });

  return (
    <>
      <Link href="/" className="back-link">← Back to workspace</Link>
      <h1>{film.title}</h1>
      <p>{film.logline}</p>

      <h2>Stage</h2>
      <div className="row">
        {STAGES.map((s) => (
          <button key={s} type="button" className="btn btn-small" aria-current={film.stage === s ? 'step' : undefined}
            onClick={() => updateFilm(id, { stage: s })}>{s}</button>
        ))}
      </div>

      <h2>Plan</h2>
      <div className="card">
        <p><b>Location:</b> {film.city}</p>
        <p><b>Equipment:</b> {film.camera || 'Not set'}</p>
        <p><b>Schedule:</b> {film.schedule}</p>
        <p><b>Budget:</b> {film.budget || 'Not set'}</p>
        <p><b>Terms:</b> {film.ownership}</p>
      </div>

      <h2>Crew and applicants</h2>
      {applicants.length === 0 && (
        <button type="button" className="btn" onClick={() => updateFilm(id, { applicants: sampleApplicants(roles) })}>Add sample applicants</button>
      )}
      {roles.map((r) => {
        const full = filled(film, r) >= r.count;
        return (
          <section key={r.id} className="card">
            <h3>{r.name}</h3>
            <p className="muted">{filled(film, r)} of {r.count} filled. {r.pay}.</p>
            {applicants.filter((a) => a.roleId === r.id).map((a) => (
              <div key={a.id} className="applicant-item">
                <p><b>{a.name}</b> ({a.status})<br />{a.note}</p>
                <div className="row">
                  <button type="button" className="btn btn-small btn-primary" disabled={a.status === 'Accepted' || full} onClick={() => decide(a.id, 'Accepted')}>Accept</button>
                  <button type="button" className="btn btn-small" disabled={a.status === 'Declined'} onClick={() => decide(a.id, 'Declined')}>Decline</button>
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </>
  );
}
