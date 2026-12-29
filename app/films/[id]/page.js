'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  useFilms,
  useContributor,
  filled,
  isMyApplication,
  sampleApplicants,
  STAGES,
} from '@/lib/store';

export default function Workspace() {
  const { id } = useParams();
  const router = useRouter();
  const { films, ready, updateFilm, deleteFilm } = useFilms();
  const { contributor } = useContributor();

  const [viewMode, setViewMode] = useState('filmmaker');
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editError, setEditError] = useState('');
  const [editDraft, setEditDraft] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'contributor') {
        setViewMode('contributor');
      }
    }
  }, []);

  const film = films.find((f) => f.id === id);

  if (!ready) return <p className="loading-state">Loading…</p>;
  if (!film) {
    return (
      <div>
        <Link href="/" className="back-link">← Back to my films</Link>
        <p>This film is not saved in this browser.</p>
      </div>
    );
  }

  const applicants = film.applicants || [];
  const roles = film.roles || [];

  const decide = (applicantId, status) =>
    updateFilm(id, {
      applicants: applicants.map((a) =>
        a.id === applicantId ? { ...a, status } : a
      ),
    });

  const removeApplicant = (applicantId) =>
    updateFilm(id, {
      applicants: applicants.filter((a) => a.id !== applicantId),
    });

  function startEdit() {
    setEditDraft({
      title: film.title || '',
      genre: film.genre || '',
      format: film.format || 'Short',
      logline: film.logline || '',
      city: film.city || '',
      camera: film.camera || '',
      schedule: film.schedule || '',
      budget: film.budget || '',
      ownership: film.ownership || '',
    });
    setEditError('');
    setEditing(true);
  }

  function saveEdit(event) {
    event.preventDefault();
    if (!editDraft.title.trim() || !editDraft.logline.trim()) {
      setEditError('Title and story description are required.');
      return;
    }
    if (!editDraft.city.trim() || !editDraft.schedule.trim()) {
      setEditError('Location and schedule are required.');
      return;
    }
    if (!editDraft.ownership.trim()) {
      setEditError('Ownership, credit, and time commitment terms are required.');
      return;
    }
    updateFilm(id, {
      ...editDraft,
      title: editDraft.title.trim(),
    });
    setEditing(false);
    setEditError('');
  }

  function handleDelete() {
    deleteFilm(id);
    router.push('/');
  }

  return (
    <>
      <div className="film-top-bar">
        <Link
          href={viewMode === 'contributor' ? '/discover' : '/'}
          className="back-link"
        >
          {viewMode === 'contributor' ? '← Back to Discover' : '← Back to my films'}
        </Link>

        <div className="view-switch" role="group" aria-label="Project view mode">
          <button
            type="button"
            className={`view-switch-btn${viewMode === 'filmmaker' ? ' active' : ''}`}
            aria-pressed={viewMode === 'filmmaker'}
            onClick={() => setViewMode('filmmaker')}
          >
            Manage project
          </button>
          <button
            type="button"
            className={`view-switch-btn${viewMode === 'contributor' ? ' active' : ''}`}
            aria-pressed={viewMode === 'contributor'}
            onClick={() => {
              setEditing(false);
              setConfirmDelete(false);
              setViewMode('contributor');
            }}
          >
            Contributor view
          </button>
        </div>
      </div>

      {editing && editDraft ? (
        <form className="card" onSubmit={saveEdit} noValidate>
          <h2>Edit film details</h2>
          <div className="form-stack">
            <label>
              Title
              <input
                value={editDraft.title}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, title: e.target.value })
                }
              />
            </label>
            <label>
              Format
              <select
                value={editDraft.format}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, format: e.target.value })
                }
              >
                <option>Short</option>
                <option>Feature</option>
              </select>
            </label>
            <label>
              Genre
              <input
                value={editDraft.genre}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, genre: e.target.value })
                }
              />
            </label>
            <label>
              What is the story?
              <textarea
                rows={4}
                value={editDraft.logline}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, logline: e.target.value })
                }
              />
            </label>
            <label>
              City and main locations
              <input
                value={editDraft.city}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, city: e.target.value })
                }
              />
            </label>
            <label>
              Camera and equipment
              <textarea
                rows={3}
                value={editDraft.camera}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, camera: e.target.value })
                }
              />
            </label>
            <label>
              Shooting schedule
              <textarea
                rows={3}
                value={editDraft.schedule}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, schedule: e.target.value })
                }
              />
            </label>
            <label>
              Budget
              <input
                value={editDraft.budget}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, budget: e.target.value })
                }
              />
            </label>
            <label>
              Ownership, credit and time commitment
              <textarea
                rows={3}
                value={editDraft.ownership}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, ownership: e.target.value })
                }
              />
            </label>
          </div>
          {editError && <p className="error" role="alert">{editError}</p>}
          <div className="row">
            <button type="submit" className="btn btn-primary">
              Save changes
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setEditing(false);
                setEditError('');
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div>
              <h1>{film.title}</h1>
              <p className="muted">
                {[film.format, film.genre, film.stage]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            {viewMode === 'filmmaker' && (
              <button type="button" className="btn btn-small" onClick={startEdit}>
                Edit details
              </button>
            )}
          </div>
          <p>{film.logline}</p>
        </>
      )}

      {viewMode === 'filmmaker' && (
        <>
          <h2>Stage</h2>
          <div className="row">
            {STAGES.map((s) => (
              <button
                key={s}
                type="button"
                className="btn btn-small"
                aria-current={film.stage === s ? 'step' : undefined}
                onClick={() => updateFilm(id, { stage: s })}
              >
                {s}
              </button>
            ))}
          </div>
        </>
      )}

      <h2>Plan</h2>
      <div className="card">
        <p><b>Location:</b> {film.city}</p>
        <p><b>Equipment:</b> {film.camera || 'Not set'}</p>
        <p><b>Schedule:</b> {film.schedule}</p>
        <p><b>Budget:</b> {film.budget || 'Not set'}</p>
        <p><b>Terms:</b> {film.ownership}</p>
      </div>

      <h2>{viewMode === 'filmmaker' ? 'Crew and applicants' : 'Open roles'}</h2>

      {roles.map((r) => {
        const acceptedCount = filled(film, r);
        const total = Number(r.count) || 0;
        const openings = Math.max(0, total - acceptedCount);
        const full = openings <= 0;
        const roleApplicants = applicants.filter((a) => a.roleId === r.id);
        const userApplied = roleApplicants.some((a) =>
          isMyApplication(a, contributor)
        );
        const workMode = r.workMode || film.workMode;

        return (
          <section key={r.id} className="card">
            <h3>{r.name}</h3>
            <p className="muted">
              {acceptedCount} of {total} filled · {r.pay || 'Pay not specified'}
            </p>
            <div className="role-badges">
              {workMode && workMode !== 'Not specified' && (
                <span className="tag">{workMode}</span>
              )}
              {r.experienceRequirement &&
                r.experienceRequirement !== 'Any experience' && (
                  <span className="tag">{r.experienceRequirement}</span>
                )}
            </div>
            {r.description && <p>{r.description}</p>}

            {viewMode === 'contributor' ? (
              <div className="row">
                {userApplied ? (
                  <Link href="/applications" className="btn btn-small">
                    View your application →
                  </Link>
                ) : full ? (
                  <span className="tag">Filled</span>
                ) : (
                  <Link
                    href={`/films/${id}/apply/${r.id}`}
                    className="btn btn-small btn-primary"
                  >
                    Apply for {r.name} →
                  </Link>
                )}
              </div>
            ) : (
              <>
                {roleApplicants.length === 0 ? (
                  <p className="subtle">No applicants for this role yet.</p>
                ) : (
                  roleApplicants.map((a) => (
                    <div key={a.id} className="applicant-item">
                      <p>
                        <b>{a.name}</b>{' '}
                        <span className={`status-${a.status.toLowerCase()}`}>
                          {a.status}
                        </span>
                      </p>
                      <div className="applicant-meta">
                        {a.experience && <span>Experience: {a.experience}</span>}
                        {a.submittedAt && (
                          <span>
                            Applied {new Date(a.submittedAt).toLocaleDateString()}
                          </span>
                        )}
                        {a.portfolio && (
                          <a
                            href={a.portfolio}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View portfolio →
                          </a>
                        )}
                      </div>
                      <p>{a.note}</p>
                      <div className="row">
                        <button
                          type="button"
                          className="btn btn-small btn-primary"
                          disabled={a.status === 'Accepted' || full}
                          onClick={() => decide(a.id, 'Accepted')}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          className="btn btn-small"
                          disabled={a.status === 'Declined'}
                          onClick={() => decide(a.id, 'Declined')}
                        >
                          Decline
                        </button>
                        {a.status !== 'Waiting' && (
                          <button
                            type="button"
                            className="btn btn-small btn-ghost"
                            onClick={() => decide(a.id, 'Waiting')}
                          >
                            Reset to Waiting
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-small btn-ghost"
                          onClick={() => removeApplicant(a.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </section>
        );
      })}

      {viewMode === 'filmmaker' && (
        <div className="danger-zone">
          {applicants.length === 0 && (
            <button
              type="button"
              className="btn btn-small btn-ghost"
              onClick={() => updateFilm(id, { applicants: sampleApplicants(roles) })}
            >
              Add sample applicants (demo)
            </button>
          )}

          {!confirmDelete ? (
            <button
              type="button"
              className="btn btn-small btn-danger"
              onClick={() => setConfirmDelete(true)}
            >
              Delete film
            </button>
          ) : (
            <div className="row">
              <span className="muted">Delete this film permanently?</span>
              <button
                type="button"
                className="btn btn-small btn-danger"
                onClick={handleDelete}
              >
                Yes, delete film
              </button>
              <button
                type="button"
                className="btn btn-small"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
